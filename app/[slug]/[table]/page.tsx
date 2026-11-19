import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRestaurantMenu } from "@/features/menu/queries";
import { getOrderById } from "@/features/orders/queries";
import { CustomerOrderingView } from "@/features/orders/components/customer-ordering-view";
import { CustomerOrderStatusView } from "@/features/orders/components/customer-order-status-view";
import { UtensilsCrossed, AlertTriangle } from "lucide-react";

export default async function CustomerTableOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; table: string }>;
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { slug, table: tableSlug } = await params;
  const { orderId } = await searchParams;

  const supabase = createAdminClient();

  // 1. Fetch Restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select(
      "id, name, slug, phone, currency, logo_url, upi_id, gst_enabled, gst_rate, prices_include_gst, plan_status"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (restError || !restaurant) {
    return notFound();
  }

  // 2. Check Plan Status
  if (restaurant.plan_status === "expired" || restaurant.plan_status === "suspended") {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#E7DFD3] text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display">{restaurant.name}</h1>
            <p className="text-xs text-[#6F655C] mt-1">
              QR Ordering is temporarily unavailable. Please place your order directly with the staff at the counter.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Fetch Dining Table
  const cleanTableSlug = tableSlug.toLowerCase().trim();
  const { data: table, error: tableError } = await supabase
    .from("dining_tables")
    .select("id, label, slug, section, is_active, deleted_at")
    .eq("restaurant_id", restaurant.id)
    .eq("slug", cleanTableSlug)
    .is("deleted_at", null)
    .maybeSingle();

  if (tableError || !table || !table.is_active) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-6 rounded-2xl border border-[#E7DFD3] text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
            <UtensilsCrossed className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display">Table Not Found</h1>
            <p className="text-xs text-[#6F655C] mt-1">
              We couldn&apos;t find an active table corresponding to this QR code. Please ask your server or rescan the QR on your table.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 4. If orderId is in search params, check if user is viewing their active order status
  if (orderId) {
    const existingOrder = await getOrderById(orderId);
    if (existingOrder && existingOrder.restaurant_id === restaurant.id) {
      return (
        <CustomerOrderStatusView
          restaurant={{
            id: restaurant.id,
            name: restaurant.name,
            slug: restaurant.slug,
            currency: restaurant.currency,
            gst_enabled: restaurant.gst_enabled,
            gst_rate: Number(restaurant.gst_rate),
            prices_include_gst: restaurant.prices_include_gst,
            phone: restaurant.phone,
          }}
          table={{
            id: table.id,
            label: table.label,
            slug: table.slug,
          }}
          initialOrder={existingOrder}
        />
      );
    }
  }

  // 5. Normal Menu & Ordering View
  const menuData = await getRestaurantMenu(restaurant.id);

  return (
    <CustomerOrderingView
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        logo_url: restaurant.logo_url,
        gst_enabled: restaurant.gst_enabled,
        gst_rate: Number(restaurant.gst_rate),
        prices_include_gst: restaurant.prices_include_gst,
        upi_id: restaurant.upi_id,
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
