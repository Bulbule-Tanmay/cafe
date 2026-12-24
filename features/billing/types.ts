import { BillBreakdown } from "@/lib/money";

export type PaymentMethod = "cash" | "upi" | "wallet" | "other";

export interface PaymentEntry {
  method: PaymentMethod;
  amount: number;
  reference?: string;
  amount_received?: number;
  change_returned?: number;
  roundup_credit?: number;
}

export interface BillPaymentRecord {
  id: string;
  order_id: string;
  restaurant_id: string;
  method: PaymentMethod;
  amount: number;
  reference: string | null;
  amount_received?: number | null;
  change_returned?: number | null;
  roundup_credit?: number | null;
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
  roundup_credit?: number;
  push_cashback_credit?: number;
  wallet_redeemed?: number;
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

export interface WalletAccount {
  id: string;
  restaurant_id: string;
  customer_id: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export interface WalletTransaction {
  id: string;
  restaurant_id: string;
  wallet_id: string;
  customer_id: string;
  order_id: string | null;
  type: "roundup_credit" | "push_cashback" | "redeem" | "expiry" | "adjustment";
  amount: number;
  balance_after: number;
  expires_at: string | null;
  created_by: string | null;
  idempotency_key: string | null;
  notes: string | null;
  created_at: string;
}

export interface WalletLiabilityReport {
  total_liability: number;
  active_wallets: number;
  total_issued: number;
  total_redeemed: number;
  total_expired: number;
}
