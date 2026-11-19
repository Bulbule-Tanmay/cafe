"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatINR } from "@/lib/money";
import { DateRangeKey, SalesReportData } from "../types";
import { exportReportToCSV } from "../utils/csv-exporter";
import {
  BarChart3,
  Calendar,
  Download,
  IndianRupee,
  ShoppingBag,
  TrendingUp,
  Receipt,
  QrCode,
  Banknote,
  UtensilsCrossed,
  Sparkles,
  Percent,
} from "lucide-react";

interface ReportsDashboardProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    gst_enabled: boolean;
    gst_rate: number;
  };
  initialData: SalesReportData;
}

export function ReportsDashboard({ restaurant, initialData }: ReportsDashboardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<SalesReportData>(initialData);
  const [activeRange, setActiveRange] = useState<DateRangeKey>(initialData.range);

  const handleRangeChange = (range: DateRangeKey) => {
    setActiveRange(range);
    startTransition(() => {
      router.push(`/${restaurant.slug}/dashboard/reports?range=${range}`);
    });
  };

  const handleExportCSV = () => {
    exportReportToCSV(restaurant.name, data);
  };

  const { metrics, dailyTrend, topItems, paymentSplit } = data;

  const upiPayment = paymentSplit.find((p) => p.method === "upi");
  const cashPayment = paymentSplit.find((p) => p.method === "cash");

  return (
    <div className="space-y-6">
      {/* Header & Range Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E7DFD3] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#1F1A17] font-display">
              Reports & Sales Analytics
            </h1>
            <p className="text-xs text-[#6F655C]">
              Real-time sales turnover, Indian GST tax summary, and dish popularity.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Range Selector */}
          <div className="flex items-center gap-1 border border-[#E7DFD3] rounded-xl p-1 bg-[#FAF7F2] text-xs">
            {(
              [
                { id: "today", label: "Today" },
                { id: "7d", label: "7 Days" },
                { id: "30d", label: "30 Days" },
                { id: "this_month", label: "This Month" },
                { id: "all", label: "All Time" },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                onClick={() => handleRangeChange(r.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition ${
                  activeRange === r.id
                    ? "bg-white text-[#1F1A17] shadow-xs"
                    : "text-[#6F655C] hover:text-[#1F1A17]"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-white text-xs font-bold text-[#1F1A17] transition shadow-xs"
          >
            <Download className="w-4 h-4 text-[#B8402A]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Hero KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#6F655C] block">Gross Revenue</span>
          <span className="text-2xl font-black text-[#1F1A17] font-display tabular-nums block">
            {formatINR(metrics.grossSales)}
          </span>
          <span className="text-[10px] text-[#6F655C] block">
            Net taxable + GST inclusive
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#6F655C] block">Completed Orders</span>
          <span className="text-2xl font-black text-[#1F1A17] font-display block">
            {metrics.ordersCount}
          </span>
          <span className="text-[10px] text-[#6F655C] block">
            Billed & paid orders
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#6F655C] block">Average Order Value (AOV)</span>
          <span className="text-2xl font-black text-[#B8402A] font-display tabular-nums block">
            {formatINR(metrics.averageOrderValue)}
          </span>
          <span className="text-[10px] text-[#6F655C] block">
            Average ticket size
          </span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-[#6F655C] block">Total GST Collected</span>
          <span className="text-2xl font-black text-emerald-800 font-display tabular-nums block">
            {formatINR(metrics.totalGst)}
          </span>
          <span className="text-[10px] text-emerald-700 block">
            CGST & SGST 50/50 split
          </span>
        </div>
      </div>

      {/* Two Column Insights: Payment Method Split & GST Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Split Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E7DFD3] pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#1F1A17] font-display">
                Payment Method Split
              </h2>
              <p className="text-xs text-[#6F655C]">
                Digital UPI vs Cash collection ratio
              </p>
            </div>
            <span className="text-xs font-extrabold text-[#1F1A17]">
              {paymentSplit.reduce((s, p) => s + p.count, 0)} payments
            </span>
          </div>

          {/* Visual Bar */}
          <div className="space-y-2">
            <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
              <div
                className="bg-purple-600 transition-all duration-500"
                style={{ width: `${upiPayment?.percentage || 0}%` }}
                title={`UPI: ${upiPayment?.percentage || 0}%`}
              />
              <div
                className="bg-emerald-600 transition-all duration-500"
                style={{ width: `${cashPayment?.percentage || 0}%` }}
                title={`Cash: ${cashPayment?.percentage || 0}%`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-purple-50/60 p-3 rounded-xl border border-purple-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 mb-1">
                  <QrCode className="w-3.5 h-3.5 text-purple-700" />
                  <span>UPI Payments</span>
                  <span className="ml-auto text-[10px] bg-purple-200 px-1.5 py-0.2 rounded font-bold">
                    {upiPayment?.percentage || 0}%
                  </span>
                </div>
                <span className="text-base font-black text-purple-950 font-display tabular-nums block">
                  {formatINR(upiPayment?.amount || 0)}
                </span>
                <span className="text-[10px] text-purple-700">
                  {upiPayment?.count || 0} transactions
                </span>
              </div>

              <div className="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 mb-1">
                  <Banknote className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Cash Payments</span>
                  <span className="ml-auto text-[10px] bg-emerald-200 px-1.5 py-0.2 rounded font-bold">
                    {cashPayment?.percentage || 0}%
                  </span>
                </div>
                <span className="text-base font-black text-emerald-950 font-display tabular-nums block">
                  {formatINR(cashPayment?.amount || 0)}
                </span>
                <span className="text-[10px] text-emerald-700">
                  {cashPayment?.count || 0} transactions
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* GST Tax Summary Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E7DFD3] pb-3">
            <div>
              <h2 className="text-sm font-bold text-[#1F1A17] font-display">
                GST Tax Summary Ledger
              </h2>
              <p className="text-xs text-[#6F655C]">
                Statutory tax breakdown (CGST + SGST 50/50 split)
              </p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              Rate: {restaurant.gst_rate}%
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-[#E7DFD3]/60">
              <span className="text-[#6F655C]">Taxable Turnover</span>
              <span className="font-bold text-[#1F1A17] tabular-nums">
                {formatINR(metrics.taxableSales)}
              </span>
            </div>

            <div className="flex justify-between py-1 border-b border-[#E7DFD3]/60">
              <span className="text-[#6F655C]">Central GST (CGST {restaurant.gst_rate / 2}%)</span>
              <span className="font-bold text-[#1F1A17] tabular-nums">
                {formatINR(metrics.cgstCollected)}
              </span>
            </div>

            <div className="flex justify-between py-1 border-b border-[#E7DFD3]/60">
              <span className="text-[#6F655C]">State GST (SGST {restaurant.gst_rate / 2}%)</span>
              <span className="font-bold text-[#1F1A17] tabular-nums">
                {formatINR(metrics.sgstCollected)}
              </span>
            </div>

            <div className="flex justify-between py-1.5 pt-2 border-t border-[#E7DFD3] font-bold text-sm text-[#1F1A17]">
              <span>Total GST Collected</span>
              <span className="text-emerald-700 tabular-nums">
                {formatINR(metrics.totalGst)}
              </span>
            </div>

            {metrics.totalDiscount > 0 && (
              <div className="flex justify-between text-[11px] text-slate-500 pt-1">
                <span>Discounts Offered</span>
                <span>-{formatINR(metrics.totalDiscount)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top 10 Selling Dishes Leaderboard */}
      <div className="bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-[#E7DFD3] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#1F1A17] font-display">
              Top Selling Dishes
            </h2>
            <p className="text-xs text-[#6F655C]">
              Most popular items ordered by guests across QR and POS.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#6F655C]">
            Top {topItems.length} items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E7DFD3] text-[#6F655C] font-semibold">
                <th className="py-2.5 px-3 w-12">Rank</th>
                <th className="py-2.5 px-3">Item Name</th>
                <th className="py-2.5 px-3 text-right">Units Sold</th>
                <th className="py-2.5 px-3 text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DFD3]">
              {topItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-[#6F655C]">
                    No sales data available for this date range.
                  </td>
                </tr>
              ) : (
                topItems.map((dish, idx) => (
                  <tr key={dish.name} className="hover:bg-[#FAF7F2]/50 transition">
                    <td className="py-2.5 px-3 font-mono font-bold text-[#6F655C]">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#1F1A17]">
                      {dish.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1F1A17]">
                      {dish.qty}
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-[#1F1A17] tabular-nums">
                      {formatINR(dish.revenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daily Sales Trend Table */}
      <div className="bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-[#1F1A17] font-display">
            Daily Sales Breakdown
          </h2>
          <p className="text-xs text-[#6F655C]">
            Day-by-day revenue, order volume, and average bill size.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E7DFD3] text-[#6F655C] font-semibold">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3 text-center">Orders</th>
                <th className="py-2.5 px-3 text-right">Taxable Turnover</th>
                <th className="py-2.5 px-3 text-right">GST</th>
                <th className="py-2.5 px-3 text-right">Gross Sales</th>
                <th className="py-2.5 px-3 text-right">Avg Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DFD3]">
              {dailyTrend.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#6F655C]">
                    No daily records found.
                  </td>
                </tr>
              ) : (
                dailyTrend.map((day) => (
                  <tr key={day.date} className="hover:bg-[#FAF7F2]/50 transition">
                    <td className="py-3 px-3 font-medium text-[#1F1A17]">
                      {new Date(day.date).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold">
                      {day.orders}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#6F655C]">
                      {formatINR(day.taxable)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-emerald-700 font-semibold">
                      {formatINR(day.gst)}
                    </td>
                    <td className="py-3 px-3 text-right font-black text-[#1F1A17] tabular-nums">
                      {formatINR(day.sales)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-[#6F655C] font-semibold">
                      {formatINR(day.aov)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
