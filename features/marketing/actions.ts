"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { withRestaurantAuth } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import { normalizeIndianPhone } from "@/lib/phone";
import {
  CampaignInputSchema,
  CouponInputSchema,
  PushOptInEventTypeSchema,
  PushSubscriptionInputSchema,
  ResyncPushSubscriptionInputSchema,
  ValidateCouponInputSchema,
  normalizeAndValidateDeepLink,
  type CampaignInput,
  type CouponInput,
  type PushSubscriptionInput,
  type ValidateCouponInput,
} from "./validations";
import { evaluateCoupon, type CouponRuleRecord } from "./coupon-engine";
import {
  broadcastCampaign,
  sendPushToSubscription,
  isISTQuietHours,
  getISTDayStartUTC,
  parseISTScheduledAt,
  enqueueCampaign,
  processCampaignRecipients,
  retryFailedRecipients,
  getAudienceSubscriptions,
  sendTestPushToSubscriber,
  type PushSubscriptionRecord,
} from "./push-sender";
import { awardPushOptInCashback } from "./push-cashback";

// Abuse guard constants
const MAX_DAILY_CAMPAIGNS = 5;
const MIN_CAMPAIGN_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
const SUBSCRIBE_RATE_WINDOW_MS = 60 * 1000;
const SUBSCRIBE_RATE_MAX = 10;
// shortcut: in-memory per-instance rate limiter, move to Redis/DB if multi-region abuse appears.
const subscribeRateBuckets = new Map<string, number[]>();

function isSubscribeRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (subscribeRateBuckets.get(key) || []).filter((t) => now - t < SUBSCRIBE_RATE_WINDOW_MS);
  if (recent.length >= SUBSCRIBE_RATE_MAX) {
    subscribeRateBuckets.set(key, recent);
    return true;
  }
  recent.push(now);
  subscribeRateBuckets.set(key, recent);
  return false;
}

// ==========================================
// 1. PUBLIC ACTIONS (Diner QR Interface)
// ==========================================

/**
 * Public action: Diners opt in to web push notifications for a restaurant.
 * Never accepts a phone number from the client; links to an order via unguessable order_token.
 */
export async function subscribePushAction(
  slug: string,
  input: PushSubscriptionInput
): Promise<
  ActionResult<{
    subscribed: boolean;
    marketingConsent: boolean;
    cashbackAwarded?: number;
    cashbackPendingPhone?: number;
  }>
