import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRestaurantTables } from "@/features/tables/queries";
import { getActiveOrdersForBilling } from "@/features/billing/queries";
import { getPendingWaiterCalls } from "@/features/orders/queries";
import { FloorView } from "@/features/tables/components/floor-view";

export default async function TablesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, name, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    console.error("Floor view error fetching restaurant:", error);
    return notFound();
  }

  const [tables, activeOrders, waiterCalls] = await Promise.all([
    getRestaurantTables(restaurant.id),
    getActiveOrdersForBilling(restaurant.id),
    getPendingWaiterCalls(restaurant.id),
  ]);

  return (
    <FloorView
      restaurantSlug={restaurant.slug}
      tables={tables}
      activeOrders={activeOrders}
      waiterCalls={waiterCalls}
    />
  );
}
