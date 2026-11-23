"use client";

import { useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  CreditCard,
  Users,
  Store,
  Clock,
  Sparkles,
  ShoppingBag,
  Bell,
  Wallet,
  Activity,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { MetricCard } from "./metric-card";
import {
  MrrGrowthChart,
  TrialFunnelChart,
  DailyOrdersChart,
  CafeStatusBreakdown,
} from "./svg-charts";
import { CreateRestaurantDialog } from "./create-restaurant-dialog";
import type { SuperAdminMetrics } from "../types";
import { formatINR } from "@/lib/money";

interface OverviewDashboardProps {
  initialMetrics: SuperAdminMetrics;
}

export function OverviewDashboard({ initialMetrics }: OverviewDashboardProps) {
  const [dateRange, setDateRange] = useState<"today" | "7d" | "30d" | "90d">("30d");
  const metrics = initialMetrics;

  const urgentAlerts = [];
  if (metrics.cafes.past_due > 0) {
    urgentAlerts.push({
      text: `${metrics.cafes.past_due} cafe(s) have past due subscriptions requiring follow-up.`,
      href: "/admin/subscriptions",
      action: "View Failed Payments",
      variant: "danger",
    });
  }
  if (metrics.cafes.trialing > 0) {
    urgentAlerts.push({
      text: `${metrics.cafes.trialing} cafe(s) are currently in 7-day trial mode with autopay mandates.`,
      href: "/admin/trials",
      action: "Manage Trials",
      variant: "warning",
    });
  }

  return (
    <div className="space-y-6">
      {/* Page Header with Date Filter & Add Restaurant CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Platform Command Center
          </h1>
          <p className="text-xs text-muted">
            Live SaaS revenue, tenant health, automated trials, and platform GMV in IST.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Date range filter chips */}
          <div className="flex items-center bg-surface border border-line rounded-[8px] p-0.5 text-xs">
            {(["today", "7d", "30d", "90d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDateRange(r)}
                className={`px-2.5 py-1 rounded-[6px] font-medium uppercase text-[11px] transition-colors ${
                  dateRange === r
                    ? "bg-primary text-white font-bold"
                    : "text-muted hover:text-ink"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <CreateRestaurantDialog />
        </div>
      </div>

      {/* Urgent Operational Alerts */}
      {urgentAlerts.length > 0 && (
        <div className="space-y-2">
          {urgentAlerts.map((alt, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-[10px] border flex items-center justify-between text-xs gap-3 ${
                alt.variant === "danger"
                  ? "bg-[#FDF2F2] border-danger/40 text-danger"
                  : "bg-[#FEF7ED] border-warning/40 text-[#B45309]"
              }`}
            >
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{alt.text}</span>
              </div>
              <Link
                href={alt.href}
                className="font-bold underline flex items-center gap-1 hover:opacity-80 shrink-0"
              >
                {alt.action}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      )}

      {/* Primary KPI Grid (8 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. MRR */}
        <MetricCard
          label="Monthly Recurring Revenue"
          value={formatINR(metrics.revenue.mrr)}
          sub={`ARR: ${formatINR(metrics.revenue.arr)}`}
          icon={TrendingUp}
          trendPct={metrics.trends.mrrDeltaPct}
          trendLabel="vs last month"
          sparkline={metrics.charts.mrrOverTime.map((p) => p.value)}
          variant="default"
        />

        {/* 2. Paid & Trialing Cafes */}
        <MetricCard
          label="Active Subscriptions"
          value={metrics.cafes.active.toString()}
          sub={`${metrics.cafes.trialing} trialing · ${metrics.cafes.total} total`}
          icon={Store}
          trendPct={metrics.trends.ordersDeltaPct}
          trendLabel="active account growth"
          variant="default"
        />

        {/* 3. Trial-to-Paid Conversion */}
        <MetricCard
          label="Trial Conversion Rate"
          value={`${metrics.revenue.conversionRatePct.toFixed(1)}%`}
          sub={`${metrics.revenue.trialsConverted} converted of ${metrics.revenue.trialsEnded} trials`}
          icon={Sparkles}
          trendPct={metrics.trends.conversionDeltaPct}
          trendLabel="conversion rate delta"
          variant={metrics.revenue.conversionRatePct >= 50 ? "success" : "default"}
        />

        {/* 4. GMV (Gross Merchandise Value) */}
        <MetricCard
          label="Platform GMV (This Month)"
          value={formatINR(metrics.gmv.thisMonth)}
          sub={`${formatINR(metrics.gmv.today)} processed today`}
          icon={ShoppingBag}
          trendPct={metrics.trends.gmvDeltaPct}
          trendLabel="volume growth"
          variant="default"
        />

        {/* 5. Orders Processed */}
        <MetricCard
          label="Orders This Month"
          value={metrics.orders.thisMonth.toLocaleString("en-IN")}
          sub={`${metrics.orders.today} placed today`}
          icon={CreditCard}
          trendPct={metrics.trends.ordersDeltaPct}
          variant="default"
        />

        {/* 6. Push Subscribers */}
        <MetricCard
          label="Push Subscribers"
          value={metrics.growth.pushSubscribersTotal.toLocaleString("en-IN")}
          sub="Opted-in diners on mobile & web"
          icon={Bell}
          variant="default"
        />

        {/* 7. Round-Up Wallet Liability */}
        <MetricCard
          label="Total Wallet Liability"
          value={formatINR(metrics.growth.walletLiabilityTotal)}
          sub="Unredeemed change rewards across cafes"
          icon={Wallet}
          variant="default"
        />

        {/* 8. ARPA (Avg Revenue Per Account) */}
        <MetricCard
          label="Average Revenue Per Cafe"
          value={formatINR(metrics.revenue.arpa)}
          sub="Starter Plan ₹499/mo standard"
          icon={Activity}
          variant="default"
        />
      </div>

      {/* Charts Grid: MRR Growth & Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* MRR Time Series */}
        <div className="p-5 rounded-[12px] border border-line bg-surface shadow-xs">
          <MrrGrowthChart data={metrics.charts.mrrOverTime} />
        </div>

        {/* Trial Conversion Funnel */}
        <div className="p-5 rounded-[12px] border border-line bg-surface shadow-xs flex flex-col justify-between">
          <TrialFunnelChart funnel={metrics.charts.funnel} />
        </div>
      </div>

      {/* Orders Trend & Cafe Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Daily Orders Bar Chart */}
        <div className="p-5 rounded-[12px] border border-line bg-surface shadow-xs">
          <DailyOrdersChart data={metrics.charts.dailyOrders} />
        </div>

        {/* Cafe Status Breakdown */}
        <div className="p-5 rounded-[12px] border border-line bg-surface shadow-xs flex flex-col justify-between">
          <CafeStatusBreakdown cafes={metrics.cafes} />
        </div>
      </div>
    </div>
  );
}
