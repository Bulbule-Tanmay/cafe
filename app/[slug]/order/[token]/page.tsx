import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCachedRestaurantBySlug } from "@/lib/auth";
import { getOrderByPublicTokenAction } from "@/features/orders/actions";
import { getOrderById } from "@/features/orders/queries";
import { CustomerOrderStatusView } from "@/features/orders/components/customer-order-status-view";
import { OrderRecord } from "@/features/orders/types";
import { APP_CONFIG } from "@/lib/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}): Promise<Metadata> {
  const { slug, token } = await params;
  return {
    title: `Order Status & Tracking | ${APP_CONFIG.name}`,
    manifest: `/${slug}/manifest.webmanifest?order=${encodeURIComponent(token)}`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function OrderTokenPage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  const restaurant = await getCachedRestaurantBySlug(slug);

  if (!restaurant) {
    return notFound();
  }

  // Look up order by public_token first (safe public diner lookup), fall back to ID if matching restaurant
  let order: OrderRecord | null = null;
  const tokenRes = await getOrderByPublicTokenAction(token);
  if (tokenRes.success && tokenRes.data) {
    order = tokenRes.data as unknown as OrderRecord;
  } else {
    const rawOrder = await getOrderById(token);
    if (rawOrder && rawOrder.restaurant_id === restaurant.id) {
      order = {
        ...rawOrder,
        customer_phone: null,
      };
    }
  }

  if (!order || order.restaurant_id !== restaurant.id) {
    return notFound();
  }

  return (
    <CustomerOrderStatusView
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        currency: "INR",
        gst_enabled: restaurant.gst_enabled,
        gst_rate: restaurant.gst_rate,
        prices_include_gst: restaurant.prices_include_gst,
        phone: restaurant.phone,
        address: restaurant.address,
        push_cashback_enabled: restaurant.push_cashback_enabled ?? false,
        push_cashback_percent: Number(restaurant.push_cashback_percent ?? 0),
      }}
      table={
        order.table_label
          ? {
              id: order.table_id || "",
              label: order.table_label,
              slug: "table",
            }
          : null
      }
      initialOrder={order}
    />
  );
}
