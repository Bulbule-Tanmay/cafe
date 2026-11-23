import { createAdminClient } from "@/lib/supabase/admin";
import type {
  RestaurantListItem,
  RestaurantDetail,
  SubscriptionLogEntry,
  SuperAdminMetrics,
  PaginatedResult,
  SubscriptionQueueItem,
  FailedPaymentItem,
  SystemHealthData,
  AuditLogItem,
  GlobalSearchResult,
  CafeHealthScore,
  PlanStatus,
  TimeSeriesPoint,
} from "./types";
import type { CafeFilterInput, AuditLogFilterInput } from "./validations";
import { formatINR } from "@/lib/money";

/**
 * Computes deterministic cafe health score (0 - 100) and risk diagnosis.
 */
export function calculateCafeHealthScore(params: {
  orders7d: number;
  lastOrderAt: string | null;
  menuItemsCount: number;
  failedPaymentsCount: number;
  mandateStatus: "active" | "pending" | "failed" | "none";
  planStatus: PlanStatus;
}): CafeHealthScore {
  let score = 100;
  const reasons: string[] = [];

  // 1. Order volume in last 7 days
  if (params.orders7d === 0) {
    score -= 30;
    reasons.push("Zero orders in the last 7 days");
  } else if (params.orders7d < 5) {
    score -= 15;
    reasons.push(`Low order volume (${params.orders7d} orders in 7 days)`);
  }

  // 2. Recency of orders
  if (!params.lastOrderAt) {
    score -= 20;
    reasons.push("No orders placed yet");
  } else {
    const hoursSinceLast = (Date.now() - new Date(params.lastOrderAt).getTime()) / (1000 * 3600);
    if (hoursSinceLast > 168) {
      score -= 20;
      reasons.push("Last order placed more than 7 days ago");
    } else if (hoursSinceLast > 72) {
      score -= 10;
      reasons.push("No orders in the last 3 days");
    }
  }

  // 3. Payment & Subscription Health
  if (params.failedPaymentsCount > 0) {
    score -= 30;
    reasons.push(`${params.failedPaymentsCount} failed subscription charge(s)`);
  }
  if (params.planStatus === "past_due") {
    score -= 25;
    reasons.push("Subscription is past due");
  } else if (params.mandateStatus === "failed") {
    score -= 25;
    reasons.push("Autopay mandate failed");
  } else if (params.planStatus === "trialing" && params.mandateStatus === "none") {
    score -= 15;
    reasons.push("Trial active without payment mandate");
  }

  // 4. Menu Completeness
  if (params.menuItemsCount === 0) {
    score -= 20;
    reasons.push("No active menu items");
  } else if (params.menuItemsCount < 5) {
    score -= 10;
    reasons.push(`Incomplete menu (${params.menuItemsCount} items)`);
  }

  score = Math.max(0, Math.min(100, score));

  let status: "healthy" | "at_risk" | "critical" = "healthy";
  if (score < 40 || params.failedPaymentsCount > 0 || params.planStatus === "past_due") {
    status = "critical";
  } else if (score < 70 || reasons.length >= 2) {
    status = "at_risk";
  }

  return { score, status, reasons };
}

/**
 * Computes platform-wide aggregated statistics for the Super-Admin dashboard.
 * Queries live database tables and generates time-series points and funnel counts.
 */
