import * as webpush from "web-push";
import { createAdminClient } from "@/lib/supabase/admin";

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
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
}

let vapidConfigured = false;

function ensureVapidConfigured(): boolean {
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
 * Sends a web push notification to a single subscriber.
 * Deactivates dead/unregistered endpoints (HTTP 404 or 410 Gone) or mismatched credentials (HTTP 401 or 403).
 */
export async function sendPushToSubscription(
  subscription: PushSubscriptionRecord,
  payload: PushNotificationPayload
): Promise<{ success: boolean; statusCode?: number; error?: string }> {
  if (!ensureVapidConfigured()) {
    return {
      success: false,
      error: "Web Push is not configured: VAPID keys are missing from environment variables.",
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
    const res = await webpush.sendNotification(pushSubscription, stringPayload);

    // Update last_success_at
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

    // HTTP 404 Not Found or 410 Gone indicates expired / unsubscribed push endpoint
    if (statusCode === 404 || statusCode === 410) {
      await supabase
        .from("push_subscriptions")
        .update({ is_active: false })
        .eq("id", subscription.id);
      errorMsg = "Subscriber endpoint is expired or unsubscribed. Deactivated.";
    } else if (statusCode === 401 || statusCode === 403) {
      // VAPID authentication error or key mismatch with subscription
      await supabase
        .from("push_subscriptions")
        .update({ is_active: false })
        .eq("id", subscription.id);
      errorMsg =
        pushErr.body?.trim() ||
        "Push credentials mismatch (device was registered with an outdated key). Deactivated.";
    } else if (pushErr?.body) {
      errorMsg = `${pushErr.message}: ${pushErr.body.trim()}`;
    }

    return { success: false, statusCode, error: errorMsg };
  }
}

/**
 * Broadcasts a marketing campaign to a restaurant's push subscribers.
 */
export async function broadcastCampaign(
  campaignId: string,
  restaurantId: string
): Promise<{
  recipientsCount: number;
  deliveredCount: number;
  failedCount: number;
}> {
  const supabase = createAdminClient();

  // 1. Fetch Campaign
  const { data: campaign, error: campError } = await supabase
    .from("campaigns")
    .select("*")
    .eq("id", campaignId)
    .eq("restaurant_id", restaurantId)
    .single();

  if (campError || !campaign) {
    throw new Error("Campaign not found.");
  }

  // Set status to sending
  await supabase
    .from("campaigns")
    .update({ status: "sending" })
    .eq("id", campaignId);

  // 2. Fetch active subscriptions for restaurant
  let query = supabase
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth, restaurant_id, customer_id")
    .eq("restaurant_id", restaurantId)
    .eq("is_active", true);

  // Filter audience if needed (e.g. recent_30 or recent_60)
  if (campaign.audience === "recent_30" || campaign.audience === "recent_60") {
    const days = campaign.audience === "recent_30" ? 30 : 60;
    const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    
    // Find active customers who visited sinceDate
    const { data: recentCusts } = await supabase
      .from("customers")
      .select("id")
      .eq("restaurant_id", restaurantId)
      .gte("last_visit", sinceDate);

    const custIds = (recentCusts || []).map((c) => c.id);
    if (custIds.length > 0) {
      query = query.in("customer_id", custIds);
    }
  }

  const { data: subs, error: subError } = await query;
  if (subError || !subs || subs.length === 0) {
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

    return { recipientsCount: 0, deliveredCount: 0, failedCount: 0 };
  }

  const payload: PushNotificationPayload = {
    title: campaign.title,
    body: campaign.message,
    image: campaign.image_url || undefined,
    url: campaign.deep_link
      ? `/api/track/push-click?campaignId=${campaignId}&redirect=${encodeURIComponent(campaign.deep_link)}`
      : undefined,
    campaignId,
  };

  let deliveredCount = 0;
  let failedCount = 0;

  // Process in concurrency batches of 10
  const BATCH_SIZE = 10;
  for (let i = 0; i < subs.length; i += BATCH_SIZE) {
    const batch = subs.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map((sub) => sendPushToSubscription(sub, payload))
    );

    for (const r of results) {
      if (r.status === "fulfilled" && r.value.success) {
        deliveredCount++;
      } else {
        failedCount++;
      }
    }
  }

  // Update campaign completion stats
  await supabase
    .from("campaigns")
    .update({
      status: "sent",
      sent_at: new Date().toISOString(),
      recipients_count: subs.length,
      delivered_count: deliveredCount,
      failed_count: failedCount,
    })
    .eq("id", campaignId);

  return {
    recipientsCount: subs.length,
    deliveredCount,
    failedCount,
  };
}
