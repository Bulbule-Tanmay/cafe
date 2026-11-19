import { notFound } from "next/navigation";
import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantSubscriptionDetails } from "@/features/subscriptions/queries";
import { SubscriptionManager } from "@/features/subscriptions/components/subscription-manager";

interface SubscriptionPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function RestaurantSubscriptionPage({ params }: SubscriptionPageProps) {
  const { slug } = await params;

  // Guard: Owner-only access (cached)
  await requireRestaurantAccess(slug, ["owner"]);

  const data = await getRestaurantSubscriptionDetails(slug);
  if (!data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Billing & Subscription
        </h1>
        <p className="text-xs text-muted">
          Manage your monthly Cryemic SaaS subscription, autopay mandates, and official B2B tax invoices.
        </p>
      </div>

      <SubscriptionManager data={data} />
    </div>
  );
}
