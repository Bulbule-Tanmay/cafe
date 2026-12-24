import * as webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  url?: string;
  campaignId?: string;
}

export interface PushSubscriptionRecord {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  restaurant_id: string;
  customer_id?: string | null;
}

let vapidConfigured = false;

export function ensureVapidConfigured(): boolean {
  if (vapidConfigured) return true;
  const publicKey = process.env.VAPID_PUBLIC_KEY || process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@cryemic.in";

  if (publicKey && privateKey) {
    try {
      webpush.setVapidDetails(subject, publicKey, privateKey);
      vapidConfigured = true;
      return true;
    } catch (e) {
      console.error("Failed to initialize VAPID details:", e);
      return false;
    }
  }
  return false;
}

/**
 * Parses a naive datetime-local string (e.g. "2026-12-22T16:00") as IST (+05:30).
 * Leaves strings with an explicit timezone offset (Z or ±HH:MM) untouched.
 */
export function parseISTScheduledAt(value: string): string {
  const trimmed = value.trim();
  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  const normalized = hasOffset ? trimmed : `${trimmed}+05:30`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error("Invalid scheduled date/time.");
  }
  return parsed.toISOString();
}

/**
 * Returns the UTC Date corresponding to midnight (00:00:00.000) IST of the given date.
 */
export function getISTDayStartUTC(date = new Date()): Date {
  const istOffsetMs = 330 * 60 * 1000;
  const istDate = new Date(date.getTime() + istOffsetMs);
  istDate.setUTCHours(0, 0, 0, 0);
  return new Date(istDate.getTime() - istOffsetMs);
}

/**
 * Evaluates whether a given date falls within IST quiet hours (10:00 PM – 08:00 AM IST).
 * IST is UTC+05:30.
 */
export function isISTQuietHours(date = new Date()): {
  inQuietHours: boolean;
  currentISTHours: number;
  currentISTMinutes: number;
  nextAllowedDate: Date;
} {
  // Convert UTC time to IST (UTC + 5 hours 30 minutes = 330 mins)
  const istOffsetMs = 330 * 60 * 1000;
  const istTimeMs = date.getTime() + istOffsetMs;
  const istDate = new Date(istTimeMs);

  const istHours = istDate.getUTCHours();
  const istMinutes = istDate.getUTCMinutes();

  const inQuietHours = istHours >= 22 || istHours < 8;

  // Calculate next 08:00 AM IST in UTC
  // If hours >= 22, next 8 AM is next calendar day in IST.
  // If hours < 8, next 8 AM is today in IST.
  const nextIst = new Date(istTimeMs);
  if (istHours >= 22) {
    nextIst.setUTCDate(nextIst.getUTCDate() + 1);
  }
  nextIst.setUTCHours(8, 0, 0, 0);

  // Convert next IST back to UTC
  const nextAllowedDate = new Date(nextIst.getTime() - istOffsetMs);

  return {
    inQuietHours,
    currentISTHours: istHours,
    currentISTMinutes: istMinutes,
    nextAllowedDate,
  };
}

const AUDIENCE_PAGE_SIZE = 500;
const CUSTOMER_ID_CHUNK_SIZE = 200;

/**
 * Resolves audience filter with pagination (handles >1,000 subscribers).
 * Marketing audiences strictly require is_active=true, marketing_consent=true, is_staff_test=false.
 */
