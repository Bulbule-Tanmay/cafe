import { createAdminClient } from "@/lib/supabase/admin";
import { OrderRecord, OrderItemRecord, CallWaiterTicket } from "./types";

interface DbOrderQueryRow {
  id: string;
  restaurant_id: string;
  table_id: string | null;
  order_no: string | number;
  source: "qr" | "staff";
  status: OrderRecord["status"];
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  subtotal: number | string;
  tax_total: number | string;
  discount_total: number | string;
  round_off: number | string;
  grand_total: number | string;
  payment_status: "unpaid" | "paid";
  bill_number: string | null;
  created_at: string;
  order_type?: "dine_in" | "takeaway";
  pickup_code?: string | null;
  pickup_estimated_at?: string | null;
  cancellation_deadline?: string | null;
  is_no_show?: boolean;
  location_status?: "verified" | "outside" | "uncertain" | "not_checked";
  location_distance_m?: number | null;
  rejection_reason?: string | null;
  public_token?: string;
  dining_tables?: { label: string } | null;
  order_items?: Array<{
    id: string;
    order_id: string;
    menu_item_id: string | null;
    name_snapshot: string;
    price_snapshot: number | string;
    qty: number;
    modifiers_snapshot?: Array<{
      group_name: string;
      name: string;
      extra_price: number;
    }>;
    item_note?: string | null;
    status: OrderItemRecord["status"];
    created_at: string;
  }>;
}

interface DbWaiterCallRow {
  id: string;
  restaurant_id: string;
  table_id: string;
  type: CallWaiterTicket["type"];
  status: CallWaiterTicket["status"];
  created_at: string;
  dining_tables?: { label: string } | null;
}

/**
 * Fetches all active / live orders for the restaurant dashboard board.
 */
export async function getLiveOrders(restaurantId: string): Promise<OrderRecord[]> {
  const supabase = createAdminClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      restaurant_id,
      table_id,
      order_no,
      source,
      status,
      customer_name,
      customer_phone,
      note,
      subtotal,
      tax_total,
      discount_total,
      round_off,
      grand_total,
      payment_status,
      bill_number,
      created_at,
      order_type,
      pickup_code,
      pickup_estimated_at,
      cancellation_deadline,
      is_no_show,
      location_status,
      location_distance_m,
      rejection_reason,
      public_token,
      dining_tables (
        label
      ),
      order_items (
        id,
        order_id,
        menu_item_id,
        name_snapshot,
        price_snapshot,
        qty,
        modifiers_snapshot,
        item_note,
        status,
        created_at
      )
    `)
    .eq("restaurant_id", restaurantId)
    .in("status", ["pending", "accepted", "preparing", "ready", "served"])
    .order("created_at", { ascending: true });

  if (error || !orders) {
    console.error("Error fetching live orders:", error);
    return [];
  }

  const rows = orders as unknown as DbOrderQueryRow[];

  return rows.map((o) => ({
    ...o,
    order_no: String(o.order_no),
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    table_label: o.dining_tables?.label || (o.order_type === "takeaway" ? `Takeaway #${o.pickup_code || ""}` : "Takeaway"),
    order_type: o.order_type || (o.table_id ? "dine_in" : "takeaway"),
    pickup_code: o.pickup_code || null,
    pickup_estimated_at: o.pickup_estimated_at || null,
    cancellation_deadline: o.cancellation_deadline || null,
    is_no_show: Boolean(o.is_no_show),
    location_status: o.location_status || "not_checked",
    location_distance_m: o.location_distance_m ?? null,
    rejection_reason: o.rejection_reason ?? null,
    public_token: o.public_token || undefined,
    items: (o.order_items || []).map((i) => ({
      ...i,
      menu_item_id: i.menu_item_id ?? null,
      price_snapshot: Number(i.price_snapshot),
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note ?? null,
      status: i.status ?? "pending",
      created_at: i.created_at,
    })),
  })) as OrderRecord[];
}

/**
 * Fetches dine-in orders awaiting staff confirmation (borderline or unavailable location).
 * Strictly excluded from getLiveOrders / KDS until confirmed to 'pending'.
 */
