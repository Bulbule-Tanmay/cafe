"use client";

import { useState } from "react";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { OverviewDashboard } from "@/features/admin/components/overview-dashboard";
import { RestaurantTable } from "@/features/admin/components/restaurant-table";
import { SubscriptionsView } from "@/features/admin/components/subscriptions-view";
import { SystemHealthView } from "@/features/admin/components/system-health-view";
import type {
  SuperAdminMetrics,
  RestaurantListItem,
  SubscriptionQueueItem,
  FailedPaymentItem,
  SystemHealthData,
} from "@/features/admin/types";

export default function PreviewAdminPage() {
  const [activeTab, setActiveTab] = useState<"overview" | "cafes" | "subscriptions" | "health">("overview");

  const mockMetrics: SuperAdminMetrics = {
    cafes: {
      total: 48,
      active: 28,
      trialing: 12,
      past_due: 3,
      expired: 4,
      suspended: 1,
      pending: 0,
    },
    revenue: {
      mrr: 13972,
      arr: 167664,
      newMrr: 2994,
      churnedMrr: 1996,
      arpa: 499,
      trialsEnded: 35,
      trialsConverted: 28,
      conversionRatePct: 80.0,
    },
    orders: {
      today: 142,
      thisWeek: 980,
      thisMonth: 4120,
      total: 18450,
    },
    gmv: {
      today: 48200,
      thisWeek: 345000,
      thisMonth: 1420000,
      total: 6850000,
    },
    growth: {
      pushSubscribersTotal: 1240,
      pushNotificationsSent: 3420,
      walletLiabilityTotal: 8450,
    },
    charts: {
      mrrOverTime: [
        { date: "2026-06-01", label: "Jun '26", value: 3992 },
        { date: "2026-07-01", label: "Jul '26", value: 5988 },
        { date: "2026-08-01", label: "Aug '26", value: 7984 },
        { date: "2026-09-01", label: "Sep '26", value: 9980 },
        { date: "2026-10-01", label: "Oct '26", value: 11976 },
        { date: "2026-11-01", label: "Nov '26", value: 13972 },
      ],
      dailyOrders: [
        { date: "2026-11-01", label: "Nov 1", value: 110 },
        { date: "2026-11-05", label: "Nov 5", value: 125 },
        { date: "2026-11-10", label: "Nov 10", value: 140 },
        { date: "2026-11-15", label: "Nov 15", value: 132 },
        { date: "2026-11-20", label: "Nov 20", value: 155 },
        { date: "2026-11-23", label: "Nov 23", value: 142 },
      ],
      dailyGmv: [
        { date: "2026-11-01", label: "Nov 1", value: 38000 },
        { date: "2026-11-05", label: "Nov 5", value: 42000 },
        { date: "2026-11-10", label: "Nov 10", value: 49000 },
        { date: "2026-11-15", label: "Nov 15", value: 45000 },
        { date: "2026-11-20", label: "Nov 20", value: 52000 },
        { date: "2026-11-23", label: "Nov 23", value: 48200 },
      ],
      funnel: {
        signups: 48,
        trialStarts: 44,
        mandatesCreated: 40,
        paidConversions: 28,
      },
    },
    trends: {
      mrrDeltaPct: 16.7,
      ordersDeltaPct: 12.4,
      gmvDeltaPct: 14.8,
      conversionDeltaPct: 5.2,
    },
  };

  const mockCafes: RestaurantListItem[] = [
    {
      id: "rest-001",
      name: "Araku Artisan Coffee",
      slug: "araku-coffee",
      city: "Bengaluru",
      state: "Karnataka",
      phone: "+91 98450 12345",
      plan_status: "active",
      trial_started_at: "2026-10-01",
      trial_ends_at: "2026-10-08",
      active_until: "2026-12-08",
      created_at: "2026-10-01",
      orders_this_month: 420,
      orders_7d: 98,
      last_order_at: new Date(Date.now() - 3600000).toISOString(),
      push_subscribers_count: 142,
      menu_items_count: 36,
      failed_payments_count: 0,
      mandate_status: "active",
      health: {
        score: 100,
        status: "healthy",
        reasons: [],
      },
    },
    {
      id: "rest-002",
      name: "Blue Tokai Roasters",
      slug: "blue-tokai",
      city: "Mumbai",
      state: "Maharashtra",
      phone: "+91 98200 54321",
      plan_status: "trialing",
      trial_started_at: "2026-11-18",
      trial_ends_at: new Date(Date.now() + 2 * 86400000).toISOString(),
      active_until: null,
      created_at: "2026-11-18",
      orders_this_month: 64,
      orders_7d: 64,
      last_order_at: new Date(Date.now() - 7200000).toISOString(),
      push_subscribers_count: 38,
      menu_items_count: 24,
      failed_payments_count: 0,
      mandate_status: "active",
      health: {
        score: 90,
        status: "healthy",
        reasons: [],
      },
    },
    {
      id: "rest-003",
      name: "Third Wave Roastery",
      slug: "third-wave",
      city: "Pune",
      state: "Maharashtra",
      phone: "+91 97654 32109",
      plan_status: "past_due",
      trial_started_at: "2026-09-10",
      trial_ends_at: "2026-09-17",
      active_until: "2026-11-17",
      created_at: "2026-09-10",
      orders_this_month: 12,
      orders_7d: 2,
      last_order_at: new Date(Date.now() - 48 * 3600000).toISOString(),
      push_subscribers_count: 18,
      menu_items_count: 15,
      failed_payments_count: 1,
      mandate_status: "failed",
      health: {
        score: 35,
        status: "critical",
        reasons: [
          "1 failed subscription charge(s)",
          "Subscription is past due",
          "Low order volume (2 orders in 7 days)",
        ],
      },
    },
    {
      id: "rest-004",
      name: "Subko Specialty Bakehouse",
      slug: "subko-coffee",
      city: "Mumbai",
      state: "Maharashtra",
      phone: "+91 99300 88776",
      plan_status: "trialing",
      trial_started_at: "2026-11-21",
      trial_ends_at: new Date(Date.now() + 5 * 86400000).toISOString(),
      active_until: null,
      created_at: "2026-11-21",
      orders_this_month: 0,
      orders_7d: 0,
      last_order_at: null,
      push_subscribers_count: 0,
      menu_items_count: 2,
      failed_payments_count: 0,
      mandate_status: "active",
      health: {
        score: 50,
        status: "at_risk",
        reasons: [
          "Zero orders in the last 7 days",
          "No orders placed yet",
          "Incomplete menu (2 items)",
        ],
      },
    },
  ];

  const mockSubs: SubscriptionQueueItem[] = [
    {
      id: "sub-101",
      restaurant_id: "rest-001",
      restaurant_name: "Araku Artisan Coffee",
      restaurant_slug: "araku-coffee",
      owner_phone: "+91 98450 12345",
      plan_name: "Starter Plan",
      price_inr: 499,
      status: "active",
      mandate_status: "active",
      failure_count: 0,
      last_payment_at: "2026-11-08",
      current_period_end: "2026-12-08",
      trial_ends_at: null,
    },
    {
      id: "sub-102",
      restaurant_id: "rest-002",
      restaurant_name: "Blue Tokai Roasters",
      restaurant_slug: "blue-tokai",
      owner_phone: "+91 98200 54321",
      plan_name: "Starter Plan",
      price_inr: 499,
      status: "authenticated",
      mandate_status: "active",
      failure_count: 0,
      last_payment_at: null,
      current_period_end: "2026-11-25",
      trial_ends_at: new Date(Date.now() + 2 * 86400000).toISOString(),
    },
  ];

  const mockFailed: FailedPaymentItem[] = [
    {
      id: "inv-901",
      restaurant_id: "rest-003",
      restaurant_name: "Third Wave Roastery",
      restaurant_slug: "third-wave",
      owner_phone: "+91 97654 32109",
      amount_inr: 499,
      failed_at: new Date(Date.now() - 24 * 3600000).toISOString(),
      failure_reason: "Bank Mandate: Insufficient Funds",
      retry_count: 1,
      razorpay_payment_id: "pay_failed_test_901",
    },
  ];

  const mockHealth: SystemHealthData = {
    status: "healthy",
    dbLatencyMs: 24,
    dbStatus: "connected",
    webhooks: {
      status: "healthy",
      lastReceivedAt: new Date(Date.now() - 12 * 60000).toISOString(),
      failuresLast24h: 0,
      totalLast24h: 184,
    },
    crons: {
      autoLockLastRunAt: new Date(Date.now() - 42 * 60000).toISOString(),
      walletExpiryLastRunAt: "2026-11-23T00:00:00.000Z",
      campaignsLastRunAt: null,
    },
    pushService: {
      status: "operational",
      totalSubscribers: 1240,
      vapidConfigured: true,
    },
    sentry: {
      configured: true,
      dsnAvailable: true,
    },
    timestamp: new Date().toISOString(),
  };

  return (
    <AdminShell userEmail="founder@cryemic.in">
      <div className="space-y-4">
        {/* Preview Viewport Switcher */}
        <div className="bg-ink text-white p-2.5 rounded-[10px] flex items-center justify-between text-xs">
          <span className="font-bold">Super-Admin Preview Stage:</span>
          <div className="flex items-center gap-1.5">
            {(["overview", "cafes", "subscriptions", "health"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className={`px-3 py-1 rounded-[6px] capitalize font-semibold transition-colors ${
                  activeTab === t ? "bg-primary text-white" : "bg-white/10 hover:bg-white/20 text-white/80"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {activeTab === "overview" && <OverviewDashboard initialMetrics={mockMetrics} />}
        {activeTab === "cafes" && (
          <RestaurantTable
            initialRestaurants={mockCafes}
            cities={["Bengaluru", "Mumbai", "Pune"]}
            totalCount={4}
          />
        )}
        {activeTab === "subscriptions" && (
          <SubscriptionsView
            activeSubscriptions={mockSubs}
            failedPayments={mockFailed}
            upcomingCharges={mockSubs}
            trialsEnding48h={mockSubs}
          />
        )}
        {activeTab === "health" && <SystemHealthView health={mockHealth} />}
      </div>
    </AdminShell>
  );
}