> {
  const parsed = PushSubscriptionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid subscription data" };
  }

  const { endpoint, p256dh, auth, order_token, marketing_consent, user_agent } = parsed.data;
  if (isSubscribeRateLimited(`${slug}:${endpoint}`)) {
    return { success: false, error: "Too many subscription requests. Please try again in a minute." };
  }
  const supabase = createAdminClient();

  // 1. Resolve restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select("id, push_cashback_enabled, push_cashback_percent, roundup_expiry_days")
    .eq("slug", slug)
    .single();

  if (restError || !restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  // 2. If order_token is provided, verify order on server and derive customer_id server-side
  let linkedOrderId: string | null = null;
  let linkedOrderGrandTotal = 0;
  let customerId: string | null = null;

  if (order_token) {
    const { data: order } = await supabase
      .from("orders")
      .select("id, customer_phone, grand_total, status")
      .eq("restaurant_id", restaurant.id)
      .eq("public_token", order_token)
      .maybeSingle();

    if (order && order.status !== "cancelled") {
      linkedOrderId = order.id;
      linkedOrderGrandTotal = Number(order.grand_total || 0);
      if (order.customer_phone) {
        const phoneNorm = normalizeIndianPhone(order.customer_phone);
        if (phoneNorm.isValid && phoneNorm.normalized) {
          const { data: customer } = await supabase
            .from("customers")
            .select("id")
            .eq("restaurant_id", restaurant.id)
            .eq("phone", phoneNorm.normalized)
            .maybeSingle();
          if (customer) {
            customerId = customer.id;
          }
        }
      }
    }
  }

  // 3. Preserve existing customer_id and marketing_consent when updating an existing row
  const { data: existingSub } = await supabase
    .from("push_subscriptions")
    .select("id, customer_id, marketing_consent, marketing_consent_at")
    .eq("restaurant_id", restaurant.id)
    .eq("endpoint", endpoint)
    .maybeSingle();

  const nowIso = new Date().toISOString();
  const nextCustomerId = customerId ?? existingSub?.customer_id ?? null;
  const nextMarketingConsent = marketing_consent ? true : Boolean(existingSub?.marketing_consent);
  const nextMarketingConsentAt = marketing_consent
    ? nowIso
    : existingSub?.marketing_consent_at ?? null;

  // 4. Upsert push subscription scoped to (restaurant_id, endpoint)
  const { data: savedSub, error: subError } = await supabase
    .from("push_subscriptions")
    .upsert(
      {
        restaurant_id: restaurant.id,
        customer_id: nextCustomerId,
        endpoint,
        p256dh,
        auth,
        user_agent: user_agent || null,
        marketing_consent: nextMarketingConsent,
        marketing_consent_at: nextMarketingConsentAt,
        is_active: true,
        updated_at: nowIso,
      },
      { onConflict: "restaurant_id,endpoint" }
    )
    .select("id")
    .single();

  if (subError || !savedSub) {
    return { success: false, error: "Failed to record push subscription." };
  }

  // 5. Link subscription to order if order_token matched
  let cashbackAwarded: number | undefined;
  let cashbackPendingPhone: number | undefined;
  if (linkedOrderId) {
    await supabase.from("order_push_subscriptions").upsert(
      {
        order_id: linkedOrderId,
        subscription_id: savedSub.id,
        restaurant_id: restaurant.id,
      },
      { onConflict: "order_id,subscription_id" }
    );

    const cashbackRes = await awardPushOptInCashback({
      supabase,
      restaurantId: restaurant.id,
      orderId: linkedOrderId,
      customerId: nextCustomerId,
      grandTotal: linkedOrderGrandTotal,
      enabled: Boolean(restaurant.push_cashback_enabled),
      percent: Number(restaurant.push_cashback_percent || 0),
      expiryDays: Number(restaurant.roundup_expiry_days || 90),
      subscriptionId: savedSub.id,
    });

    if (cashbackRes.awarded) {
      cashbackAwarded = cashbackRes.amount;
    } else if (cashbackRes.reason === "needs_phone") {
      cashbackPendingPhone = cashbackRes.amount;
    }
  }

  return {
    success: true,
    data: {
      subscribed: true,
      marketingConsent: nextMarketingConsent,
      cashbackAwarded,
      cashbackPendingPhone,
    },
  };
}

/**
 * Public action: Silent background key re-sync for an already-active subscription.
 * Never erases customer_id, never turns on marketing_consent, and never reactivates unsubscribed rows.
 */
export async function resyncPushSubscriptionAction(
  slug: string,
  input: {
    endpoint: string;
    p256dh: string;
    auth: string;
    order_token?: string | null;
    user_agent?: string | null;
  }
): Promise<
  ActionResult<{
    synced: boolean;
    isActive: boolean;
    marketingConsent: boolean;
    cashbackAwarded?: number;
    cashbackPendingPhone?: number;
  }>
