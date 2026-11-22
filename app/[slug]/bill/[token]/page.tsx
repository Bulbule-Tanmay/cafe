import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateUPIQRCodeDataUrl } from "@/features/billing/utils/upi-qr";
import { PublicReceiptClientView } from "@/features/billing/components/public-receipt-client-view";

export const metadata: Metadata = {
  title: "Tax Invoice Receipt | Cryemic",
  robots: { index: false, follow: false },
};

export default async function PublicBillReceiptPage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;
  const supabase = createAdminClient();

  // Minimal-privilege lookup strictly by unguessable public_token
  const { data: order, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_no,
      bill_number,
      source,
      status,
      payment_status,
      subtotal,
      tax_total,
      discount_total,
      round_off,
      grand_total,
      roundup_credit,
      wallet_redeemed,
      customer_name,
      created_at,
      accepted_at,
      completed_at,
      restaurant:restaurant_id (
        id,
        name,
        slug,
        phone,
        address,
        city,
        state,
        pincode,
        gstin,
        receipt_header,
        receipt_footer,
        upi_id
      ),
      order_items (
        id,
        name_snapshot,
        price_snapshot,
        qty,
        modifiers_snapshot
      ),
      payments (
        id,
        method,
        amount,
        amount_received,
        change_returned,
        roundup_credit,
        created_at
      )
    `)
    .eq("public_token", token)
    .maybeSingle();

  if (error || !order || !order.restaurant) {
    return notFound();
  }

  const restaurant = order.restaurant as unknown as {
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    gstin: string | null;
    receipt_header: string | null;
    receipt_footer: string | null;
    upi_id: string | null;
  };

  // Cross-tenant security check: ensure order actually belongs to the route slug
  if (restaurant.slug.toLowerCase() !== slug.toLowerCase()) {
    return notFound();
  }

  // Generate dynamic UPI QR if order is unpaid and upi_id is configured
  let upiQrDataUrl: string | null = null;
  if (order.payment_status === "unpaid" && restaurant.upi_id && Number(order.grand_total) > 0) {
    try {
      upiQrDataUrl = await generateUPIQRCodeDataUrl({
        upiId: restaurant.upi_id,
        payeeName: restaurant.name,
        amount: Number(order.grand_total),
        note: order.bill_number ? `Bill-${order.bill_number}` : `Order-${order.order_no}`,
      });
    } catch (qrErr) {
      console.error("Failed to generate UPI QR for receipt:", qrErr);
    }
  }

  return (
    <PublicReceiptClientView
      order={order}
      restaurant={restaurant}
      items={order.order_items || []}
      payments={order.payments || []}
      upiQrDataUrl={upiQrDataUrl}
    />
  );
}
