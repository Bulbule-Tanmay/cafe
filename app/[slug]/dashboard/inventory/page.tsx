import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getInventoryItems, getStockMovements } from "@/features/inventory/queries";
import { InventoryManager } from "@/features/inventory/components/inventory-manager";

export default async function InventoryPage({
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
    console.error("Inventory page error fetching restaurant:", error);
    return notFound();
  }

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