> {
  const parsed = ResyncPushSubscriptionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid resync data" };
  }

  const { endpoint, p256dh, auth, order_token, user_agent } = parsed.data;
  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, push_cashback_enabled, push_cashback_percent, roundup_expiry_days")
    .eq("slug", slug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  const { data: existingSub } = await supabase
    .from("push_subscriptions")
    .select("id, is_active, marketing_consent, customer_id")
    .eq("restaurant_id", restaurant.id)
    .eq("endpoint", endpoint)
    .maybeSingle();

  // Do NOT create a new row or reactivate an unsubscribed diner on silent re-sync
  if (!existingSub || !existingSub.is_active) {
    return { success: true, data: { synced: false, isActive: false, marketingConsent: false } };
  }

  const { error: updateErr } = await supabase
    .from("push_subscriptions")
    .update({
      p256dh,
      auth,
      user_agent: user_agent || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", existingSub.id)
    .eq("is_active", true);

  if (updateErr) {
    return { success: false, error: "Failed to sync push subscription." };
  }

  // If on an active order tracking page, link this already-active device to the new order.
  // Diners who enabled alerts on the menu (before ordering) earn their cashback here.
  let cashbackAwarded: number | undefined;
  let cashbackPendingPhone: number | undefined;
  if (order_token) {
    const { data: order } = await supabase
      .from("orders")
      .select("id, customer_phone, grand_total, status")
      .eq("restaurant_id", restaurant.id)
      .eq("public_token", order_token)
      .maybeSingle();

    if (order) {
      await supabase.from("order_push_subscriptions").upsert(
        {
          order_id: order.id,
          subscription_id: existingSub.id,
          restaurant_id: restaurant.id,
        },
        { onConflict: "order_id,subscription_id" }
      );

      if (order.status !== "cancelled" && order.status !== "completed") {
        let customerId: string | null = existingSub.customer_id ?? null;
        const phone = order.customer_phone ? normalizeIndianPhone(order.customer_phone) : null;
        if (phone?.isValid && phone.normalized) {
          const { data: customer } = await supabase
            .from("customers")
            .select("id")
            .eq("restaurant_id", restaurant.id)
            .eq("phone", phone.normalized)
            .maybeSingle();
          if (customer) customerId = customer.id;
        }

        const cashbackRes = await awardPushOptInCashback({
          supabase,
          restaurantId: restaurant.id,
          orderId: order.id,
          customerId,
          grandTotal: Number(order.grand_total || 0),
          enabled: Boolean(restaurant.push_cashback_enabled),
          percent: Number(restaurant.push_cashback_percent || 0),
          expiryDays: Number(restaurant.roundup_expiry_days || 90),
          subscriptionId: existingSub.id,
        });
        if (cashbackRes.awarded) cashbackAwarded = cashbackRes.amount;
        else if (cashbackRes.reason === "needs_phone") cashbackPendingPhone = cashbackRes.amount;
      }
    }
  }

  return {
    success: true,
    data: {
      synced: true,
      isActive: true,
      marketingConsent: Boolean(existingSub.marketing_consent),
      cashbackAwarded,
      cashbackPendingPhone,
    },
  };
}

/**
 * Public action: Separate explicit toggle for promotional offer notifications.
 */
export async function updateMarketingConsentAction(
  slug: string,
  endpoint: string,
  consent: boolean
): Promise<ActionResult<{ marketingConsent: boolean }>> {
  if (!endpoint || !endpoint.startsWith("http")) {
    return { success: false, error: "Invalid push subscription endpoint." };
  }

  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  const nowIso = new Date().toISOString();
  const { data: updated, error } = await supabase
    .from("push_subscriptions")
    .update({
      marketing_consent: Boolean(consent),
      marketing_consent_at: consent ? nowIso : null,
      updated_at: nowIso,
    })
    .eq("restaurant_id", restaurant.id)
    .eq("endpoint", endpoint)
    .eq("is_active", true)
    .select("marketing_consent")
    .maybeSingle();

  if (error || !updated) {
    return { success: false, error: "No active subscription found for this café." };
  }

  return { success: true, data: { marketingConsent: Boolean(updated.marketing_consent) } };
}

/**
 * Public action: Checks whether the given endpoint has an active subscription for this café.
 */
export async function getPushSubscriptionStatusAction(
  slug: string,
  endpoint: string
): Promise<ActionResult<{ subscribed: boolean; marketingConsent: boolean }>> {
  if (!endpoint || !endpoint.startsWith("http")) {
    return { success: true, data: { subscribed: false, marketingConsent: false } };
  }

  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (!restaurant) {
    return { success: true, data: { subscribed: false, marketingConsent: false } };
  }

  const { data: sub } = await supabase
    .from("push_subscriptions")
    .select("is_active, marketing_consent")
    .eq("restaurant_id", restaurant.id)
    .eq("endpoint", endpoint)
    .maybeSingle();

  return {
    success: true,
    data: {
      subscribed: Boolean(sub?.is_active),
      marketingConsent: Boolean(sub?.is_active && sub?.marketing_consent),
    },
  };
}

/**
 * Public action: Lists cafés this device endpoint is actively subscribed to (for /settings).
 */
export async function getSubscribedCafesAction(
  endpoint: string
): Promise<
  ActionResult<{
    cafes: Array<{ slug: string; name: string; marketingConsent: boolean }>;
  }>
> {
  if (!endpoint || !endpoint.startsWith("http")) {
    return { success: true, data: { cafes: [] } };
  }

  const supabase = createAdminClient();
  const { data: rows, error } = await supabase
    .from("push_subscriptions")
    .select("marketing_consent, restaurants!inner(slug, name)")
    .eq("endpoint", endpoint)
    .eq("is_active", true);

  if (error || !rows) {
    return { success: true, data: { cafes: [] } };
  }

  const cafes = rows.map((row) => {
    const rest = row.restaurants as unknown as { slug: string; name: string };
    return {
      slug: rest.slug,
      name: rest.name,
      marketingConsent: Boolean(row.marketing_consent),
    };
  });

  return { success: true, data: { cafes } };
}

/**
 * Public action: Records opt-in funnel events per café (card_shown, button_tapped, granted, denied, saved).
 */
export async function recordPushOptInEventAction(
  slug: string,
  eventType: "card_shown" | "button_tapped" | "granted" | "denied" | "saved"
): Promise<ActionResult<{ recorded: boolean }>> {
  const parsed = PushOptInEventTypeSchema.safeParse(eventType);
  if (!parsed.success) {
    return { success: false, error: "Invalid event type." };
  }

  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  const { error } = await supabase.from("push_opt_in_events").insert({
    restaurant_id: restaurant.id,
    event_type: parsed.data,
  });

  if (error) {
    return { success: false, error: "Failed to record event." };
  }

  return { success: true, data: { recorded: true } };
}

/**
 * Public action: Diners easily unsubscribe from web push notifications.
 */
export async function unsubscribePushAction(
  slug: string,
  endpoint: string
): Promise<ActionResult<{ unsubscribed: boolean }>> {
  if (!endpoint || !endpoint.startsWith("http")) {
    return { success: false, error: "Invalid push subscription endpoint." };
  }

  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  const { error } = await supabase
    .from("push_subscriptions")
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq("restaurant_id", restaurant.id)
    .eq("endpoint", endpoint);

  if (error) {
    return { success: false, error: "Failed to update subscription status." };
  }

  return { success: true, data: { unsubscribed: true } };
}

/**
 * Public action: Validates a coupon code during diner checkout.
 */
export async function validateAndApplyCouponAction(
  slug: string,
  input: ValidateCouponInput
): Promise<
  ActionResult<{
    couponId: string;
    code: string;
    discountAmount: number;
    description: string | null;
  }>
> {
  const parsed = ValidateCouponInputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const { code, order_amount, customer_phone } = parsed.data;
  const supabase = createAdminClient();

  // 1. Resolve restaurant
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  // 2. Fetch coupon
  const cleanCode = code.toUpperCase().trim();
  const { data: coupon, error: couponError } = await supabase
    .from("coupons")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .eq("code", cleanCode)
    .maybeSingle();

  if (couponError || !coupon) {
    return { success: false, error: `Coupon '${cleanCode}' is invalid.` };
  }

  // 3. Query total redemptions for this coupon
  const { count: totalRedemptions } = await supabase
    .from("coupon_redemptions")
    .select("id", { count: "exact", head: true })
    .eq("coupon_id", coupon.id);

  // 4. Query customer redemptions if phone is provided
  let customerRedemptions = 0;
  if (customer_phone) {
    const phoneNorm = normalizeIndianPhone(customer_phone);
    if (phoneNorm.isValid && phoneNorm.normalized) {
      const { count: cCount } = await supabase
        .from("coupon_redemptions")
        .select("id", { count: "exact", head: true })
        .eq("coupon_id", coupon.id)
        .eq("customer_phone", phoneNorm.normalized);

      customerRedemptions = cCount || 0;
    }
  }

  // 5. Evaluate coupon rules
  const evalResult = evaluateCoupon(coupon as CouponRuleRecord, order_amount, {
    totalRedemptions: totalRedemptions || 0,
    customerRedemptions,
  });

  if (!evalResult.isValid) {
    return { success: false, error: evalResult.error || "Coupon cannot be applied." };
  }

  return {
    success: true,
    data: {
      couponId: coupon.id,
      code: coupon.code,
      discountAmount: evalResult.discountAmount,
      description: coupon.description,
    },
  };
}

// ==========================================
// 2. STAFF MARKETING ACTIONS
// ==========================================

export async function getAudienceCountAction(
  slug: string,
  audience: "all" | "recent_30" | "recent_60" | "vip"
): Promise<ActionResult<{ count: number }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant }) => {
    const subs = await getAudienceSubscriptions(restaurant.id, audience);
    return { success: true, data: { count: subs.length } };
  });
}