export async function getAudienceSubscriptions(
  restaurantId: string,
  audience: "all" | "recent_30" | "recent_60" | "vip"
): Promise<PushSubscriptionRecord[]> {
  const supabase = createAdminClient();

  async function fetchAllSubscriptions(customerIds?: string[]): Promise<PushSubscriptionRecord[]> {
    const results: PushSubscriptionRecord[] = [];
    let offset = 0;

    while (true) {
      let query = supabase
        .from("push_subscriptions")
        .select("id, endpoint, p256dh, auth, restaurant_id, customer_id")
        .eq("restaurant_id", restaurantId)
        .eq("is_active", true)
        .eq("marketing_consent", true)
        .eq("is_staff_test", false)
        .order("id", { ascending: true })
        .range(offset, offset + AUDIENCE_PAGE_SIZE - 1);

      if (customerIds) {
        query = query.in("customer_id", customerIds);
      }

      const { data, error } = await query;
      if (error) {
        throw new Error(`Failed to fetch push audience: ${error.message}`);
      }

      const page = (data || []) as PushSubscriptionRecord[];
      results.push(...page);
      if (page.length < AUDIENCE_PAGE_SIZE) break;
      offset += AUDIENCE_PAGE_SIZE;
    }

    return results;
  }

  async function fetchAllCustomerIds(mode: "recent_30" | "recent_60" | "vip"): Promise<string[]> {
    const ids: string[] = [];
    let offset = 0;

    while (true) {
      let query = supabase
        .from("customers")
        .select("id")
        .eq("restaurant_id", restaurantId)
        .order("id", { ascending: true })
        .range(offset, offset + AUDIENCE_PAGE_SIZE - 1);

      if (mode === "vip") {
        query = query.or("visits.gte.3,total_spent.gte.1000");
      } else {
        const days = mode === "recent_30" ? 30 : 60;
        const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
        query = query.gte("last_visit", sinceDate);
      }

      const { data, error } = await query;
      if (error) {
        throw new Error(`Failed to fetch audience customers: ${error.message}`);
      }

      const page = (data || []).map((c) => c.id as string);
      ids.push(...page);
      if (page.length < AUDIENCE_PAGE_SIZE) break;
      offset += AUDIENCE_PAGE_SIZE;
    }

    return ids;
  }

  if (audience === "all") {
    return fetchAllSubscriptions();
  }

  const custIds = await fetchAllCustomerIds(audience);
  if (custIds.length === 0) {
    return [];
  }

  const deduped = new Map<string, PushSubscriptionRecord>();
  for (let i = 0; i < custIds.length; i += CUSTOMER_ID_CHUNK_SIZE) {
    const chunk = custIds.slice(i, i + CUSTOMER_ID_CHUNK_SIZE);
    const subs = await fetchAllSubscriptions(chunk);
    for (const s of subs) deduped.set(s.id, s);
  }
  return Array.from(deduped.values());
}

export interface SendPushOptions {
  TTL?: number;
  urgency?: "very-low" | "low" | "normal" | "high";
}

/**
 * Sends a web push notification to a single subscriber.
 * - On 404/410: deactivates EVERY row sharing this endpoint.
 * - On 401/403: NEVER deactivates subscribers (likely a VAPID key mismatch) and flags vapidAuthError.
 */
export async function sendPushToSubscription(
  subscription: PushSubscriptionRecord,
  payload: PushNotificationPayload,
  options: SendPushOptions = {}
): Promise<{ success: boolean; statusCode?: number; error?: string; vapidAuthError?: boolean }> {
  if (!ensureVapidConfigured()) {
    return {
      success: false,
      error: "Web Push is not configured: VAPID keys are missing from environment variables.",
      vapidAuthError: true,
    };
  }

  const pushSubscription = {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.p256dh,
      auth: subscription.auth,
    },
  };

  const stringPayload = JSON.stringify(payload);
  const supabase = createAdminClient();

  try {
    const res = await webpush.sendNotification(pushSubscription, stringPayload, {
      TTL: options.TTL ?? 14400, // default 4h for offers
      urgency: options.urgency ?? "normal",
    });

    await supabase
      .from("push_subscriptions")
      .update({ last_success_at: new Date().toISOString() })
      .eq("id", subscription.id);

    return { success: true, statusCode: res.statusCode };
  } catch (err: unknown) {
    const pushErr = err as {
      statusCode?: number;
      body?: string;
      message?: string;
    };
    const statusCode = pushErr?.statusCode;
    let errorMsg = pushErr?.message || "Push delivery error";

    if (statusCode === 404 || statusCode === 410) {
      await supabase
        .from("push_subscriptions")
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq("endpoint", subscription.endpoint);
      errorMsg = "Subscriber endpoint is expired or unsubscribed. Deactivated.";
    } else if (statusCode === 401 || statusCode === 403) {
      // Do NOT deactivate subscribers on 401/403 — this usually means a VAPID key problem.
      console.error("[PUSH VAPID AUTH ERROR] Push service returned", statusCode, pushErr?.body || errorMsg);
      return {
        success: false,
        statusCode,
        vapidAuthError: true,
        error: `Push service auth error (${statusCode}). Check VAPID keys; subscribers were NOT deactivated.`,
      };
    } else if (pushErr?.body) {
      errorMsg = `${pushErr.message}: ${pushErr.body.trim()}`;
    }

    return { success: false, statusCode, error: errorMsg };
  }
}

/**
 * Enqueues a campaign into the queue model.
 * Populates campaign_recipients in 'pending' status.
 */
