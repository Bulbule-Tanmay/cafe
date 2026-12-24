import { createAdminClient } from "@/lib/supabase/admin";
import { unstable_cache } from "next/cache";

export interface MarketingAnalytics {
  activeSubscribers: number;
  offerSubscribers: number;
  totalCampaigns: number;
  totalDelivered: number;
  deliveryRatePercent: number;
  totalClicks: number;
  totalOrdersAttributed: number;
  totalRevenueAttributed: number;
  totalCouponsRedeemed: number;
  discountedRevenue: number;
  optInFunnel: {
    cardShown: number;
    buttonTapped: number;
    granted: number;
    denied: number;
    saved: number;
    optInRatePercent: number;
  };
}

export interface MarketingCampaignItem {
  id: string;
  title: string;
  message: string;
  image_url?: string | null;
  deep_link?: string | null;
  status: string;
  audience: string;
  scheduled_at: string | null;
  sent_at: string | null;
  recipients_count: number;
  delivered_count: number;
  failed_count: number;
  clicks_count: number;
  orders_count: number;
  revenue_attributed: number;
  created_at: string;
}

export interface MarketingData {
  campaigns: MarketingCampaignItem[];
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

async function fetchMarketingData(restaurantId: string): Promise<MarketingData> {
  const supabase = createAdminClient();

  // Run queries concurrently
  const [
    { data: campaigns },
    { data: coupons },
    { count: subscriberCount },
    { count: offerSubscriberCount },
    { data: redemptions },
    { data: attributedOrders },
    { data: optInEvents },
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
      .eq("is_active", true)
      .eq("is_staff_test", false),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true)
      .eq("is_staff_test", false)
      .eq("marketing_consent", true),
    supabase
      .from("coupon_redemptions")
      .select("id, coupon_id, discount_amount, order_id")
      .eq("restaurant_id", restaurantId),
    supabase
      .from("orders")
      .select("id, campaign_id, grand_total, status, payment_status")
      .eq("restaurant_id", restaurantId)
      .not("campaign_id", "is", null),
    supabase
      .from("push_opt_in_events")
      .select("event_type")
      .eq("restaurant_id", restaurantId),
  ]);

  const optInFunnel = {
    cardShown: 0,
    buttonTapped: 0,
    granted: 0,
    denied: 0,
    saved: 0,
    optInRatePercent: 0,
  };
  for (const ev of optInEvents || []) {
    if (ev.event_type === "card_shown") optInFunnel.cardShown += 1;
    else if (ev.event_type === "button_tapped") optInFunnel.buttonTapped += 1;
    else if (ev.event_type === "granted") optInFunnel.granted += 1;
    else if (ev.event_type === "denied") optInFunnel.denied += 1;
    else if (ev.event_type === "saved") optInFunnel.saved += 1;
  }
  optInFunnel.optInRatePercent =
    optInFunnel.cardShown > 0
      ? Math.round((optInFunnel.saved / optInFunnel.cardShown) * 100)
      : 0;

  // Aggregate orders & revenue per campaign
  const campaignAttributionMap = new Map<string, { ordersCount: number; revenue: number }>();
  let totalOrdersAttributed = 0;
  let totalRevenueAttributed = 0;

  for (const order of attributedOrders || []) {
    if (!order.campaign_id || order.status === "cancelled") continue;
    const current = campaignAttributionMap.get(order.campaign_id) || { ordersCount: 0, revenue: 0 };
    const amount = Number(order.grand_total || 0);
    current.ordersCount += 1;
    current.revenue += amount;
    campaignAttributionMap.set(order.campaign_id, current);

    totalOrdersAttributed += 1;
    totalRevenueAttributed += amount;
  }

  // Compute campaign statistics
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

  const mappedCampaigns: MarketingCampaignItem[] = (campaigns || []).map((c) => {
    const attr = campaignAttributionMap.get(c.id) || { ordersCount: 0, revenue: 0 };
    return {
      id: c.id,
      title: c.title,
      message: c.message,
      image_url: c.image_url,
      deep_link: c.deep_link,
      status: c.status,
      audience: c.audience,
      scheduled_at: c.scheduled_at,
      sent_at: c.sent_at,
      recipients_count: c.recipients_count || 0,
      delivered_count: c.delivered_count || 0,
      failed_count: c.failed_count || 0,
      clicks_count: c.clicks_count || 0,
      orders_count: attr.ordersCount,
      revenue_attributed: attr.revenue,
      created_at: c.created_at,
    };
  });

  return {
    campaigns: mappedCampaigns,
    coupons: mappedCoupons,
    analytics: {
      activeSubscribers: subscriberCount || 0,
      offerSubscribers: offerSubscriberCount || 0,
      totalCampaigns: sentCampaigns.length,
      totalDelivered,
      deliveryRatePercent,
      totalClicks,
      totalOrdersAttributed,
      totalRevenueAttributed,
      totalCouponsRedeemed: redemptions?.length || 0,
      discountedRevenue: totalDiscountGiven,
      optInFunnel,
    },
  };
}

export async function getMarketingData(restaurantId: string): Promise<MarketingData> {
  try {
    return await unstable_cache(
      () => fetchMarketingData(restaurantId),
      [`marketing-data-${restaurantId}`],
      {
        tags: [`marketing-${restaurantId}`],
        revalidate: 60,
      }
    )();
  } catch {
    return await fetchMarketingData(restaurantId);
  }
}

async function fetchActiveRestaurantOffers(restaurantId: string) {
  const supabase = createAdminClient();
  const nowIso = new Date().toISOString();

  const { data: offers } = await supabase
    .from("coupons")
    .select("id, code, title, description, type, value, min_order_amount, max_discount_cap, auto_apply")
    .eq("restaurant_id", restaurantId)
    .eq("is_active", true)
    .lte("valid_from", nowIso);

  return (offers || []).filter((o) => {
    return Boolean(o);
  });
}

export async function getActiveRestaurantOffers(restaurantId: string) {
  try {
    return await unstable_cache(
      () => fetchActiveRestaurantOffers(restaurantId),
      [`active-offers-${restaurantId}`],
      {
        tags: [`coupons-${restaurantId}`, `marketing-${restaurantId}`],
        revalidate: 60,
      }
    )();
  } catch {
    return await fetchActiveRestaurantOffers(restaurantId);
  }
}
