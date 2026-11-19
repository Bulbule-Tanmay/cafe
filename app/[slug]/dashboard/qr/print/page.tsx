import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantTables } from "@/features/tables/queries";
import { generateTableQRCodeDataUrl } from "@/features/tables/utils/qr-generator";
import { PrintableA4Sheet } from "@/features/tables/components/printable-a4-sheet";
import { TableWithQR } from "@/features/tables/types";

export default async function PrintQRsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const rawTables = await getRestaurantTables(restaurant.id);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const tablesWithQR: TableWithQR[] = await Promise.all(
    rawTables.map(async (table) => {
      const orderingUrl = `${baseUrl}/${slug}/${table.slug}`;
      const qrDataUrl = await generateTableQRCodeDataUrl(orderingUrl, 380);
      return {
        ...table,
        qrDataUrl,
        orderingUrl,
      };
    })
  );

  return (
    <PrintableA4Sheet
      restaurantName={restaurant.name}
      restaurantSlug={slug}
      tables={tablesWithQR}
      baseUrl={baseUrl}
    />
  );
}
