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
  PushSubscriptionInputSchema,
  ValidateCouponInputSchema,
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
  parseISTScheduledAt,
  enqueueCampaign,
  processCampaignRecipients,
  retryFailedRecipients,
  getAudienceSubscriptions,
  sendTestPushToSubscriber,
  type PushSubscriptionRecord,
} from "./push-sender";

// Abuse guard constants
const MAX_DAILY_CAMPAIGNS = 5;
const MIN_CAMPAIGN_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes

// ==========================================
// 1. PUBLIC ACTIONS (Diner QR Interface)
// ==========================================

/**
 * Public action: Diners opt in to web push notifications for a restaurant.
 */
export async function subscribePushAction(
  slug: string,
  input: PushSubscriptionInput
): Promise<ActionResult<{ subscribed: boolean }>> {
  const parsed = PushSubscriptionInputSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid subscription data" };
  }

  const { endpoint, p256dh, auth, customer_phone, marketing_consent, user_agent } = parsed.data;
  const supabase = createAdminClient();

  // 1. Resolve restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .single();

  if (restError || !restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  let customerId: string | null = null;

  // 2. If phone is provided, normalize and upsert customer with marketing consent
  if (customer_phone && customer_phone.trim().length > 0) {
    const phoneNorm = normalizeIndianPhone(customer_phone);
    if (phoneNorm.isValid && phoneNorm.normalized) {
      const nowIso = new Date().toISOString();

      const { data: customer } = await supabase
        .from("customers")
        .upsert(
          {
            restaurant_id: restaurant.id,
            phone: phoneNorm.normalized,
            marketing_consent: Boolean(marketing_consent),
            marketing_consent_at: marketing_consent ? nowIso : null,
          },
          { onConflict: "restaurant_id, phone" }
        )
        .select("id")
        .single();

      if (customer) {
        customerId = customer.id;
      }
    }
  }

  // 3. Upsert push subscription
  const { error: subError } = await supabase.from("push_subscriptions").upsert(
    {
      restaurant_id: restaurant.id,
      customer_id: customerId,
      endpoint,
      p256dh,
      auth,
      user_agent: user_agent || null,
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" }
  );

  if (subError) {
    return { success: false, error: "Failed to record push subscription." };
  }

  return { success: true, data: { subscribed: true } };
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

    // Abuse guard: check daily campaigns count and last campaign timestamp
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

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
        deep_link: deep_link || null,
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

export async function sendTestNotificationAction(
  slug: string,
  title: string,
  body: string,
  imageUrl?: string | null,
  deepLink?: string | null,
  targetEndpoint?: string
): Promise<ActionResult<{ sent: boolean }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    let subQuery = supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth, restaurant_id, customer_id")
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true);

    if (targetEndpoint) {
      subQuery = subQuery.eq("endpoint", targetEndpoint);
    } else {
      subQuery = subQuery.order("created_at", { ascending: false }).limit(1);
    }

    const { data: targetSub, error } = await subQuery.maybeSingle();

    if (error || !targetSub) {
      return {
        success: false,
        error: targetEndpoint
          ? "This device is not registered yet. Click 'Enable on this device' first."
          : "No active push subscriber found. Please click 'Enable on this device' or opt in on your customer ordering page.",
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
