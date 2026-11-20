import { requireRestaurantAccess } from "@/lib/auth";
import { generateTableQRCodeDataUrl } from "@/features/tables/utils/qr-generator";
import { PrintableOffersTent } from "@/features/marketing/components/printable-offers-tent";

export default async function OffersTentPrintPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const offersUrl = `${baseUrl}/${slug}/offers`;
  const qrDataUrl = await generateTableQRCodeDataUrl(offersUrl, 380);

  return (
    <PrintableOffersTent
      restaurantName={restaurant.name}
      restaurantSlug={slug}
      offersUrl={offersUrl}
      qrDataUrl={qrDataUrl}
    />
  );
}
