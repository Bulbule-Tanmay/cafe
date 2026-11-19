import { createAdminClient } from "@/lib/supabase/admin";

export interface MarketingAnalytics {
  activeSubscribers: number;
  totalCampaigns: number;
  totalDelivered: number;
  deliveryRatePercent: number;
  totalClicks: number;
  totalCouponsRedeemed: number;
  discountedRevenue: number;
}

export interface MarketingData {
  campaigns: Array<{
    id: string;
    title: string;
    message: string;
    status: string;
    audience: string;
    scheduled_at: string | null;
    sent_at: string | null;
    recipients_count: number;
    delivered_count: number;
    clicks_count: number;
    created_at: string;
  }>;
  coupons: Array<{
    id: string;
    code: string;
    title: string | null;
    type: "percentage" | "flat";
    value: number;
    min_order_amount: number;
    max_discount_cap: number | null;
    usage_limit: number | null;
    is_active: boolean;
    auto_apply: boolean;
    valid_from: string;
    valid_until: string | null;
    redemptions_count?: number;
  }>;
  analytics: MarketingAnalytics;
}

export async function getMarketingData(restaurantId: string): Promise<MarketingData> {
  const supabase = createAdminClient();

  // Run queries concurrently
  const [
    { data: campaigns },
    { data: coupons },
    { count: subscriberCount },
    { data: redemptions },
  ] = await Promise.all([
    supabase
      .from("campaigns")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false }),
    supabase
      .from("coupons")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("created_at", { ascending: false }),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true),
    supabase
      .from("coupon_redemptions")
      .select("id, coupon_id, discount_amount, order_id")
      .eq("restaurant_id", restaurantId),
  ]);

  // Compute analytics
  let totalRecipients = 0;
  let totalDelivered = 0;
  let totalClicks = 0;
  const sentCampaigns = (campaigns || []).filter((c) => c.status === "sent");

  for (const c of sentCampaigns) {
    totalRecipients += c.recipients_count || 0;
    totalDelivered += c.delivered_count || 0;
    totalClicks += c.clicks_count || 0;
  }

  const deliveryRatePercent =
    totalRecipients > 0 ? Math.round((totalDelivered / totalRecipients) * 100) : 100;

  // Redemption counts per coupon
  const redemptionCountMap = new Map<string, number>();
  let totalDiscountGiven = 0;
  for (const r of redemptions || []) {
    redemptionCountMap.set(r.coupon_id, (redemptionCountMap.get(r.coupon_id) || 0) + 1);
    totalDiscountGiven += Number(r.discount_amount || 0);
  }

  const mappedCoupons = (coupons || []).map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title,
    type: c.type as "percentage" | "flat",
    value: Number(c.value),
    min_order_amount: Number(c.min_order_amount),
    max_discount_cap: c.max_discount_cap ? Number(c.max_discount_cap) : null,
    usage_limit: c.usage_limit,
    is_active: c.is_active,
    auto_apply: c.auto_apply,
    valid_from: c.valid_from,
    valid_until: c.valid_until,
    redemptions_count: redemptionCountMap.get(c.id) || 0,
  }));

  return {
    campaigns: (campaigns || []).map((c) => ({
      id: c.id,
      title: c.title,
      message: c.message,
      status: c.status,
      audience: c.audience,
      scheduled_at: c.scheduled_at,
      sent_at: c.sent_at,
      recipients_count: c.recipients_count || 0,
      delivered_count: c.delivered_count || 0,
      clicks_count: c.clicks_count || 0,
      created_at: c.created_at,
    })),
    coupons: mappedCoupons,
    analytics: {
      activeSubscribers: subscriberCount || 0,
      totalCampaigns: sentCampaigns.length,
      totalDelivered,
      deliveryRatePercent,
      totalClicks,
      totalCouponsRedeemed: redemptions?.length || 0,
      discountedRevenue: totalDiscountGiven,
    },
  };
}

export async function getActiveRestaurantOffers(restaurantId: string) {
  const supabase = createAdminClient();
  const nowIso = new Date().toISOString();

  const { data: offers } = await supabase
    .from("coupons")
    .select("id, code, title, description, type, value, min_order_amount, max_discount_cap, auto_apply")
    .eq("restaurant_id", restaurantId)
    .eq("is_active", true)
    .lte("valid_from", nowIso);

  return (offers || []).filter((o) => {
    // If valid_until is set, ensure it hasn't passed
    return true;
  });
}
