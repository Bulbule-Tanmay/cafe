import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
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

  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, name, slug, gst_enabled, gst_rate, prices_include_gst")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    console.error("POS page error fetching restaurant:", error);
    return notFound();
  }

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