export async function uploadCampaignBannerAction(
  slug: string,
  formData: FormData
): Promise<ActionResult<{ publicUrl: string }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const file = formData.get("file") as File | null;
    if (!file || typeof file === "string") {
      return { success: false, error: "Please provide a valid image file." };
    }

    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { success: false, error: "Only JPG, PNG, and WebP images are allowed." };
    }

    const MAX_SIZE = 3 * 1024 * 1024; // 3 MB
    if (file.size > MAX_SIZE) {
      return { success: false, error: "Image file must be under 3 MB." };
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "webp";
    const filename = `${restaurant.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Try marketing bucket first, fallback to menu-images
    let bucketName = "marketing";
    let { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filename, buffer, {
        contentType: file.type || "image/webp",
        upsert: true,
      });

    if (uploadError) {
      bucketName = "menu-images";
      const fallbackUpload = await supabase.storage
        .from(bucketName)
        .upload(`marketing-${filename}`, buffer, {
          contentType: file.type || "image/webp",
          upsert: true,
        });
      uploadError = fallbackUpload.error;
    }

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    const { data: publicUrlData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(bucketName === "marketing" ? filename : `marketing-${filename}`);

    return { success: true, data: { publicUrl: publicUrlData.publicUrl } };
  });
}

export async function createCampaignAction(
  slug: string,
  input: CampaignInput
): Promise<ActionResult<{ campaignId: string; status: string; autoDelayed?: boolean; message?: string }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, user, supabase }) => {
    const parsed = CampaignInputSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { title, message, image_url, deep_link, audience, schedule_mode, scheduled_at, ignore_quiet_hours } =
      parsed.data;

    const normalizedLink = normalizeAndValidateDeepLink(deep_link);
    if (!normalizedLink.valid) {
      return { success: false, error: normalizedLink.error || "Invalid campaign link." };
    }
    const safeDeepLink = normalizedLink.value;

    // Abuse guard: check daily campaigns count (resets at midnight IST, not UTC)
    const todayStart = getISTDayStartUTC();

    const { data: todayCampaigns } = await supabase
      .from("campaigns")
      .select("id, created_at, status")
      .eq("restaurant_id", restaurant.id)
      .gte("created_at", todayStart.toISOString())
      .order("created_at", { ascending: false });

    if (todayCampaigns && todayCampaigns.length >= MAX_DAILY_CAMPAIGNS) {
      return {
        success: false,
        error: `Daily limit reached. Maximum ${MAX_DAILY_CAMPAIGNS} marketing campaigns allowed per day.`,
      };
    }

    if (todayCampaigns && todayCampaigns.length > 0) {
      const lastCampaignTime = new Date(todayCampaigns[0].created_at).getTime();
      const elapsed = Date.now() - lastCampaignTime;
      if (elapsed < MIN_CAMPAIGN_INTERVAL_MS) {
        const waitMins = Math.ceil((MIN_CAMPAIGN_INTERVAL_MS - elapsed) / 60000);
        return {
          success: false,
          error: `Please wait ${waitMins} more minute(s) before creating another campaign.`,
        };
      }
    }

    // Quiet Hours Policy: 10:00 PM to 08:00 AM IST
    let effectiveScheduleMode = schedule_mode;
    let effectiveScheduledAt: string | null = null;
    if (scheduled_at) {
      try {
        effectiveScheduledAt = parseISTScheduledAt(scheduled_at);
      } catch {
        return { success: false, error: "Invalid scheduled date/time." };
      }
    }
    let autoDelayed = false;
    let quietHoursNotice: string | undefined;

    if (schedule_mode === "now") {
      const quiet = isISTQuietHours();
      if (quiet.inQuietHours && !ignore_quiet_hours) {
        effectiveScheduleMode = "scheduled";
        effectiveScheduledAt = quiet.nextAllowedDate.toISOString();
        autoDelayed = true;
        quietHoursNotice = "Current time is within quiet hours (10 PM – 8 AM IST). Campaign is auto-scheduled for 08:00 AM IST.";
      }
    }

    const isScheduled = effectiveScheduleMode === "scheduled" && effectiveScheduledAt;
    const initialStatus = isScheduled ? "scheduled" : "queued";

    let { data: campaign, error } = await supabase
      .from("campaigns")
      .insert({
        restaurant_id: restaurant.id,
        created_by: user.id,
        title,
        message,
        image_url: image_url || null,
        deep_link: safeDeepLink,
        audience,
        status: initialStatus,
        scheduled_at: isScheduled ? effectiveScheduledAt : null,
      })
      .select("id")
      .single();

    if (error && error.message.toLowerCase().includes("row-level security")) {
      const admin = createAdminClient();
      const res = await admin
        .from("campaigns")
        .insert({
          restaurant_id: restaurant.id,
          created_by: user.id,
          title,
          message,
          image_url: image_url || null,
          deep_link: deep_link || null,
          audience,
          status: initialStatus,
          scheduled_at: isScheduled ? effectiveScheduledAt : null,
        })
        .select("id")
        .single();
      campaign = res.data;
      error = res.error;
    }

    if (error || !campaign) {
      return { success: false, error: error?.message || "Failed to create campaign." };
    }

    // If immediate send requested and not auto-delayed
    if (effectiveScheduleMode === "now") {
      try {
        const { recipientsCount } = await enqueueCampaign(campaign.id, restaurant.id);
        if (recipientsCount > 0) {
          // Immediately process initial batch within request budget
          await processCampaignRecipients(campaign.id, 15000);
        }
      } catch (sendErr) {
        console.error("Failed to process immediate broadcast queue:", sendErr);
      }
    }

    revalidatePath(`/${slug}/dashboard/marketing`);
    return {
      success: true,
      data: {
        campaignId: campaign.id,
        status: initialStatus,
        autoDelayed,
        message: quietHoursNotice,
      },
    };
  });
}

export async function retryCampaignAction(
  slug: string,
  campaignId: string
): Promise<ActionResult<{ retriedCount: number }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant }) => {
    try {
      const { retriedCount } = await retryFailedRecipients(campaignId, restaurant.id);
      revalidatePath(`/${slug}/dashboard/marketing`);
      return { success: true, data: { retriedCount } };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : "Failed to retry campaign" };
    }
  });
}

/**
 * Staff action: Registers the current staff member's browser as a test device.
 * Test devices never count as diners and never receive marketing campaigns.
 */
export async function registerStaffTestDeviceAction(
  slug: string,
  input: {
    endpoint: string;
    p256dh: string;
    auth: string;
    user_agent?: string | null;
  }
): Promise<ActionResult<{ registered: boolean }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant }) => {
    const parsed = ResyncPushSubscriptionInputSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Invalid subscription data" };
    }

    const { endpoint, p256dh, auth, user_agent } = parsed.data;
    const supabase = createAdminClient();
    const { error } = await supabase.from("push_subscriptions").upsert(
      {
        restaurant_id: restaurant.id,
        customer_id: null,
        endpoint,
        p256dh,
        auth,
        user_agent: user_agent || null,
        marketing_consent: false,
        marketing_consent_at: null,
        is_staff_test: true,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "restaurant_id,endpoint" }
    );

    if (error) {
      return { success: false, error: "Failed to register staff test device." };
    }

    return { success: true, data: { registered: true } };
  });
}

export async function sendTestNotificationAction(
  slug: string,
  title: string,
  body: string,
  imageUrl?: string | null,
  deepLink?: string | null,
  targetEndpoint?: string
): Promise<ActionResult<{ sent: boolean }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    // Strictly require the caller's own device endpoint; never fall back to a real diner
    if (!targetEndpoint || !targetEndpoint.startsWith("http")) {
      return {
        success: false,
        error: "Click 'Enable on this device' first so the test goes only to your device.",
      };
    }

    const { data: targetSub, error } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth, restaurant_id, customer_id, is_staff_test")
      .eq("restaurant_id", restaurant.id)
      .eq("endpoint", targetEndpoint)
      .eq("is_active", true)
      .eq("is_staff_test", true)
      .maybeSingle();

    if (error || !targetSub) {
      return {
        success: false,
        error: "This device is not registered as a staff test device. Click 'Enable on this device' first.",
      };
    }

    const result = await sendTestPushToSubscriber(targetSub, {
      title,
      body,
      image: imageUrl || undefined,
      url: deepLink || `/${slug}`,
    });

    revalidatePath(`/${slug}/dashboard/marketing`);

    if (!result.success) {
      return { success: false, error: result.error || "Failed to deliver test notification." };
    }

    return { success: true, data: { sent: true } };
  });
}

export async function createCouponAction(
  slug: string,
  input: CouponInput
): Promise<ActionResult<{ id: string }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = CouponInputSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const data = parsed.data;

    let { data: newCoupon, error } = await supabase
      .from("coupons")
      .insert({
        restaurant_id: restaurant.id,
        code: data.code,
        title: data.title || null,
        description: data.description || null,
        type: data.type,
        value: data.value,
        min_order_amount: data.min_order_amount,
        max_discount_cap: data.max_discount_cap || null,
        valid_from: data.valid_from ? new Date(data.valid_from).toISOString() : new Date().toISOString(),
        valid_until: data.valid_until ? new Date(data.valid_until).toISOString() : null,
        usage_limit: data.usage_limit || null,
        usage_per_customer: data.usage_per_customer,
        auto_apply: data.auto_apply,
        active_days: data.active_days,
        start_hour: data.start_hour,
        end_hour: data.end_hour,
        is_active: data.is_active,
      })
      .select("id")
      .single();

    if (error && error.message.toLowerCase().includes("row-level security")) {
      const admin = createAdminClient();
      const res = await admin
        .from("coupons")
        .insert({
          restaurant_id: restaurant.id,
          code: data.code,
          title: data.title || null,
          description: data.description || null,
          type: data.type,
          value: data.value,
          min_order_amount: data.min_order_amount,
          max_discount_cap: data.max_discount_cap || null,
          valid_from: data.valid_from ? new Date(data.valid_from).toISOString() : new Date().toISOString(),
          valid_until: data.valid_until ? new Date(data.valid_until).toISOString() : null,
          usage_limit: data.usage_limit || null,
          usage_per_customer: data.usage_per_customer,
          auto_apply: data.auto_apply,
          active_days: data.active_days,
          start_hour: data.start_hour,
          end_hour: data.end_hour,
          is_active: data.is_active,
        })
        .select("id")
        .single();
      newCoupon = res.data;
      error = res.error;
    }

    if (error || !newCoupon) {
      return {
        success: false,
        error: error?.code === "23505" ? `Coupon code '${data.code}' already exists.` : error?.message || "Failed to create coupon.",
      };
    }

    revalidatePath(`/${slug}/dashboard/marketing`);
    revalidateTag(`coupons-${restaurant.id}`, { expire: 0 });
    revalidateTag(`marketing-${restaurant.id}`, { expire: 0 });
    return { success: true, data: { id: newCoupon.id } };
  });
}

export async function toggleCouponAction(
  slug: string,
  couponId: string,
  isActive: boolean
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    let { error } = await supabase
      .from("coupons")
      .update({ is_active: isActive, updated_at: new Date().toISOString() })
      .eq("id", couponId)
      .eq("restaurant_id", restaurant.id);

    if (error && error.message.toLowerCase().includes("row-level security")) {
      const admin = createAdminClient();
      const res = await admin
        .from("coupons")
        .update({ is_active: isActive, updated_at: new Date().toISOString() })
        .eq("id", couponId)
        .eq("restaurant_id", restaurant.id);
      error = res.error;
    }

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${slug}/dashboard/marketing`);
    revalidateTag(`coupons-${restaurant.id}`, { expire: 0 });
    revalidateTag(`marketing-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

export async function deleteCouponAction(
  slug: string,
  couponId: string
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    let { error } = await supabase
      .from("coupons")
      .delete()
      .eq("id", couponId)
      .eq("restaurant_id", restaurant.id);

    if (error && error.message.toLowerCase().includes("row-level security")) {
      const admin = createAdminClient();
      const res = await admin
        .from("coupons")
        .delete()
        .eq("id", couponId)
        .eq("restaurant_id", restaurant.id);
      error = res.error;
    }

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${slug}/dashboard/marketing`);
    revalidateTag(`coupons-${restaurant.id}`, { expire: 0 });
    revalidateTag(`marketing-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

// ==========================================
// 3. WHATSAPP BILL LOGGING ACTION (Phase 3)
// ==========================================

export async function recordWhatsAppBillSentAction(
  slug: string,
  orderId: string,
  phone: string
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager", "cashier"], async ({ restaurant, user, supabase }) => {
    const phoneNorm = normalizeIndianPhone(phone);
    if (!phoneNorm.isValid) {
      return { success: false, error: phoneNorm.error };
    }

    const nowIso = new Date().toISOString();

    // 1. Update order
    const { error: orderError } = await supabase
      .from("orders")
      .update({
        customer_phone: phoneNorm.normalized,
        whatsapp_sent_at: nowIso,
        whatsapp_sent_by: user.id,
      })
      .eq("id", orderId)
      .eq("restaurant_id", restaurant.id);

    if (orderError) {
      return { success: false, error: orderError.message };
    }

    // 2. Audit log
    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "bill.whatsapp_sent",
      entity: "orders",
      entityId: orderId,
      meta: {
        phone: phoneNorm.normalized,
        timestamp: nowIso,
      },
    });

    return { success: true };
  });
}
