import { createAdminClient } from "@/lib/supabase/admin";
import { RestaurantListItem, RestaurantDetail, SubscriptionLogEntry, PlatformStats } from "./types";

/**
 * Fetches all restaurants with calculated operational metrics for the admin table.
 */
export async function getRestaurantsList(): Promise<RestaurantListItem[]> {
  const supabase = createAdminClient();

  const { data: restaurants, error } = await supabase
    .from("restaurants")
    .select("id, name, slug, city, state, phone, plan_status, trial_ends_at, active_until, created_at")
    .order("created_at", { ascending: false });

  if (error || !restaurants) {
    console.error("Error fetching restaurants list:", error);
    return [];
  }

  // Calculate start of current month for orders_this_month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  // Concurrently fetch metrics for all restaurants
  const results: RestaurantListItem[] = await Promise.all(
    restaurants.map(async (r) => {
      const [{ count: ordersCount }, { data: latestOrder }] = await Promise.all([
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("restaurant_id", r.id)
          .gte("created_at", startOfMonth),
        supabase
          .from("orders")
          .select("created_at")
          .eq("restaurant_id", r.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        city: r.city,
        state: r.state,
        phone: r.phone,
        plan_status: r.plan_status as RestaurantListItem["plan_status"],
        trial_ends_at: r.trial_ends_at,
        active_until: r.active_until,
        created_at: r.created_at,
        orders_this_month: ordersCount ?? 0,
        last_order_at: latestOrder?.created_at ?? null,
      };
    })
  );

  return results;
}

/**
 * Fetches single restaurant detail by ID.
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

  return {
    ...data,
    cuisine: data.cuisine || [],
    opening_hours: (data.opening_hours as Record<string, string>) || {},
  };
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
 * Computes platform-wide aggregated statistics for the owner dashboard.
 */
export async function getPlatformStats(): Promise<PlatformStats> {
  const supabase = createAdminClient();

  const { data: restaurants } = await supabase
    .from("restaurants")
    .select("id, plan_status, trial_ends_at, active_until");

  const total = restaurants?.length || 0;
  let active = 0;
  let trial = 0;
  let expired = 0;
  let suspended = 0;
  let expiringIn7Days = 0;

  const now = new Date();
  const in7Days = new Date(now.getTime() + 7 * 86400000);

  if (restaurants) {
    for (const r of restaurants) {
      if (r.plan_status === "active") active++;
      else if (r.plan_status === "trial") trial++;
      else if (r.plan_status === "expired") expired++;
      else if (r.plan_status === "suspended") suspended++;

      const expiryDate = r.active_until ? new Date(r.active_until) : new Date(r.trial_ends_at);
      if (expiryDate > now && expiryDate <= in7Days && (r.plan_status === "active" || r.plan_status === "trial")) {
        expiringIn7Days++;
      }
    }
  }

  // Concurrently fetch orders today, orders this month, and subscription logs
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [
    { count: ordersToday },
    { count: ordersThisMonth },
    { data: logs },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .gte("created_at", todayStart.toISOString()),
    supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .gte("created_at", startOfMonth),
    supabase
      .from("subscription_log")
      .select("amount_inr"),
  ]);

  const totalRevenue = logs?.reduce((sum, item) => sum + (Number(item.amount_inr) || 0), 0) || 0;

  return {
    totalRestaurants: total,
    activeRestaurants: active,
    trialRestaurants: trial,
    expiredRestaurants: expired,
    suspendedRestaurants: suspended,
    expiringIn7Days,
    ordersToday: ordersToday ?? 0,
    ordersThisMonth: ordersThisMonth ?? 0,
    totalRevenueRecordedINR: totalRevenue,
  };
}
