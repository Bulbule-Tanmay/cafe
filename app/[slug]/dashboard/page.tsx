import { notFound } from "next/navigation";
import { requireRestaurantAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getLiveOrders, getPendingWaiterCalls } from "@/features/orders/queries";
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

  // 2. Query all data concurrently
  const [liveOrders, pendingWaiterCalls, categoriesRes, itemsRes, tablesRes, subscribersRes] =
    await Promise.all([
      getLiveOrders(restaurant.id),
      getPendingWaiterCalls(restaurant.id),
      supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id),
      supabase
        .from("menu_items")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id),
      supabase
        .from("dining_tables")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id),
      supabase
        .from("push_subscriptions")
        .select("id", { count: "exact", head: true })
        .eq("restaurant_id", restaurant.id)
        .eq("is_active", true),
    ]);

  const onboardingStatus = {
    hasProfile: Boolean(restaurant.phone && restaurant.address),
    hasPayments: Boolean(restaurant.upi_id || restaurant.gstin),
    hasMenu: Boolean((categoriesRes.count || 0) > 0 && (itemsRes.count || 0) > 0),
    hasTables: Boolean((tablesRes.count || 0) > 0),
    hasSubscription: restaurant.plan_status === "active",
    hasSubscribers: Boolean((subscribersRes.count || 0) >= 25),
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
        }}
        initialOrders={liveOrders}
        initialWaiterCalls={pendingWaiterCalls}
      />
    </div>
  );
}
