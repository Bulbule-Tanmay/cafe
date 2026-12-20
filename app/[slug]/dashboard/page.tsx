import { notFound } from "next/navigation";
import { requireRestaurantAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getLiveOrders, getAwaitingConfirmationOrders, getPendingWaiterCalls } from "@/features/orders/queries";
import { LiveOrdersBoard } from "@/features/orders/components/live-orders-board";
import { OnboardingChecklist } from "@/features/onboarding/components/onboarding-checklist";

export default async function DashboardLiveOrdersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1. Enforce real auth guard & resolve tenant context with user client
  const { restaurant } = await requireRestaurantAccess(slug, [
    "owner",
    "manager",
    "cashier",
    "waiter",
  ]);

  if (!restaurant) {
    return notFound();
  }

  const supabase = await createClient();

  // 2. Query live orders, awaiting confirmation orders, waiter calls, and onboarding counts concurrently
  const [liveOrders, awaitingOrders, pendingWaiterCalls, onboardingCountsRes] = await Promise.all([
    getLiveOrders(restaurant.id),
    getAwaitingConfirmationOrders(restaurant.id),
    getPendingWaiterCalls(restaurant.id),
    supabase.rpc("get_restaurant_onboarding_counts", { p_restaurant_id: restaurant.id }),
  ]);

  let counts = {
    categories_count: 0,
    items_count: 0,
    tables_count: 0,
    subscribers_count: 0,
  };

  if (!onboardingCountsRes.error && onboardingCountsRes.data && typeof onboardingCountsRes.data === "object") {
    counts = onboardingCountsRes.data as typeof counts;
  } else {
    // Fallback to parallel count queries if RPC is unavailable
    const [catRes, itemRes, tabRes, subRes] = await Promise.all([
      supabase.from("categories").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id),
      supabase.from("menu_items").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id),
      supabase.from("dining_tables").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id).is("deleted_at", null),
      supabase.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id).eq("is_active", true),
    ]);
    counts = {
      categories_count: catRes.count || 0,
      items_count: itemRes.count || 0,
      tables_count: tabRes.count || 0,
      subscribers_count: subRes.count || 0,
    };
  }

  const onboardingStatus = {
    hasProfile: Boolean(restaurant.phone && restaurant.address),
    hasPayments: Boolean(restaurant.upi_id || restaurant.gstin),
    hasMenu: Boolean((counts.categories_count || 0) > 0 && (counts.items_count || 0) > 0),
    hasTables: Boolean((counts.tables_count || 0) > 0),
    hasSubscription: restaurant.plan_status === "active",
    hasSubscribers: Boolean((counts.subscribers_count || 0) >= 25),
  };

  return (
    <div className="space-y-6">
      {/* Onboarding Checklist (if incomplete or pending) */}
      <OnboardingChecklist slug={slug} status={onboardingStatus} />

      {/* Live Orders & Kitchen Dispatch Board */}
      <LiveOrdersBoard
        restaurant={{
          id: restaurant.id,
          name: restaurant.name,
          slug: restaurant.slug,
          currency: "INR",
          gst_enabled: restaurant.gst_enabled,
          gst_rate: Number(restaurant.gst_rate),
          prices_include_gst: restaurant.prices_include_gst,
          accepts_takeaway: restaurant.accepts_takeaway ?? true,
        }}
        initialOrders={liveOrders}
        initialAwaitingOrders={awaitingOrders}
        initialWaiterCalls={pendingWaiterCalls}
      />
    </div>
  );
}
