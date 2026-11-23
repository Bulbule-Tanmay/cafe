import type { PlanStatus as CorePlanStatus } from "@/lib/auth";

export type PlanStatus = CorePlanStatus;

export interface CafeHealthScore {
  score: number; // 0 - 100
  status: "healthy" | "at_risk" | "critical";
  reasons: string[];
}

export interface RestaurantListItem {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  phone: string | null;
  plan_status: PlanStatus;
  trial_started_at: string | null;
  trial_ends_at: string | null;
  active_until: string | null;
  created_at: string;
  orders_this_month: number;
  orders_7d: number;
  last_order_at: string | null;
  push_subscribers_count: number;
  menu_items_count: number;
  failed_payments_count: number;
  mandate_status: "active" | "pending" | "failed" | "none";
  health: CafeHealthScore;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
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
  roundup_enabled?: boolean;
  roundup_max_inr?: number;
  roundup_expiry_days?: number;
  roundup_daily_limit_per_phone?: number;
  plan_status: PlanStatus;
  trial_started_at?: string | null;
  trial_ends_at: string | null;
  active_until: string | null;
  notes_internal: string | null;
  created_at: string;
  updated_at: string;
  // Computed extra stats
  stats?: {
    orders_7d: number;
    orders_30d: number;
    orders_all_time: number;
    gmv_30d: number;
    push_subscribers: number;
    wallet_liability: number;
    menu_items_count: number;
    mandate_status: string;
  };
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

export interface TimeSeriesPoint {
  date: string;
  label: string;
  value: number;
  secondaryValue?: number;
}

export interface SuperAdminMetrics {
  cafes: {
    total: number;
    active: number;
    trialing: number;
    past_due: number;
    expired: number;
    suspended: number;
    pending: number;
  };
  revenue: {
    mrr: number;
    arr: number;
    newMrr: number;
    churnedMrr: number;
    arpa: number;
    trialsEnded: number;
    trialsConverted: number;
    conversionRatePct: number;
  };
  orders: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    total: number;
  };
  gmv: {
    today: number;
    thisWeek: number;
    thisMonth: number;
    total: number;
  };
  growth: {
    pushSubscribersTotal: number;
    pushNotificationsSent: number;
    walletLiabilityTotal: number;
  };
  charts: {
    mrrOverTime: TimeSeriesPoint[];
    dailyOrders: TimeSeriesPoint[];
    dailyGmv: TimeSeriesPoint[];
    funnel: {
      signups: number;
      trialStarts: number;
      mandatesCreated: number;
      paidConversions: number;
    };
  };
  trends: {
    mrrDeltaPct: number;
    ordersDeltaPct: number;
    gmvDeltaPct: number;
    conversionDeltaPct: number;
  };
}

export interface SubscriptionQueueItem {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_slug: string;
  owner_email?: string;
  owner_phone?: string;
  plan_name: string;
  price_inr: number;
  status: string;
  mandate_status: string;
  failure_count: number;
  last_payment_at: string | null;
  current_period_end: string | null;
  trial_ends_at: string | null;
}

export interface FailedPaymentItem {
  id: string;
  restaurant_id: string;
  restaurant_name: string;
  restaurant_slug: string;
  owner_email?: string;
  owner_phone?: string;
  amount_inr: number;
  failed_at: string;
  failure_reason: string;
  retry_count: number;
  razorpay_payment_id?: string;
}

export interface SystemHealthData {
  status: "healthy" | "degraded" | "critical";
  dbLatencyMs: number;
  dbStatus: "connected" | "error";
  webhooks: {
    status: "healthy" | "delayed" | "failing";
    lastReceivedAt: string | null;
    failuresLast24h: number;
    totalLast24h: number;
  };
  crons: {
    autoLockLastRunAt: string | null;
    walletExpiryLastRunAt: string | null;
    campaignsLastRunAt: string | null;
  };
  pushService: {
    status: "operational" | "warning";
    totalSubscribers: number;
    vapidConfigured: boolean;
  };
  sentry: {
    configured: boolean;
    dsnAvailable: boolean;
  };
  timestamp: string;
}

export interface AuditLogItem {
  id: string;
  restaurant_id: string | null;
  restaurant_name?: string | null;
  restaurant_slug?: string | null;
  user_id: string | null;
  user_email?: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  meta: Record<string, unknown>;
  created_at: string;
}

export interface GlobalSearchResult {
  cafes: Array<{ id: string; name: string; slug: string; city: string | null; plan_status: PlanStatus }>;
  invoices: Array<{ id: string; invoice_number: string; amount_inr: number; restaurant_name: string; date: string }>;
  users: Array<{ id: string; email: string; role: string; restaurant_name: string | null }>;
}
