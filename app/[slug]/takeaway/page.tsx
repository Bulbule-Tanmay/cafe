import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getCachedRestaurantBySlug } from "@/lib/auth";
import { getRestaurantMenu } from "@/features/menu/queries";
import { CustomerOrderingView } from "@/features/orders/components/customer-ordering-view";
import { ShoppingBag, AlertTriangle, ArrowLeft } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await getCachedRestaurantBySlug(slug);
  return {
    title: restaurant
      ? `Takeaway & Pickup Menu — ${restaurant.name} | ${APP_CONFIG.name}`
      : `Takeaway Menu | ${APP_CONFIG.name}`,
    description: restaurant
      ? `Order online takeaway and pickup from ${restaurant.name}. Pay at counter with instant 4-digit pickup code.`
      : undefined,
    manifest: `/${slug}/manifest.webmanifest`,
  };
}

export default async function TakeawayOrderingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await getCachedRestaurantBySlug(slug);

  if (!restaurant) {
    return notFound();
  }

  // Check Plan Status
  if (restaurant.plan_status === "expired" || restaurant.plan_status === "suspended") {
    return (
      <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#d7e3d0] text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display">{restaurant.name}</h1>
            <p className="text-xs text-[#3b4836] mt-1">
              Online takeaway ordering is temporarily unavailable. Please visit our café counter directly to place an order.
            </p>
          </div>
          <Link
            href={`/${restaurant.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Café Menu</span>
          </Link>
        </div>
      </div>
    );
  }

  // Check if restaurant accepts takeaway
  if (restaurant.accepts_takeaway === false) {
    return (
      <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#d7e3d0] text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display">{restaurant.name}</h1>
            <p className="text-xs text-[#3b4836] mt-1">
              Takeaway ordering is currently paused at this café. Please visit the counter or dine-in.
            </p>
          </div>
          <Link
            href={`/${restaurant.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Café Menu</span>
          </Link>
        </div>
      </div>
    );
  }

  const menuData = await getRestaurantMenu(restaurant.id);

  return (
    <CustomerOrderingView
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        logo_url: restaurant.logo_url ?? null,
        gst_enabled: restaurant.gst_enabled,
        gst_rate: restaurant.gst_rate,
        prices_include_gst: restaurant.prices_include_gst,
        upi_id: restaurant.upi_id ?? null,
        accepts_takeaway: restaurant.accepts_takeaway,
        takeaway_prep_min: restaurant.takeaway_prep_min,
        push_cashback_enabled: restaurant.push_cashback_enabled ?? false,
        push_cashback_percent: Number(restaurant.push_cashback_percent ?? 0),
      }}
      table={null}
      initialOrderType="takeaway"
      categories={menuData.categories}
      items={menuData.items}
      modifierGroups={menuData.modifierGroups}
    />
  );
}