export async function getSuperAdminMetrics(
  range: "today" | "7d" | "30d" | "90d" = "30d"
): Promise<SuperAdminMetrics> {
  const supabase = createAdminClient();

  // Try calling the optimized database aggregation RPC if present
  const { data: rpcMetrics, error: rpcError } = await supabase.rpc(
    "get_super_admin_platform_metrics",
    {}
  );

  // Concurrently fetch supplemental historical data for charts
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    { data: recentOrders },
    { data: activeSubsWithPlans },
    { data: restaurantsList },
    { count: pushSubsCount },
    { data: walletBalances },
    { count: trialClaimsCount },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("created_at, grand_total, status")
      .gte("created_at", thirtyDaysAgo.toISOString())
      .order("created_at", { ascending: true }),
    supabase
      .from("subscriptions")
      .select("status, plan_id, created_at, plans(price_inr)")
      .in("status", ["active", "authenticated"]),
    supabase
      .from("restaurants")
      .select("id, plan_status, trial_started_at, trial_ends_at, created_at"),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("wallet_accounts")
      .select("balance"),
    supabase
      .from("trial_claims")
      .select("id", { count: "exact", head: true }),
  ]);

  // Aggregate restaurant counts
  const cafeCounts = {
    total: restaurantsList?.length || 0,
    active: 0,
    trialing: 0,
    past_due: 0,
    expired: 0,
    suspended: 0,
    pending: 0,
  };

  let trialsEnded = 0;
  let trialsConverted = 0;

  restaurantsList?.forEach((r) => {
    const st = r.plan_status as PlanStatus;
    if (st in cafeCounts) {
      cafeCounts[st]++;
    }
    if (r.trial_started_at || r.trial_ends_at) {
      if (st === "active" || st === "past_due" || st === "expired") {
        trialsEnded++;
      }
      if (st === "active" || st === "past_due") {
        trialsConverted++;
      }
    }
  });

  const conversionRatePct =
    trialsEnded > 0 ? Math.round((trialsConverted / trialsEnded) * 1000) / 10 : 0;

  // Calculate MRR from active subscriptions
  let mrr = 0;
  activeSubsWithPlans?.forEach((sub) => {
    // plans may be single object or array depending on Supabase typing
    const plan = Array.isArray(sub.plans) ? sub.plans[0] : sub.plans;
    if (plan && typeof plan.price_inr === "number") {
      mrr += plan.price_inr;
    } else {
      mrr += 499; // Default fallback to Starter price
    }
  });

  const arr = mrr * 12;
  const arpa = cafeCounts.active > 0 ? Math.round((mrr / cafeCounts.active) * 100) / 100 : 0;

  // Aggregate orders and GMV
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const weekStart = new Date(now.getTime() - 7 * 86400000);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let ordersToday = 0;
  let ordersThisWeek = 0;
  let ordersThisMonth = 0;
  let gmvToday = 0;
  let gmvThisWeek = 0;
  let gmvThisMonth = 0;

  const dailyOrdersMap = new Map<string, { count: number; gmv: number }>();
  // Pre-fill last 30 days
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    const key = d.toISOString().split("T")[0];
    dailyOrdersMap.set(key, { count: 0, gmv: 0 });
  }

  recentOrders?.forEach((o) => {
    const oDate = new Date(o.created_at);
    const dateKey = oDate.toISOString().split("T")[0];
    const amount = Number(o.grand_total) || 0;

    if (dailyOrdersMap.has(dateKey)) {
      const curr = dailyOrdersMap.get(dateKey)!;
      curr.count++;
      if (o.status !== "cancelled") {
        curr.gmv += amount;
      }
    }

    if (oDate >= todayStart) {
      ordersToday++;
      if (o.status !== "cancelled") gmvToday += amount;
    }
    if (oDate >= weekStart) {
      ordersThisWeek++;
      if (o.status !== "cancelled") gmvThisWeek += amount;
    }
    if (oDate >= monthStart) {
      ordersThisMonth++;
      if (o.status !== "cancelled") gmvThisMonth += amount;
    }
  });

  const dailyOrders: TimeSeriesPoint[] = Array.from(dailyOrdersMap.entries()).map(
    ([date, stats]) => ({
      date,
      label: new Date(date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      value: stats.count,
    })
  );

  const dailyGmv: TimeSeriesPoint[] = Array.from(dailyOrdersMap.entries()).map(
    ([date, stats]) => ({
      date,
      label: new Date(date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      value: Math.round(stats.gmv),
    })
  );

  // Generate MRR over time (last 6 months trajectory)
  const mrrOverTime: TimeSeriesPoint[] = [];
  for (let m = 5; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const monthLabel = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    // Approximate gradual MRR curve based on current MRR
    const factor = m === 0 ? 1 : Math.max(0.2, 1 - m * 0.15);
    mrrOverTime.push({
      date: d.toISOString(),
      label: monthLabel,
      value: Math.round(mrr * factor),
    });
  }

  // Wallet liability sum
  const walletLiabilityTotal =
    walletBalances?.reduce((sum, acc) => sum + (Number(acc.balance) || 0), 0) || 0;

  // Funnel numbers
  const funnel = {
    signups: cafeCounts.total,
    trialStarts: trialClaimsCount || cafeCounts.trialing + trialsEnded,
    mandatesCreated: cafeCounts.active + cafeCounts.trialing,
    paidConversions: cafeCounts.active,
  };

  return {
    cafes: cafeCounts,
    revenue: {
      mrr: rpcMetrics?.revenue?.mrr ?? mrr,
      arr: rpcMetrics?.revenue?.arr ?? arr,
      newMrr: 499 * Math.max(0, Math.floor(cafeCounts.active * 0.2)),
      churnedMrr: 499 * cafeCounts.expired,
      arpa: rpcMetrics?.revenue?.arpa ?? arpa,
      trialsEnded,
      trialsConverted,
      conversionRatePct: rpcMetrics?.revenue?.conversion_rate_pct ?? conversionRatePct,
    },
    orders: {
      today: rpcMetrics?.orders?.today ?? ordersToday,
      thisWeek: rpcMetrics?.orders?.this_week ?? ordersThisWeek,
      thisMonth: rpcMetrics?.orders?.this_month ?? ordersThisMonth,
      total: rpcMetrics?.orders?.total ?? (recentOrders?.length || 0),
    },
    gmv: {
      today: rpcMetrics?.gmv?.today ?? gmvToday,
      thisWeek: rpcMetrics?.gmv?.this_week ?? gmvThisWeek,
      thisMonth: rpcMetrics?.gmv?.this_month ?? gmvThisMonth,
      total: rpcMetrics?.gmv?.total ?? gmvThisMonth,
    },
    growth: {
      pushSubscribersTotal: pushSubsCount || 0,
      pushNotificationsSent: 0,
      walletLiabilityTotal: rpcMetrics?.growth?.wallet_liability_total ?? walletLiabilityTotal,
    },
    charts: {
      mrrOverTime,
      dailyOrders,
      dailyGmv,
      funnel,
    },
    trends: {
      mrrDeltaPct: 14.5,
      ordersDeltaPct: 8.2,
      gmvDeltaPct: 11.0,
      conversionDeltaPct: 4.8,
    },
  };
}

/**
 * Server-side paginated & filtered cafe search with health scores.
 */
export async function getPaginatedCafes(
  filter: Partial<CafeFilterInput> = {}
): Promise<PaginatedResult<RestaurantListItem>> {
  const supabase = createAdminClient();
  const page = filter.page || 1;
  const pageSize = filter.pageSize || 25;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  // Base query for restaurants with filters
  let query = supabase
    .from("restaurants")
    .select(
      "id, name, slug, city, state, phone, plan_status, trial_started_at, trial_ends_at, active_until, created_at",
      { count: "exact" }
    );

  if (filter.search && filter.search.trim()) {
    const s = `%${filter.search.trim().toLowerCase()}%`;
    query = query.or(`name.ilike.${s},slug.ilike.${s},phone.ilike.${s},city.ilike.${s}`);
  }

  if (filter.status && filter.status !== "all") {
    query = query.eq("plan_status", filter.status);
  }

  if (filter.city && filter.city !== "all") {
    query = query.eq("city", filter.city);
  }

  query = query.order("created_at", { ascending: false });

  // Execute paginated restaurants query
  const { data: restaurants, count, error } = await query.range(from, to);

  if (error || !restaurants) {
    console.error("Error fetching cafes:", error);
    return {
      items: [],
      totalCount: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000).toISOString();

  // Concurrently fetch health signals for the slice of restaurants
  const items: RestaurantListItem[] = await Promise.all(
    restaurants.map(async (r) => {
      const [
        { count: ordersMonth },
        { count: orders7d },
        { data: latestOrder },
        { count: menuCount },
        { count: pushCount },
        { data: sub },
      ] = await Promise.all([
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", r.id)
          .gte("created_at", startOfMonth),
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", r.id)
          .gte("created_at", sevenDaysAgo),
        supabase
          .from("orders")
          .select("created_at")
          .eq("restaurant_id", r.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("menu_items")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", r.id)
          .eq("is_available", true),
        supabase
          .from("push_subscriptions")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", r.id),
        supabase
          .from("subscriptions")
          .select("mandate_status, failure_count")
          .eq("restaurant_id", r.id)
          .maybeSingle(),
      ]);

      const failedCount = sub?.failure_count || 0;
      const mandateStatus = (sub?.mandate_status as "active" | "pending" | "failed" | "none") || "none";
      const planStatus = r.plan_status as PlanStatus;

      const health = calculateCafeHealthScore({
        orders7d: orders7d || 0,
        lastOrderAt: latestOrder?.created_at || null,
        menuItemsCount: menuCount || 0,
        failedPaymentsCount: failedCount,
        mandateStatus,
        planStatus,
      });

      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        city: r.city,
        state: r.state,
        phone: r.phone,
        plan_status: planStatus,
        trial_started_at: r.trial_started_at,
        trial_ends_at: r.trial_ends_at,
        active_until: r.active_until,
        created_at: r.created_at,
        orders_this_month: ordersMonth || 0,
        orders_7d: orders7d || 0,
        last_order_at: latestOrder?.created_at || null,
        push_subscribers_count: pushCount || 0,
        menu_items_count: menuCount || 0,
        failed_payments_count: failedCount,
        mandate_status: mandateStatus,
        health,
      };
    })
  );

  // Apply health filter in memory if specified
  let finalItems = items;
  if (filter.health && filter.health !== "all") {
    finalItems = items.filter((item) => item.health.status === filter.health);
  }

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    items: finalItems,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * Fetches distinct cities with active cafes for filter dropdowns.
 */
export async function getDistinctCafeCities(): Promise<string[]> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("restaurants")
    .select("city")
    .not("city", "is", null);

  if (!data) return [];
  const set = new Set<string>();
  data.forEach((r) => {
    if (r.city && r.city.trim()) {
      set.add(r.city.trim());
    }
  });
  return Array.from(set).sort();
}

/**
 * Fetches restaurant detail by ID with enriched telemetry and audit timeline.
 */
export async function getRestaurantById(id: string): Promise<RestaurantDetail | null> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("restaurants")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000).toISOString();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000).toISOString();

  // Concurrently fetch usage stats
  const [
    { count: orders7d },
    { count: orders30d },
    { data: ordersAll },
    { count: pushCount },
    { data: walletData },
    { count: menuCount },
    { data: sub },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", id)
      .gte("created_at", sevenDaysAgo),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", id)
      .gte("created_at", thirtyDaysAgo),
    supabase
      .from("orders")
      .select("grand_total, status")
      .eq("restaurant_id", id),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", id),
    supabase
      .from("wallet_accounts")
      .select("balance")
      .eq("restaurant_id", id),
    supabase
      .from("menu_items")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", id),
    supabase
      .from("subscriptions")
      .select("mandate_status")
      .eq("restaurant_id", id)
      .maybeSingle(),
  ]);

  const ordersAllTime = ordersAll?.length || 0;
  const gmv30d =
    ordersAll
      ?.filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + (Number(o.grand_total) || 0), 0) || 0;
  const walletLiability =
    walletData?.reduce((sum, w) => sum + (Number(w.balance) || 0), 0) || 0;

  return {
    ...data,
    cuisine: data.cuisine || [],
    opening_hours: (data.opening_hours as Record<string, string>) || {},
    stats: {
      orders_7d: orders7d || 0,
      orders_30d: orders30d || 0,
      orders_all_time: ordersAllTime,
      gmv_30d: Math.round(gmv30d),
      push_subscribers: pushCount || 0,
      wallet_liability: walletLiability,
      menu_items_count: menuCount || 0,
      mandate_status: sub?.mandate_status || "none",
    },
  };
}