export async function enqueueCampaign(
  campaignId: string,
  restaurantId: string
): Promise<{ recipientsCount: number }> {
  const supabase = createAdminClient();

  const { data: campaign, error: campError } = await supabase
    .from("campaigns")
    .select("id, restaurant_id, audience, status")
    .eq("id", campaignId)
    .eq("restaurant_id", restaurantId)
    .single();

  if (campError || !campaign) {
    throw new Error("Campaign not found.");
  }

  const subs = await getAudienceSubscriptions(
    restaurantId,
    campaign.audience as "all" | "recent_30" | "recent_60" | "vip"
  );

  if (subs.length === 0) {
    await supabase
      .from("campaigns")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        recipients_count: 0,
        delivered_count: 0,
        failed_count: 0,
      })
      .eq("id", campaignId);

    return { recipientsCount: 0 };
  }

  // Insert rows into campaign_recipients in batches of 200 and check every error
  const CHUNK_SIZE = 200;
  for (let i = 0; i < subs.length; i += CHUNK_SIZE) {
    const chunk = subs.slice(i, i + CHUNK_SIZE).map((s) => ({
      campaign_id: campaignId,
      subscription_id: s.id,
      restaurant_id: restaurantId,
      status: "pending",
    }));

    const { error: upsertErr } = await supabase
      .from("campaign_recipients")
      .upsert(chunk, { onConflict: "campaign_id,subscription_id" });

    if (upsertErr) {
      throw new Error(`Failed to enqueue campaign recipients: ${upsertErr.message}`);
    }
  }

  const { error: updateErr } = await supabase
    .from("campaigns")
    .update({
      status: "queued",
      recipients_count: subs.length,
    })
    .eq("id", campaignId);

  if (updateErr) {
    throw new Error(`Failed to update campaign queue state: ${updateErr.message}`);
  }

  return { recipientsCount: subs.length };
}

/**
 * Worker: Processes pending recipients for a specific campaign within a time budget.
 * Resumes safely if interrupted and avoids double-sends.
 */
