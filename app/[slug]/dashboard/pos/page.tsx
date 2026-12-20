import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantTables } from "@/features/tables/queries";
import { getRestaurantMenu } from "@/features/menu/queries";
import { getAwaitingConfirmationOrders } from "@/features/orders/queries";
import { POSTerminal } from "@/features/pos/components/pos-terminal";
import { AwaitingConfirmationTray } from "@/features/orders/components/awaiting-confirmation-tray";

export default async function POSPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ table?: string }>;
}) {
  const { slug } = await params;
  const { table: initialTableId } = await searchParams;

  const { restaurant } = await requireRestaurantAccess(slug, [
    "owner",
    "manager",
    "cashier",
    "waiter",
  ]);

  const [tables, menuData, awaitingOrders] = await Promise.all([
    getRestaurantTables(restaurant.id),
    getRestaurantMenu(restaurant.id),
    getAwaitingConfirmationOrders(restaurant.id),
  ]);

  return (
    <div className="space-y-4">
      <AwaitingConfirmationTray
        restaurantId={restaurant.id}
        restaurantSlug={restaurant.slug}
        initialOrders={awaitingOrders}
        standalone
      />
      <POSTerminal
        restaurant={{
          ...restaurant,
          gst_rate: Number(restaurant.gst_rate),
        }}
        tables={tables}
        categories={menuData.categories}
        items={menuData.items}
        modifierGroups={menuData.modifierGroups}
        initialTableId={initialTableId || null}
      />
    </div>
  );
}