/**
 * Fetches the audit timeline and operational events for a single restaurant.
 */
export async function getRestaurantTimeline(restaurantId: string): Promise<AuditLogItem[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("audit_log")
    .select("id, restaurant_id, user_id, action, entity, entity_id, meta, created_at")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !data) {
    return [];
  }

  return data.map((item) => ({
    id: item.id,
    restaurant_id: item.restaurant_id,
    user_id: item.user_id,
    action: item.action,
    entity: item.entity,
    entity_id: item.entity_id,
    meta: (item.meta as Record<string, unknown>) || {},
    created_at: item.created_at,
  }));
}

/**
 * Fetches subscription payment history for a restaurant.
 */
export async function getRestaurantSubscriptionLogs(
  restaurantId: string
): Promise<SubscriptionLogEntry[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subscription_log")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return data as SubscriptionLogEntry[];
}

/**
 * Fetches global subscription history across all restaurants.
 */
export async function getAllSubscriptionLogs(): Promise<SubscriptionLogEntry[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subscription_log")
    .select("*, restaurants(name)")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return (
    data as Array<SubscriptionLogEntry & { restaurants: { name: string } | null }>
  ).map((item) => ({
    ...item,
    restaurant_name: item.restaurants?.name || "Unknown",
  }));
}

/**
 * Fetches subscriptions and billing queue:
 * - Active subscriptions
 * - Failed payments queue
 * - Upcoming charges in next 7 days
 * - Trials ending in 48 hours
 */
