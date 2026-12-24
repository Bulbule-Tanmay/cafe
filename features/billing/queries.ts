import { createAdminClient } from "@/lib/supabase/admin";
import { ActiveBillableOrder } from "./types";

interface DbOrderItemRow {
  id: string;
  name_snapshot: string;
  price_snapshot: number | string;
  qty: number;
  modifiers_snapshot?: Array<{
    group_name: string;
    name: string;
    extra_price: number;
  }> | null;
  item_note?: string | null;
}

interface DbPaymentRow {
  id: string;
  order_id: string;
  restaurant_id: string;
  method: "cash" | "upi" | "wallet" | "other";
  amount: number | string;
  reference?: string | null;
  amount_received?: number | string | null;
  change_returned?: number | string | null;
  roundup_credit?: number | string | null;
  created_at: string;
}

interface DbOrderRow {
  id: string;
  order_no: string | number;
  table_id: string | null;
  dining_tables?: { label: string } | null;
  source: "qr" | "staff";
  status: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  note?: string | null;
  subtotal: number | string;
  tax_total: number | string;
  discount_total: number | string;
  round_off: number | string;
  grand_total: number | string;
  payment_status: "unpaid" | "paid";
  bill_number?: string | null;
  public_token?: string | null;
  roundup_credit?: number | string | null;
  wallet_redeemed?: number | string | null;
  created_at: string;
  order_items?: DbOrderItemRow[];
  payments?: DbPaymentRow[];
}

/**
 * Fetches push_cashback amounts credited per order in a single batched query.
 */
async function getPushCashbackByOrderIds(
  restaurantId: string,
  orderIds: string[]
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (orderIds.length === 0) return map;

  const supabase = createAdminClient();
  const { data } = await supabase
    .from("wallet_transactions")
    .select("order_id, amount")
    .eq("restaurant_id", restaurantId)
    .eq("type", "push_cashback")
    .in("order_id", orderIds);

  for (const row of data || []) {
    if (row.order_id) {
      map.set(row.order_id, (map.get(row.order_id) || 0) + Number(row.amount || 0));
    }
  }
  return map;
}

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

  const rows = data as unknown as DbOrderRow[];
  const cashbackMap = await getPushCashbackByOrderIds(
    restaurantId,
    rows.map((o) => o.id)
  );

  return rows.map((o) => ({
    id: o.id,
    order_no: String(o.order_no),
    table_id: o.table_id,
    table_label: o.dining_tables?.label || "Takeaway",
    source: o.source,
    status: o.status,
    customer_name: o.customer_name ?? null,
    customer_phone: o.customer_phone ?? null,
    note: o.note ?? null,
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    payment_status: o.payment_status,
    bill_number: o.bill_number ?? null,
    public_token: o.public_token ?? null,
    roundup_credit: o.roundup_credit != null ? Number(o.roundup_credit) : 0,
    push_cashback_credit: cashbackMap.get(o.id) || 0,
    wallet_redeemed: o.wallet_redeemed != null ? Number(o.wallet_redeemed) : 0,
    created_at: o.created_at,
    items: (o.order_items || []).map((i) => ({
      id: i.id,
      name_snapshot: i.name_snapshot,
      price_snapshot: Number(i.price_snapshot),
      qty: i.qty,
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note ?? null,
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

  const rows = data as unknown as DbOrderRow[];
  const cashbackMap = await getPushCashbackByOrderIds(
    restaurantId,
    rows.map((o) => o.id)
  );

  return rows.map((o) => ({
    id: o.id,
    order_no: String(o.order_no),
    table_id: o.table_id,
    table_label: o.dining_tables?.label || "Takeaway",
    source: o.source,
    status: o.status,
    customer_name: o.customer_name ?? null,
    customer_phone: o.customer_phone ?? null,
    note: o.note ?? null,
    subtotal: Number(o.subtotal),
    tax_total: Number(o.tax_total),
    discount_total: Number(o.discount_total),
    round_off: Number(o.round_off),
    grand_total: Number(o.grand_total),
    payment_status: o.payment_status,
    bill_number: o.bill_number ?? null,
    public_token: o.public_token ?? null,
    roundup_credit: o.roundup_credit != null ? Number(o.roundup_credit) : 0,
    push_cashback_credit: cashbackMap.get(o.id) || 0,
    wallet_redeemed: o.wallet_redeemed != null ? Number(o.wallet_redeemed) : 0,
    created_at: o.created_at,
    items: (o.order_items || []).map((i) => ({
      id: i.id,
      name_snapshot: i.name_snapshot,
      price_snapshot: Number(i.price_snapshot),
      qty: i.qty,
      modifiers_snapshot: i.modifiers_snapshot || [],
      item_note: i.item_note ?? null,
    })),
    payments: (o.payments || []).map((p) => ({
      id: p.id,
      order_id: p.order_id,
      restaurant_id: p.restaurant_id,
      method: p.method,
      amount: Number(p.amount),
      reference: p.reference ?? null,
      amount_received: p.amount_received != null ? Number(p.amount_received) : null,
      change_returned: p.change_returned != null ? Number(p.change_returned) : null,
      roundup_credit: p.roundup_credit != null ? Number(p.roundup_credit) : null,
      created_at: p.created_at,
    })),
  }));
}
