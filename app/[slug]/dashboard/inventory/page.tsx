import { requireRestaurantAccess } from "@/lib/auth";
import { getInventoryItems, getStockMovements } from "@/features/inventory/queries";
import { InventoryManager } from "@/features/inventory/components/inventory-manager";

export default async function InventoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const [items, movements] = await Promise.all([
    getInventoryItems(restaurant.id),
    getStockMovements(restaurant.id),
  ]);

  return (
    <InventoryManager
      restaurantSlug={restaurant.slug}
      initialItems={items}
      initialMovements={movements}
    />
  );
}