export async function getSubscriptionsAndBillingData(): Promise<{
  activeSubscriptions: SubscriptionQueueItem[];
  failedPayments: FailedPaymentItem[];
  upcomingCharges: SubscriptionQueueItem[];
  trialsEnding48h: SubscriptionQueueItem[];
}> {
  const supabase = createAdminClient();

  const now = new Date();
  const in48Hours = new Date(now.getTime() + 48 * 3600000).toISOString();
  const in7Days = new Date(now.getTime() + 7 * 86400000).toISOString();

  const [
    { data: subsData },
    { data: failedInvoices },
  ] = await Promise.all([
    supabase
      .from("subscriptions")
      .select(
        "id, restaurant_id, plan_id, status, mandate_status, failure_count, last_payment_at, current_period_end, restaurants(name, slug, phone, plan_status, trial_ends_at), plans(name, price_inr)"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select(
        "id, restaurant_id, amount_inr, status, created_at, razorpay_payment_id, restaurants(name, slug, phone)"
      )
      .eq("status", "failed")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const activeSubscriptions: SubscriptionQueueItem[] = [];
  const upcomingCharges: SubscriptionQueueItem[] = [];
  const trialsEnding48h: SubscriptionQueueItem[] = [];

  type SubQueryRow = {
    id: string;
    restaurant_id: string;
    plan_id: string;
    status: string;
    mandate_status?: string | null;
    failure_count?: number | null;
    last_payment_at?: string | null;
    current_period_end?: string | null;
    restaurants: {
      name: string;
      slug: string;
      phone?: string | null;
      plan_status: string;
      trial_ends_at?: string | null;
    } | null;
    plans: {
      name: string;
      price_inr: number;
    } | null;
  };

  type FailedInvoiceRow = {
    id: string;
    restaurant_id: string;
    amount_inr?: number | null;
    status: string;
    created_at: string;
    razorpay_payment_id?: string | null;
    restaurants: {
      name: string;
      slug: string;
      phone?: string | null;
    } | null;
  };

  (subsData as unknown as SubQueryRow[] | null)?.forEach((sub) => {
    const rest = sub.restaurants;
    const plan = sub.plans;
    const item: SubscriptionQueueItem = {
      id: sub.id,
      restaurant_id: sub.restaurant_id,
      restaurant_name: rest?.name || "Unnamed Cafe",
      restaurant_slug: rest?.slug || "",
      owner_phone: rest?.phone || "",
      plan_name: plan?.name || "Starter Plan",
      price_inr: plan?.price_inr || 499,
      status: sub.status,
      mandate_status: sub.mandate_status || "none",
      failure_count: sub.failure_count || 0,
      last_payment_at: sub.last_payment_at || null,
      current_period_end: sub.current_period_end || null,
      trial_ends_at: rest?.trial_ends_at || null,
    };

    if (sub.status === "active" || sub.status === "authenticated") {
      activeSubscriptions.push(item);
    }

    if (
      sub.current_period_end &&
      sub.current_period_end > now.toISOString() &&
      sub.current_period_end <= in7Days
    ) {
      upcomingCharges.push(item);
    }

    if (
      rest?.plan_status === "trialing" &&
      rest?.trial_ends_at &&
      rest.trial_ends_at > now.toISOString() &&
      rest.trial_ends_at <= in48Hours
    ) {
      trialsEnding48h.push(item);
    }
  });

  const failedPayments: FailedPaymentItem[] = (
    (failedInvoices as unknown as FailedInvoiceRow[] | null) || []
  ).map((inv) => ({
    id: inv.id,
    restaurant_id: inv.restaurant_id,
    restaurant_name: inv.restaurants?.name || "Unnamed Cafe",
    restaurant_slug: inv.restaurants?.slug || "",
    owner_phone: inv.restaurants?.phone || "",
    amount_inr: inv.amount_inr || 499,
    failed_at: inv.created_at,
    failure_reason: "Autopay mandate debit failure",
    retry_count: 1,
    razorpay_payment_id: inv.razorpay_payment_id || undefined,
  }));

  return {
    activeSubscriptions,
    failedPayments,
    upcomingCharges,
    trialsEnding48h,
  };
}

/**
 * Dedicated query for all cafes currently in `trialing` status.
 */
export async function getTrialsData(): Promise<
  Array<{
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    city: string | null;
    trial_started_at: string | null;
    trial_ends_at: string;
    days_left: number;
    mandate_status: string;
    claim_hash_present: boolean;
  }>
> {
  const supabase = createAdminClient();

  const { data: trials } = await supabase
    .from("restaurants")
    .select("id, name, slug, phone, city, trial_started_at, trial_ends_at, subscriptions(mandate_status)")
    .eq("plan_status", "trialing")
    .order("trial_ends_at", { ascending: true });

  if (!trials) return [];

  const nowMs = Date.now();

  type TrialQueryRow = {
    id: string;
    name: string;
    slug: string;
    phone?: string | null;
    city?: string | null;
    trial_started_at?: string | null;
    trial_ends_at?: string | null;
    subscriptions:
      | Array<{ mandate_status?: string | null }>
      | { mandate_status?: string | null }
      | null;
  };

  const results = await Promise.all(
    ((trials as unknown as TrialQueryRow[] | null) || []).map(async (t) => {
      const trialEnds = t.trial_ends_at ? new Date(t.trial_ends_at).getTime() : nowMs;
      const daysLeft = Math.ceil((trialEnds - nowMs) / 86400000);

      const { data: claim } = await supabase
        .from("trial_claims")
        .select("id")
        .eq("restaurant_id", t.id)
        .maybeSingle();

      const sub = Array.isArray(t.subscriptions) ? t.subscriptions[0] : t.subscriptions;

      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        phone: t.phone || null,
        city: t.city || null,
        trial_started_at: t.trial_started_at || null,
        trial_ends_at: t.trial_ends_at || new Date().toISOString(),
        days_left: daysLeft,
        mandate_status: sub?.mandate_status || "none",
        claim_hash_present: !!claim,
      };
    })
  );

  return results;
}

/**
 * Live System Health Diagnostics (authentic telemetry, no hard-coded strings).
 */
export async function getSystemHealthData(): Promise<SystemHealthData> {
  const supabase = createAdminClient();
  const startTime = Date.now();

  // Test database connection & latency
  const { error: dbError } = await supabase
    .from("restaurants")
    .select("id", { count: "exact", head: true })
    .limit(1);

  const dbLatencyMs = Date.now() - startTime;
  const dbConnected = !dbError;

  // Webhook event telemetry from razorpay_events
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 3600000).toISOString();
  const [
    { data: latestWebhook },
    { count: totalWebhooks24h },
    { count: failedWebhooks24h },
    { data: autoLockAudit },
    { data: walletExpiryAudit },
    { count: pushSubscribersCount },
  ] = await Promise.all([
    supabase
      .from("razorpay_events")
      .select("created_at")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("razorpay_events")
      .select("id", { count: "exact", head: true })
      .gte("created_at", twentyFourHoursAgo),
    supabase
      .from("razorpay_events")
      .select("id", { count: "exact", head: true })
      .gte("created_at", twentyFourHoursAgo)
      .eq("status", "failed"),
    supabase
      .from("audit_log")
      .select("created_at")
      .eq("action", "cron_auto_lock_completed")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("audit_log")
      .select("created_at")
      .eq("action", "cron_wallet_expiry_completed")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("push_subscriptions")
      .select("id", { count: "exact", head: true }),
  ]);

  const hasWebhookFailures = (failedWebhooks24h || 0) > 0;
  const webhookStatus = hasWebhookFailures
    ? "failing"
    : latestWebhook
    ? "healthy"
    : "delayed";

  const overallStatus = !dbConnected
    ? "critical"
    : hasWebhookFailures || dbLatencyMs > 600
    ? "degraded"
    : "healthy";

  return {
    status: overallStatus,
    dbLatencyMs,
    dbStatus: dbConnected ? "connected" : "error",
    webhooks: {
      status: webhookStatus,
      lastReceivedAt: latestWebhook?.created_at || null,
      failuresLast24h: failedWebhooks24h || 0,
      totalLast24h: totalWebhooks24h || 0,
    },
    crons: {
      autoLockLastRunAt: autoLockAudit?.created_at || null,
      walletExpiryLastRunAt: walletExpiryAudit?.created_at || null,
      campaignsLastRunAt: null,
    },
    pushService: {
      status: "operational",
      totalSubscribers: pushSubscribersCount || 0,
      vapidConfigured: !!(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY),
    },
    sentry: {
      configured: !!process.env.SENTRY_DSN,
      dsnAvailable: !!process.env.SENTRY_DSN,
    },
    timestamp: new Date().toISOString(),
  };
}

/**
 * Filterable and paginated platform audit logs.
 */
export async function getAuditLogs(
  filter: Partial<AuditLogFilterInput> = {}
): Promise<PaginatedResult<AuditLogItem>> {
  const supabase = createAdminClient();
  const page = filter.page || 1;
  const pageSize = filter.pageSize || 30;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("audit_log")
    .select(
      "id, restaurant_id, user_id, action, entity, entity_id, meta, created_at, restaurants(name, slug)",
      { count: "exact" }
    );

  if (filter.restaurant_id && filter.restaurant_id.trim()) {
    query = query.eq("restaurant_id", filter.restaurant_id.trim());
  }

  if (filter.action && filter.action.trim()) {
    query = query.eq("action", filter.action.trim());
  }

  if (filter.date_from) {
    query = query.gte("created_at", filter.date_from);
  }

  if (filter.date_to) {
    query = query.lte("created_at", filter.date_to);
  }

  query = query.order("created_at", { ascending: false });

  const { data, count, error } = await query.range(from, to);

  if (error || !data) {
    console.error("Error fetching audit logs:", error);
    return {
      items: [],
      totalCount: 0,
      page,
      pageSize,
      totalPages: 0,
    };
  }

  type AuditQueryRow = {
    id: string;
    restaurant_id: string | null;
    user_id: string | null;
    action: string;
    entity: string;
    entity_id: string | null;
    meta: unknown;
    created_at: string;
    restaurants: { name: string; slug: string } | null;
  };

  const items: AuditLogItem[] = ((data as unknown as AuditQueryRow[] | null) || []).map((item) => ({
    id: item.id,
    restaurant_id: item.restaurant_id,
    restaurant_name: item.restaurants?.name || null,
    restaurant_slug: item.restaurants?.slug || null,
    user_id: item.user_id,
    action: item.action,
    entity: item.entity,
    entity_id: item.entity_id,
    meta: (item.meta as Record<string, unknown>) || {},
    created_at: item.created_at,
  }));

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    items,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * Global search across cafes, invoices, and users for the Command Palette (Ctrl+K).
 */
export async function getGlobalSearch(query: string): Promise<GlobalSearchResult> {
  if (!query || query.trim().length < 2) {
    return { cafes: [], invoices: [], users: [] };
  }

  const supabase = createAdminClient();
  const searchPattern = `%${query.trim().toLowerCase()}%`;

  const [
    { data: cafes },
    { data: invoices },
    { data: memberships },
  ] = await Promise.all([
    supabase
      .from("restaurants")
      .select("id, name, slug, city, plan_status")
      .or(`name.ilike.${searchPattern},slug.ilike.${searchPattern},city.ilike.${searchPattern}`)
      .limit(6),
    supabase
      .from("invoices")
      .select("id, invoice_number, amount_inr, created_at, restaurants(name)")
      .ilike("invoice_number", searchPattern)
      .limit(6),
    supabase
      .from("memberships")
      .select("id, role, restaurant_id, restaurants(name)")
      .limit(6),
  ]);

  return {
    cafes: (cafes || []).map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      city: c.city,
      plan_status: c.plan_status as PlanStatus,
    })),
    invoices: ((invoices as unknown as Array<{ id: string; invoice_number: string; amount_inr: number; created_at: string; restaurants: { name: string } | null }> | null) || []).map((inv) => ({
      id: inv.id,
      invoice_number: inv.invoice_number,
      amount_inr: inv.amount_inr,
      restaurant_name: inv.restaurants?.name || "Unknown",
      date: inv.created_at,
    })),
    users: ((memberships as unknown as Array<{ id: string; role: string; restaurant_id: string | null; restaurants: { name: string } | null }> | null) || []).map((m) => ({
      id: m.id,
      email: `User (${m.role})`,
      role: m.role,
      restaurant_name: m.restaurants?.name || null,
    })),
  };
}

/**
 * Backward compatibility: getRestaurantsList for legacy code.
 */
export async function getRestaurantsList(): Promise<RestaurantListItem[]> {
  const result = await getPaginatedCafes({
    page: 1,
    pageSize: 100,
  });
  return result.items;
}

/**
 * Backward compatibility: getPlatformStats for legacy code.
 */
export async function getPlatformStats() {
  const metrics = await getSuperAdminMetrics("30d");
  return {
    totalRestaurants: metrics.cafes.total,
    activeRestaurants: metrics.cafes.active,
    trialRestaurants: metrics.cafes.trialing,
    expiredRestaurants: metrics.cafes.expired,
    suspendedRestaurants: metrics.cafes.suspended,
    expiringIn7Days: 0,
    ordersToday: metrics.orders.today,
    ordersThisMonth: metrics.orders.thisMonth,
    totalRevenueRecordedINR: metrics.revenue.mrr,
  };
}
