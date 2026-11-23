import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  getRestaurantById,
  getRestaurantSubscriptionLogs,
  getRestaurantTimeline,
} from "@/features/admin/queries";
import { RestaurantDetailEditor } from "@/features/admin/components/restaurant-detail-editor";

export const dynamic = "force-dynamic";

export default async function RestaurantDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [restaurant, subscriptionLogs, timeline] = await Promise.all([
    getRestaurantById(id),
    getRestaurantSubscriptionLogs(id),
    getRestaurantTimeline(id),
  ]);

  if (!restaurant) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/restaurants"
          className="inline-flex items-center text-xs font-semibold text-muted hover:text-ink transition-colors gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Cafe Directory
        </Link>
      </div>

      <RestaurantDetailEditor
        restaurant={restaurant}
        subscriptionLogs={subscriptionLogs}
        timeline={timeline}
      />
    </div>
  );
}
