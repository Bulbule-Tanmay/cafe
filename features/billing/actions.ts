"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateBill, generateBillNumber } from "@/lib/money";
import { logAuditEvent } from "@/lib/audit";
import { SettleBillSchema, SettleBillInput } from "./validations";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Settles a dining order, records single or split payments, generates a sequential
 * Indian FY tax invoice bill number, and marks the order completed.
 */
export async function settleBillAction(
  restaurantSlug: string,
  input: SettleBillInput
): Promise<ActionResult<{ billNumber: string; grandTotal: number }>> {
  // 1. Validate inputs
  const parsed = SettleBillSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || "Validation failed",
    };
  }

  const { order_id, discount_type, discount_value, service_charge_percent, payments } =
    parsed.data;

  const supabase = createAdminClient();

  // 2. Fetch Restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select("id, name, slug, gst_enabled, gst_rate, prices_include_gst, plan_status")
    .eq("slug", restaurantSlug)
    .single();

  if (restError || !restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  if (restaurant.plan_status === "expired" || restaurant.plan_status === "suspended") {
    return {
      success: false,
      error: "Subscription is expired or suspended. Action not permitted.",
    };
  }

  // 3. Fetch Order with Items
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (
        id,
        price_snapshot,
        qty,
        modifiers_snapshot
      )
    `)
    .eq("id", order_id)
    .eq("restaurant_id", restaurant.id)
    .single();

  if (orderError || !order) {
    return { success: false, error: "Order not found." };
  }

  if (order.payment_status === "paid" && order.bill_number) {
    return { success: false, error: `Order has already been billed as ${order.bill_number}.` };
  }

  // 4. Server-side authoritative money recalculation
  const itemsForCalc = (order.order_items || []).map((item: any) => {
    const mods = (item.modifiers_snapshot || []).reduce(
      (sum: number, m: any) => sum + (Number(m.extra_price) || 0),
      0
    );
    return {
      price: Number(item.price_snapshot),
      qty: item.qty,
      modifiersPrice: mods,
    };
  });

  const discountConfig =
    discount_type !== "none" && discount_value > 0
      ? {
          type: discount_type,
          value: discount_value,
        }
      : null;

  const billBreakdown = calculateBill({
    items: itemsForCalc,
    gstEnabled: restaurant.gst_enabled,
    gstRate: Number(restaurant.gst_rate),
    pricesIncludeGst: restaurant.prices_include_gst,
    discount: discountConfig,
    serviceChargePercent: service_charge_percent,
  });

  // 5. Verify total payments match grandTotal exactly
  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const diff = Math.abs(totalPaid - billBreakdown.grandTotal);

  if (diff > 0.05) {
    return {
      success: false,
      error: `Payment amount (₹${totalPaid}) does not match the bill total (₹${billBreakdown.grandTotal}).`,
    };
  }

  // 6. Generate sequential bill number in format: [PREFIX]/[FY]/[000000]
  // Prefix derived from restaurant name or slug
  const prefix = restaurant.slug
    .split("-")
    .map((w: string) => w[0]?.toUpperCase() || "")
    .join("") || "DF";

  const { count: billCount } = await supabase
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("restaurant_id", restaurant.id)
    .not("bill_number", "is", null);

  const sequentialNumber = (billCount || 0) + 1;
  const generatedBillNo = generateBillNumber(prefix, sequentialNumber);

  // 7. Update Order
  const { error: updateOrderError } = await supabase
    .from("orders")
    .update({
      status: "completed",
      payment_status: "paid",
      bill_number: generatedBillNo,
      subtotal: billBreakdown.taxableSubtotal,
      tax_total: billBreakdown.taxTotal,
      discount_total: billBreakdown.discountAmount,
      round_off: billBreakdown.roundOff,
      grand_total: billBreakdown.grandTotal,
      completed_at: new Date().toISOString(),
    })
    .eq("id", order.id);

  if (updateOrderError) {
    return { success: false, error: `Failed to update order: ${updateOrderError.message}` };
  }

  // 8. Insert Payments
  const paymentRows = payments.map((p) => ({
    restaurant_id: restaurant.id,
    order_id: order.id,
    method: p.method,
    amount: p.amount,
    reference: p.reference?.trim() || null,
  }));

  const { error: paymentInsertError } = await supabase.from("payments").insert(paymentRows);
  if (paymentInsertError) {
    console.error("Error inserting payments record:", paymentInsertError);
  }

  // 9. If table was associated, resolve any pending waiter calls
  if (order.table_id) {
    await supabase
      .from("call_waiter_requests")
      .update({ status: "resolved" })
      .eq("restaurant_id", restaurant.id)
      .eq("table_id", order.table_id)
      .eq("status", "pending");
  }

  // 10. Audit log
  await logAuditEvent({
    restaurantId: restaurant.id,
    action: "bill.settled",
    entity: "order",
    entityId: order.id,
    meta: {
      billNumber: generatedBillNo,
      grandTotal: billBreakdown.grandTotal,
      paymentsCount: payments.length,
    },
  });

  // 11. Revalidate dashboard paths
  revalidatePath(`/${restaurantSlug}/dashboard/billing`);
  revalidatePath(`/${restaurantSlug}/dashboard`);
  revalidatePath(`/${restaurantSlug}/dashboard/tables`);

  return {
    success: true,
    data: {
      billNumber: generatedBillNo,
      grandTotal: billBreakdown.grandTotal,
    },
  };
}