export async function getAwaitingConfirmationOrders(
  restaurantId: string
): Promise<OrderRecord[]> {
  const supabase = createAdminClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select(`
      id,
      restaurant_id,
      table_id,
      order_no,
      source,
      status,
      customer_name,
      customer_phone,
      note,
      subtotal,
      tax_total,
      discount_total,
      round_off,
      grand_total,
      payment_status,
      bill_number,
      created_at,
      order_type,
      pickup_code,
      pickup_estimated_at,
      cancellation_deadline,
      is_no_show,
      location_status,
      location_distance_m,
      rejection_reason,
      public_token,
      dining_tables (
        label
      ),
      order_items (
        id,
        order_id,
        menu_item_id,
        name_snapshot,
        price_snapshot,
        qty,
        modifiers_snapshot,
        item_note,
        status,
        created_at
      )
    `)
    .eq("restaurant_id", restaurantId)
    .eq("status", "awaiting_confirmation")
    .order("created_at", { ascending: true });

  if (error || !orders) {
    console.error("Error fetching awaiting confirmation orders:", error);
    return [];
  }

  const rows = orders as unknown as DbOrderQueryRow[];

  return rows.map((o) => ({
    ...o,
    order_no: String(o.order_no),
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    table_label: o.dining_tables?.label || (o.order_type === "takeaway" ? `Takeaway #${o.pickup_code || ""}` : "Table"),
    order_type: o.order_type || (o.table_id ? "dine_in" : "takeaway"),
    pickup_code: o.pickup_code || null,
    pickup_estimated_at: o.pickup_estimated_at || null,
    cancellation_deadline: o.cancellation_deadline || null,
    is_no_show: Boolean(o.is_no_show),
    location_status: o.location_status || "uncertain",
    location_distance_m: o.location_distance_m ?? null,
    rejection_reason: o.rejection_reason ?? null,
    public_token: o.public_token || undefined,
    items: (o.order_items || []).map((i) => ({
      ...i,
      menu_item_id: i.menu_item_id ?? null,
      price_snapshot: Number(i.price_snapshot),
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note ?? null,
      status: i.status ?? "pending",
      created_at: i.created_at,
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
      id,
      restaurant_id,
      table_id,
      order_no,
      source,
      status,
      customer_name,
      customer_phone,
      note,
      subtotal,
      tax_total,
      discount_total,
      round_off,
      grand_total,
      payment_status,
      bill_number,
      created_at,
      order_type,
      pickup_code,
      pickup_estimated_at,
      cancellation_deadline,
      is_no_show,
      location_status,
      location_distance_m,
      rejection_reason,
      public_token,
      dining_tables (
        label
      ),
      order_items (
        id,
        order_id,
        menu_item_id,
        name_snapshot,
        price_snapshot,
        qty,
        modifiers_snapshot,
        item_note,
        status,
        created_at
      )
    `)
    .eq("id", orderId)
    .maybeSingle();

  if (error || !order) {
    return null;
  }

  const o = order as unknown as DbOrderQueryRow;

  return {
    ...o,
    order_no: String(o.order_no),
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    table_label: o.dining_tables?.label || (o.order_type === "takeaway" ? `Takeaway #${o.pickup_code || ""}` : "Table"),
    order_type: o.order_type || (o.table_id ? "dine_in" : "takeaway"),
    pickup_code: o.pickup_code || null,
    pickup_estimated_at: o.pickup_estimated_at || null,
    cancellation_deadline: o.cancellation_deadline || null,
    is_no_show: Boolean(o.is_no_show),
    location_status: o.location_status || "not_checked",
    location_distance_m: o.location_distance_m ?? null,
    rejection_reason: o.rejection_reason ?? null,
    public_token: o.public_token || undefined,
    items: (o.order_items || []).map((i) => ({
      ...i,
      menu_item_id: i.menu_item_id ?? null,
      price_snapshot: Number(i.price_snapshot),
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note ?? null,
      status: i.status ?? "pending",
      created_at: i.created_at,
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

  const rows = data as unknown as DbWaiterCallRow[];

  return rows.map((t) => ({
    id: t.id,
    restaurant_id: t.restaurant_id,
    table_id: t.table_id,
    type: t.type,
    status: t.status,
    created_at: t.created_at,
    table_label: t.dining_tables?.label || "Table",
  }));
}
