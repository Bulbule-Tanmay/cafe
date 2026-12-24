import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCachedRestaurantBySlug } from "@/lib/auth";
import { getRestaurantTables } from "@/features/tables/queries";
import { getRestaurantMenu } from "@/features/menu/queries";
import { getOrderById } from "@/features/orders/queries";
import { CustomerOrderingView } from "@/features/orders/components/customer-ordering-view";
import { CustomerOrderStatusView } from "@/features/orders/components/customer-order-status-view";
import { UtensilsCrossed, AlertTriangle } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; table: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: "Table QR Ordering | Cryemic",
    manifest: `/${slug}/manifest.webmanifest`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function CustomerTableOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; table: string }>;
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { slug, table: tableSlug } = await params;
  const { orderId } = await searchParams;

  // 1. Fetch Restaurant from memory Data Cache
  const restaurant = await getCachedRestaurantBySlug(slug);

  if (!restaurant) {
    return notFound();
  }

  // 2. Check Plan Status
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
              QR Ordering is temporarily unavailable. Please place your order directly with the staff at the counter.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Parallelize Table, Menu, and optional Order Status fetching (all cached)
  const cleanTableSlug = tableSlug.toLowerCase().trim();
  const [tables, menuData, existingOrder] = await Promise.all([
    getRestaurantTables(restaurant.id),
    getRestaurantMenu(restaurant.id),
    orderId ? getOrderById(orderId) : Promise.resolve(null),
  ]);

  const table = tables.find(
    (t) => t.slug.toLowerCase() === cleanTableSlug && t.is_active && !t.deleted_at
  );

  if (!table) {
    return (
      <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#d7e3d0] text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display">Table Not Found</h1>
            <p className="text-xs text-[#3b4836] mt-1">
              We couldn&apos;t find an active table corresponding to this QR code. Please ask your server or rescan the QR on your table.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 4. If orderId was provided and valid, show order tracking view
  if (existingOrder && existingOrder.restaurant_id === restaurant.id) {
    const sanitizedOrder = {
      ...existingOrder,
      customer_phone: null,
    };
    return (
      <CustomerOrderStatusView
        restaurant={{
          id: restaurant.id,
          name: restaurant.name,
          slug: restaurant.slug,
          currency: "INR",
          gst_enabled: restaurant.gst_enabled,
          gst_rate: Number(restaurant.gst_rate),
          prices_include_gst: restaurant.prices_include_gst,
          phone: restaurant.phone ?? null,
          push_cashback_enabled: restaurant.push_cashback_enabled ?? false,
          push_cashback_percent: Number(restaurant.push_cashback_percent ?? 0),
        }}
        table={{
          id: table.id,
          label: table.label,
          slug: table.slug,
        }}
        initialOrder={sanitizedOrder}
      />
    );
  }

  // 5. Normal Menu & Ordering View

  return (
    <CustomerOrderingView
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        logo_url: restaurant.logo_url ?? null,
        gst_enabled: restaurant.gst_enabled,
        gst_rate: Number(restaurant.gst_rate),
        prices_include_gst: restaurant.prices_include_gst,
        upi_id: restaurant.upi_id ?? null,
        push_cashback_enabled: restaurant.push_cashback_enabled ?? false,
        push_cashback_percent: Number(restaurant.push_cashback_percent ?? 0),
      }}
      table={{
        id: table.id,
        label: table.label,
        slug: table.slug,
        section: table.section,
      }}
      categories={menuData.categories}
      items={menuData.items}
      modifierGroups={menuData.modifierGroups}
    />
  );
}
