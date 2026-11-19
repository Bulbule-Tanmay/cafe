import { createAdminClient } from "@/lib/supabase/admin";
import { ActiveBillableOrder } from "./types";

/**
 * Fetches all active / unbilled dining orders eligible for counter billing.
 */
export async function getActiveOrdersForBilling(
  restaurantId: string
): Promise<ActiveBillableOrder[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      dining_tables (
        label
      ),
      order_items (
        id,
        name_snapshot,
        price_snapshot,
        qty,
        modifiers_snapshot,
        item_note
      )
    `)
    .eq("restaurant_id", restaurantId)
    .eq("payment_status", "unpaid")
    .not("status", "eq", "cancelled")
    .order("created_at", { ascending: false });

  if (error || !data) {
    console.error("Error fetching unbilled orders:", error);
    return [];
  }

  return data.map((o: any) => ({
    id: o.id,
    order_no: o.order_no,
    table_id: o.table_id,
    table_label: o.dining_tables?.label || "Takeaway",
    source: o.source,
    status: o.status,
    customer_name: o.customer_name,
    customer_phone: o.customer_phone,
    note: o.note,
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    payment_status: o.payment_status,
    bill_number: o.bill_number,
    created_at: o.created_at,
    items: (o.order_items || []).map((i: any) => ({
      id: i.id,
      name_snapshot: i.name_snapshot,
      price_snapshot: Number(i.price_snapshot),
      qty: i.qty,
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note,
    })),
  }));
}

/**
 * Fetches the recent settled bills ledger for the billing history tab.
 */
export async function getSettledBills(
  restaurantId: string,
  limit: number = 30
): Promise<ActiveBillableOrder[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      dining_tables (
        label
      ),
      order_items (
        id,
        name_snapshot,
        price_snapshot,
        qty,
        modifiers_snapshot,
        item_note
      ),
      payments (
        id,
        order_id,
        restaurant_id,
        method,
        amount,
        reference,
        created_at
      )
    `)
    .eq("restaurant_id", restaurantId)
    .eq("payment_status", "paid")
    .order("completed_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error("Error fetching settled bills:", error);
    return [];
  }

  return data.map((o: any) => ({
    id: o.id,
    order_no: o.order_no,
    table_id: o.table_id,
    table_label: o.dining_tables?.label || "Takeaway",
    source: o.source,
    status: o.status,
    customer_name: o.customer_name,
    customer_phone: o.customer_phone,
    note: o.note,
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    payment_status: o.payment_status,
    bill_number: o.bill_number,
    created_at: o.created_at,
    items: (o.order_items || []).map((i: any) => ({
      id: i.id,
      name_snapshot: i.name_snapshot,
      price_snapshot: Number(i.price_snapshot),
      qty: i.qty,
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note,
    })),
    payments: (o.payments || []).map((p: any) => ({
      id: p.id,
      order_id: p.order_id,
      restaurant_id: p.restaurant_id,
      method: p.method,
      amount: Number(p.amount),
      reference: p.reference,
      created_at: p.created_at,
    })),
  }));
}
