import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRestaurantMenu } from "@/features/menu/queries";
import { MenuManager } from "@/features/menu/components/menu-manager";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, name, slug")
    .eq("slug", slug)
    .maybeSingle();

  if (!restaurant) {
    notFound();
  }

  const menuData = await getRestaurantMenu(restaurant.id);

  return (
    <MenuManager
      restaurantId={restaurant.id}
      slug={slug}
      categories={menuData.categories}
      items={menuData.items}
      modifierGroups={menuData.modifierGroups}
    />
  );
}