export async function processCampaignRecipients(
  campaignId: string,
  timeBudgetMs = 20000
): Promise<{
  finished: boolean;
  processed: number;
  delivered: number;
  failed: number;
  remaining: number;
}> {
  const startTime = Date.now();
  const supabase = createAdminClient();

  const { data: campaign, error: campError } = await supabase
    .from("campaigns")
    .select("id, restaurant_id, title, message, image_url, deep_link, status")
    .eq("id", campaignId)
    .single();

  if (campError || !campaign) {
    throw new Error("Campaign not found for processing.");
  }

  // Enforce quiet hours (10 PM - 8 AM IST) at send time for all marketing campaigns
  const quiet = isISTQuietHours();
  if (quiet.inQuietHours) {
    await supabase
      .from("campaigns")
      .update({
        status: "scheduled",
        scheduled_at: quiet.nextAllowedDate.toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId);

    return {
      finished: false,
      processed: 0,
      delivered: 0,
      failed: 0,
      remaining: 0,
    };
  }

  // Resolve café slug so even campaigns without a deep_link open the café page & track clicks
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("slug")
    .eq("id", campaign.restaurant_id)
    .maybeSingle();

  const fallbackTarget = restaurant?.slug ? `/${restaurant.slug}` : "/";
  const resolvedRedirect = campaign.deep_link || fallbackTarget;

  // Mark as sending with a 2-minute expiring lease
  if (campaign.status === "queued" || campaign.status === "sending") {
    await supabase
      .from("campaigns")
      .update({
        status: "sending",
        lease_until: new Date(Date.now() + 120_000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", campaignId);
  }

  let totalProcessed = 0;
  let totalDelivered = 0;
  let totalFailed = 0;
  let haltedForVapidError = false;

  const BATCH_SIZE = 15;

  while (Date.now() - startTime < timeBudgetMs) {
    // 1. Atomically claim next batch via FOR UPDATE SKIP LOCKED + expiring lease
    let claimedRows: Array<{ id: string; subscription_id: string }> = [];
    const { data: rpcRows, error: rpcErr } = await supabase.rpc("claim_campaign_recipients", {
      p_campaign_id: campaignId,
      p_batch_size: BATCH_SIZE,
      p_lease_seconds: 120,
    });

    if (!rpcErr && rpcRows) {
      claimedRows = rpcRows as Array<{ id: string; subscription_id: string }>;
    } else {
      // Fallback if migration 00026 RPC isn't deployed yet
      const { data: pendingRows, error: pendErr } = await supabase
        .from("campaign_recipients")
        .select("id, subscription_id")
        .eq("campaign_id", campaignId)
        .eq("status", "pending")
        .limit(BATCH_SIZE);

      if (pendErr) {
        throw new Error(`Failed to fetch pending recipients: ${pendErr.message}`);
      }
      claimedRows = (pendingRows || []) as Array<{ id: string; subscription_id: string }>;
    }

    if (claimedRows.length === 0) {
      break;
    }

    // 2. Fetch push subscription keys for these recipients
    const subIds = claimedRows.map((r) => r.subscription_id);
    const { data: subs, error: subsErr } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth, restaurant_id, customer_id")
      .in("id", subIds)
      .eq("is_active", true);

    if (subsErr) {
      throw new Error(`Failed to load subscriptions: ${subsErr.message}`);
    }

    const subMap = new Map((subs || []).map((s) => [s.id, s]));

    // 3. Dispatch concurrently with offer TTL (4h) & normal urgency
    const batchResults = await Promise.all(
      claimedRows.map(async (row) => {
        const sub = subMap.get(row.subscription_id);
        if (!sub) {
          return {
            rowId: row.id,
            success: false,
            error: "Subscription missing or inactive",
            statusCode: 410,
            vapidAuthError: false,
          };
        }
        const payload: PushNotificationPayload = {
          title: campaign.title,
          body: campaign.message,
          icon: "/icons/icon-192.png",
          badge: "/icons/badge-72.png",
          image: campaign.image_url || undefined,
          url: `/api/track/push-click?campaignId=${campaignId}&rid=${row.id}&redirect=${encodeURIComponent(resolvedRedirect)}`,
          campaignId,
        };
        const res = await sendPushToSubscription(sub, payload, {
          TTL: 14400,
          urgency: "normal",
        });
        return {
          rowId: row.id,
          success: res.success,
          error: res.error,
          statusCode: res.statusCode,
          vapidAuthError: Boolean(res.vapidAuthError),
        };
      })
    );

    // 4. Update recipient records
    for (const r of batchResults) {
      totalProcessed++;
      if (r.success) {
        totalDelivered++;
      } else {
        totalFailed++;
      }

      const { error: rowErr } = await supabase
        .from("campaign_recipients")
        .update({
          status: r.vapidAuthError ? "pending" : r.success ? "delivered" : "failed",
          error_message: r.error || null,
          status_code: r.statusCode || null,
          lease_until: null,
          sent_at: r.vapidAuthError ? null : new Date().toISOString(),
        })
        .eq("id", r.rowId);

      if (rowErr) {
        console.error("Failed to update recipient status:", rowErr.message);
      }

      if (r.vapidAuthError) {
        haltedForVapidError = true;
      }
    }

    if (haltedForVapidError) {
      await supabase
        .from("campaigns")
        .update({
          status: "failed",
          lease_until: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", campaignId);
      break;
    }
  }

  // 5. Check remaining pending or in-flight processing recipients
  const { count: remainingCount } = await supabase
    .from("campaign_recipients")
    .select("id", { count: "exact", head: true })
    .eq("campaign_id", campaignId)
    .in("status", ["pending", "processing"]);

  const isFinished = !haltedForVapidError && (remainingCount || 0) === 0;

  if (isFinished) {
    const [{ count: deliveredCount }, { count: failedCount }] = await Promise.all([
      supabase
        .from("campaign_recipients")
        .select("id", { count: "exact", head: true })
        .eq("campaign_id", campaignId)
        .eq("status", "delivered"),
      supabase
        .from("campaign_recipients")
        .select("id", { count: "exact", head: true })
        .eq("campaign_id", campaignId)
        .eq("status", "failed"),
    ]);

    await supabase
      .from("campaigns")
      .update({
        status: (deliveredCount || 0) > 0 ? "sent" : (failedCount || 0) > 0 ? "failed" : "sent",
        lease_until: null,
        sent_at: new Date().toISOString(),
        delivered_count: deliveredCount || 0,
        failed_count: failedCount || 0,
      })
      .eq("id", campaignId);
  }

  return {
    finished: isFinished,
    processed: totalProcessed,
    delivered: totalDelivered,
    failed: totalFailed,
    remaining: remainingCount || 0,
  };
}

/**
 * Claims and processes campaigns from the queue.
 * Claims atomically using RPC function to prevent double-sends.
 */
export async function claimAndProcessQueue(timeBudgetMs = 25000) {
  // Enforce quiet hours (10 PM - 8 AM IST) at send time for all marketing campaigns
  if (isISTQuietHours().inQuietHours) {
    return { processedCampaigns: [] as string[], deferredForQuietHours: true };
  }

  const supabase = createAdminClient();
  const startTime = Date.now();
  const processedCampaigns: string[] = [];

  while (Date.now() - startTime < timeBudgetMs - 4000) {
    // 1. Claim next campaign atomically via DB RPC
    const { data: claimed, error: claimError } = await supabase.rpc(
      "claim_next_campaign_for_processing"
    );

    let campaignToProcess: { id: string; restaurant_id: string } | null = null;

    if (!claimError && claimed && claimed.length > 0) {
      campaignToProcess = claimed[0];
    } else {
      // Fallback query if RPC isn't deployed yet
      const nowIso = new Date().toISOString();
      const { data: fallback } = await supabase
        .from("campaigns")
        .select("id, restaurant_id, status")
        .or(`status.eq.queued,status.eq.sending,and(status.eq.scheduled,scheduled_at.lte.${nowIso})`)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (fallback) {
        await supabase
          .from("campaigns")
          .update({ status: "sending" })
          .eq("id", fallback.id);
        campaignToProcess = fallback;
      }
    }

    if (!campaignToProcess) {
      break;
    }

    // 2. Ensure recipients are enqueued
    const { count: existingRecipients } = await supabase
      .from("campaign_recipients")
      .select("id", { count: "exact", head: true })
      .eq("campaign_id", campaignToProcess.id);

    if (!existingRecipients || existingRecipients === 0) {
      await enqueueCampaign(campaignToProcess.id, campaignToProcess.restaurant_id);
    }

    // 3. Process recipients within remaining time budget
    const remainingBudget = timeBudgetMs - (Date.now() - startTime) - 2000;
    if (remainingBudget > 2000) {
      await processCampaignRecipients(campaignToProcess.id, remainingBudget);
    }

    processedCampaigns.push(campaignToProcess.id);
  }

  return { processedCampaigns };
}

/**
 * Resets ONLY temporary failures (never expired 404/410 subscriptions) and requeues campaign.
 */
export async function retryFailedRecipients(
  campaignId: string,
  restaurantId: string
): Promise<{ retriedCount: number }> {
  const supabase = createAdminClient();

  const { data: updated, error } = await supabase
    .from("campaign_recipients")
    .update({ status: "pending", error_message: null, lease_until: null })
    .eq("campaign_id", campaignId)
    .eq("restaurant_id", restaurantId)
    .eq("status", "failed")
    .or("status_code.is.null,status_code.gte.500,status_code.eq.429,status_code.eq.408")
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  const retriedCount = (updated || []).length;
  if (retriedCount > 0) {
    await supabase
      .from("campaigns")
      .update({ status: "queued" })
      .eq("id", campaignId);

    // Trigger immediate batch processing
    await processCampaignRecipients(campaignId, 15000);
  }

  return { retriedCount };
}

/**
 * Sends a single live test push notification to a specific push subscription record.
 */
export async function sendTestPushToSubscriber(
  subscription: PushSubscriptionRecord,
  payload: PushNotificationPayload
): Promise<{ success: boolean; error?: string }> {
  const testPayload: PushNotificationPayload = {
    title: `[TEST] ${payload.title}`,
    body: payload.body,
    icon: "/icons/icon-192.png",
    badge: "/icons/badge-72.png",
    image: payload.image,
    url: payload.url,
  };

  const res = await sendPushToSubscription(subscription, testPayload);
  return { success: res.success, error: res.error };
}

/**
 * Legacy broadcast method maintained for backward compatibility.
 * Delegates to new queue model.
 */
export async function broadcastCampaign(
  campaignId: string,
  restaurantId: string
): Promise<{
  recipientsCount: number;
  deliveredCount: number;
  failedCount: number;
}> {
  const { recipientsCount } = await enqueueCampaign(campaignId, restaurantId);
  if (recipientsCount === 0) {
    return { recipientsCount: 0, deliveredCount: 0, failedCount: 0 };
  }

  const result = await processCampaignRecipients(campaignId, 18000);
  return {
    recipientsCount,
    deliveredCount: result.delivered,
    failedCount: result.failed,
  };
}
