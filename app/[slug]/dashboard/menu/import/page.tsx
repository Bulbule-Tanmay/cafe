import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantMenu } from "@/features/menu/queries";
import { BulkImportWizard } from "@/features/menu/components/bulk-import-wizard";

export default async function BulkImportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const menuData = await getRestaurantMenu(restaurant.id);

  return (
    <BulkImportWizard
      slug={slug}
      restaurantId={restaurant.id}
      existingCategories={menuData.categories}
      existingItems={menuData.items}
    />
  );
}
