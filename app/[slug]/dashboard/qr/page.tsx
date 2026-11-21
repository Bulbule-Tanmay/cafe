import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantTables } from "@/features/tables/queries";
import { generateTableQRCodeDataUrl } from "@/features/tables/utils/qr-generator";
import { TablesManager } from "@/features/tables/components/tables-manager";
import { TableWithQR } from "@/features/tables/types";

export default async function QrPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const rawTables = await getRestaurantTables(restaurant.id);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Generate QR Data URLs for all tables
  const tablesWithQR: TableWithQR[] = await Promise.all(
    rawTables.map(async (table) => {
      const orderingUrl = `${baseUrl}/${slug}/${table.slug}`;
      const qrDataUrl = await generateTableQRCodeDataUrl(orderingUrl);
      return {
        ...table,
        qrDataUrl,
        orderingUrl,
      };
    })
  );

  return (
    <TablesManager
      restaurantId={restaurant.id}
      restaurantName={restaurant.name}
      slug={slug}
      tables={tablesWithQR}
      baseUrl={baseUrl}
    />
  );
}
