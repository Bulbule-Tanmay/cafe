import { createAdminClient } from "@/lib/supabase/admin";
import { OrderRecord, OrderItemRecord, CallWaiterTicket } from "./types";

/**
 * Fetches all active / live orders for the restaurant dashboard board.
 */
export async function getLiveOrders(restaurantId: string): Promise<OrderRecord[]> {
  const supabase = createAdminClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      *,
      dining_tables (
        label
      ),
      order_items (
        *
      )
    `)
    .eq("restaurant_id", restaurantId)
    .in("status", ["pending", "accepted", "preparing", "ready", "served"])
    .order("created_at", { ascending: true });

  if (error || !orders) {
    console.error("Error fetching live orders:", error);
    return [];
  }

  return orders.map((o: any) => ({
    ...o,
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    table_label: o.dining_tables?.label || "Takeaway",
    items: (o.order_items || []).map((i: any) => ({
      ...i,
      price_snapshot: Number(i.price_snapshot),
    })),
  })) as OrderRecord[];
}

/**
 * Fetches a single order by ID for the diner's live tracking screen.
 */
export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  const supabase = createAdminClient();

  const { data: order, error } = await supabase
    .from("orders")
    .select(`
      *,
      dining_tables (
        label
      ),
      order_items (
        *
      )
    `)
    .eq("id", orderId)
    .maybeSingle();

  if (error || !order) {
    return null;
  }

  return {
    ...order,
    subtotal: Number(order.subtotal),
    tax_total: Number(order.tax_total),
    discount_total: Number(order.discount_total),
    round_off: Number(order.round_off),
    grand_total: Number(order.grand_total),
    table_label: order.dining_tables?.label || "Table",
    items: (order.order_items || []).map((i: any) => ({
      ...i,
      price_snapshot: Number(i.price_snapshot),
    })),
  } as OrderRecord;
}

/**
 * Fetches active "Call Waiter" and "Request Bill" tickets for the live dashboard.
 */
export async function getPendingWaiterCalls(
  restaurantId: string
): Promise<CallWaiterTicket[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("call_waiter_requests")
    .select(`
      *,
      dining_tables (
        label
      )
    `)
    .eq("restaurant_id", restaurantId)
    .eq("status", "pending")
    .order("created_at", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data.map((t: any) => ({
    id: t.id,
    restaurant_id: t.restaurant_id,
    table_id: t.table_id,
    type: t.type,
    status: t.status,
    created_at: t.created_at,
    table_label: t.dining_tables?.label || "Table",
  })) as CallWaiterTicket[];
}
