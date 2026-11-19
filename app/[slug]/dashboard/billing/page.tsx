import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveOrdersForBilling, getSettledBills } from "@/features/billing/queries";
import { BillingView } from "@/features/billing/components/billing-view";

export default async function BillingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select(`
      id,
      name,
      slug,
      phone,
      address,
      city,
      state,
      pincode,
      gstin,
      gst_enabled,
      gst_rate,
      prices_include_gst,
      upi_id,
      receipt_header,
      receipt_footer
    `)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    console.error("Billing page error fetching restaurant:", error);
    return notFound();
  }

  const [activeOrders, settledBills] = await Promise.all([
    getActiveOrdersForBilling(restaurant.id),
    getSettledBills(restaurant.id),
  ]);

  return (
    <BillingView
      restaurant={{
        ...restaurant,
        gst_rate: Number(restaurant.gst_rate),
      }}
      initialActiveOrders={activeOrders}
      initialSettledBills={settledBills}
    />
  );
}
