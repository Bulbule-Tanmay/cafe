import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantTables } from "@/features/tables/queries";
import { getRestaurantMenu } from "@/features/menu/queries";
import { POSTerminal } from "@/features/pos/components/pos-terminal";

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

  const [tables, menuData] = await Promise.all([
    getRestaurantTables(restaurant.id),
    getRestaurantMenu(restaurant.id),
  ]);

  return (
    <div className="space-y-4">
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
