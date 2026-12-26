import { requireRestaurantAccess } from "@/lib/auth";
import { getActiveOrdersForBilling, getSettledBills } from "@/features/billing/queries";
import { BillingView } from "@/features/billing/components/billing-view";

export default async function BillingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { restaurant, membership, isSuperAdmin } = await requireRestaurantAccess(slug, [
    "owner",
    "manager",
    "cashier",
  ]);

  const [activeOrders, settledBills] = await Promise.all([
    getActiveOrdersForBilling(restaurant.id),
    getSettledBills(restaurant.id),
  ]);

  return (
    <BillingView
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        phone: restaurant.phone ?? null,
        address: restaurant.address ?? null,
        city: restaurant.city ?? null,
        state: restaurant.state ?? null,
        pincode: restaurant.pincode ?? null,
        gstin: restaurant.gstin ?? null,
        gst_enabled: Boolean(restaurant.gst_enabled),
        gst_rate: Number(restaurant.gst_rate),
        prices_include_gst: Boolean(restaurant.prices_include_gst),
        upi_id: restaurant.upi_id ?? null,
        receipt_header: restaurant.receipt_header ?? null,
        receipt_footer: restaurant.receipt_footer ?? null,
        roundup_enabled: Boolean(restaurant.roundup_enabled),
        roundup_max_inr: Number(restaurant.roundup_max_inr ?? 9),
      }}
      canRemoveItems={isSuperAdmin || membership?.role === "owner" || membership?.role === "manager"}
      initialActiveOrders={activeOrders}
      initialSettledBills={settledBills}
    />
  );
}
