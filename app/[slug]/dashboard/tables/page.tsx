import { requireRestaurantAccess } from "@/lib/auth";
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
  const { restaurant } = await requireRestaurantAccess(slug, [
    "owner",
    "manager",
    "cashier",
    "waiter",
  ]);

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
