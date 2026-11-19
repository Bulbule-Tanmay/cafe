import { BillBreakdown } from "@/lib/money";

export type PaymentMethod = "cash" | "upi" | "other";

export interface PaymentEntry {
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface BillPaymentRecord {
  id: string;
  order_id: string;
  restaurant_id: string;
  method: PaymentMethod;
  amount: number;
  reference: string | null;
  created_at: string;
}

export interface OrderBillingItem {
  id: string;
  name_snapshot: string;
  price_snapshot: number;
  qty: number;
  modifiers_snapshot: Array<{
    group_name: string;
    name: string;
    extra_price: number;
  }>;
  item_note: string | null;
}

export interface ActiveBillableOrder {
  id: string;
  order_no: string;
  table_id: string | null;
  table_label: string;
  source: "qr" | "staff";
  status: string;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  subtotal: number;
  tax_total: number;
  discount_total: number;
  round_off: number;
  grand_total: number;
  payment_status: "unpaid" | "paid";
  bill_number: string | null;
  public_token?: string | null;
  created_at: string;
  items: OrderBillingItem[];
  payments?: BillPaymentRecord[];
}

export interface PrintableReceiptData {
  restaurant: {
    name: string;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    gstin: string | null;
    receipt_header: string | null;
    receipt_footer: string | null;
  };
  order: ActiveBillableOrder;
  billBreakdown: BillBreakdown;
  payments: PaymentEntry[];
  cashierName?: string;
}
