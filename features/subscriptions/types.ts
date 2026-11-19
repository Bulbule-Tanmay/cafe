export type SubscriptionStatus =
  | "created"
  | "authenticated"
  | "active"
  | "pending"
  | "halted"
  | "cancelled"
  | "completed"
  | "expired";

export interface PlanRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  price_inr: number;
  razorpay_plan_id: string | null;
  interval: "monthly" | "yearly";
  active: boolean;
}

export interface SubscriptionRecord {
  id: string;
  restaurant_id: string;
  plan_id: string;
  razorpay_subscription_id: string;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  last_payment_at: string | null;
  failure_count: number;
  created_at: string;
  updated_at: string;
  plan?: PlanRecord;
}

export interface PlatformInvoiceRecord {
  id: string;
  restaurant_id: string;
  subscription_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_invoice_id: string | null;
  amount: number;
  base_amount: number;
  gst_rate: number;
  cgst: number;
  sgst: number;
  invoice_no: string;
  pdf_url: string | null;
  status: "paid" | "refunded" | "failed";
  issued_at: string;
  created_at: string;
}

export interface RestaurantSubscriptionView {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    plan_status: "pending" | "active" | "past_due" | "expired" | "suspended";
    active_until: string | null;
  };
  subscription: SubscriptionRecord | null;
  availablePlans: PlanRecord[];
  invoices: PlatformInvoiceRecord[];
  entitlement: {
    canAccessPOS: boolean;
    canOrderViaQR: boolean;
    canBill: boolean;
    canAccessSetup: boolean;
    warningMessage?: string | null;
  };
}
