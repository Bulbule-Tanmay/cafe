import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantMenu } from "@/features/menu/queries";
import { MenuManager } from "@/features/menu/components/menu-manager";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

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
