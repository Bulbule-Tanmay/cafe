export type PlanStatus = "trial" | "active" | "expired" | "suspended";

export interface RestaurantListItem {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  phone: string | null;
  plan_status: PlanStatus;
  trial_ends_at: string;
  active_until: string | null;
  created_at: string;
  orders_this_month: number;
  last_order_at: string | null;
}

export interface RestaurantDetail {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  gstin: string | null;
  gst_enabled: boolean;
  gst_rate: number;
  prices_include_gst: boolean;
  upi_id: string | null;
  logo_url: string | null;
  cover_url: string | null;
  cuisine: string[];
  opening_hours: Record<string, string>;
  order_acceptance_mode: "manual" | "auto";
  receipt_header: string | null;
  receipt_footer: string | null;
  plan_status: PlanStatus;
  trial_ends_at: string;
  active_until: string | null;
  notes_internal: string | null;
  created_at: string;
  updated_at: string;
}

export interface SubscriptionLogEntry {
  id: string;
  restaurant_id: string;
  action: string;
  amount_inr: number | null;
  paid_on: string | null;
  active_until_set: string | null;
  note: string | null;
  created_by: string | null;
  created_at: string;
  restaurant_name?: string;
}

export interface PlatformStats {
  totalRestaurants: number;
  activeRestaurants: number;
  trialRestaurants: number;
  expiredRestaurants: number;
  suspendedRestaurants: number;
  expiringIn7Days: number;
  ordersToday: number;
  ordersThisMonth: number;
  totalRevenueRecordedINR: number;
}
