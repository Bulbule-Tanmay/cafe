export type OrderStatus =
  | "awaiting_confirmation"
  | "pending_payment"
  | "pending"
  | "accepted"
  | "preparing"
  | "ready"
  | "served"
  | "completed"
  | "cancelled";

export type OrderType = "dine_in" | "takeaway";

export type PaymentStatus = "unpaid" | "paid";

export type OrderSource = "qr" | "staff";

export interface OrderItemModifierSnapshot {
  group_name: string;
  name: string;
  extra_price: number;
}

export interface OrderItemRecord {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  name_snapshot: string;
  price_snapshot: number;
  qty: number;
  modifiers_snapshot: OrderItemModifierSnapshot[];
  item_note: string | null;
  status: "pending" | "preparing" | "ready" | "served" | "cancelled";
  created_at: string;
}

export interface OrderRecord {
  id: string;
  restaurant_id: string;
  table_id: string | null;
  order_no: string;
  source: OrderSource;
  status: OrderStatus;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  subtotal: number;
  tax_total: number;
  discount_total: number;
  round_off: number;
  grand_total: number;
  payment_status: PaymentStatus;
  bill_number: string | null;
  created_at: string;
  accepted_at: string | null;
  completed_at: string | null;
  table_label?: string;
  order_type?: OrderType;
  pickup_code?: string | null;
  pickup_estimated_at?: string | null;
  cancellation_deadline?: string | null;
  is_no_show?: boolean;
  no_show_at?: string | null;
  location_status?: "verified" | "outside" | "uncertain" | "not_checked";
  location_distance_m?: number | null;
  rejection_reason?: string | null;
  public_token?: string;
  items?: OrderItemRecord[];
}

export interface CallWaiterTicket {
  id: string;
  restaurant_id: string;
  table_id: string;
  table_label: string;
  type: "call_waiter" | "request_bill";
  status: "pending" | "acknowledged" | "resolved";
  created_at: string;
}

// Client Cart Types
export interface CartModifier {
  groupId: string;
  groupName: string;
  modifierId: string;
  name: string;
  extraPrice: number;
}

export interface CartItem {
  id: string; // unique cart line ID (item_id + modifier combination)
  menuItemId: string;
  name: string;
  basePrice: number;
  qty: number;
  isVeg: boolean;
  selectedModifiers: CartModifier[];
  itemNote: string;
}
