import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getLiveOrders, getPendingWaiterCalls } from "@/features/orders/queries";
import { LiveOrdersBoard } from "@/features/orders/components/live-orders-board";

export default async function DashboardLiveOrdersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, name, slug, gst_enabled, gst_rate, prices_include_gst")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    console.error("Dashboard fetch restaurant error:", error);
    return notFound();
  }

  const [liveOrders, pendingWaiterCalls] = await Promise.all([
    getLiveOrders(restaurant.id),
    getPendingWaiterCalls(restaurant.id),
  ]);

  return (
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
  );
}
