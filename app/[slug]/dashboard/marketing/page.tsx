import { requireRestaurantAccess } from "@/lib/auth";
import { getMarketingData } from "@/features/marketing/queries";
import { MarketingDashboard } from "@/features/marketing/components/marketing-dashboard";

export default async function MarketingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const marketingData = await getMarketingData(restaurant.id);

  return <MarketingDashboard slug={slug} data={marketingData} />;
}
