"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  AlertTriangle,
  Clock,
  CheckCircle,
  RefreshCw,
  Mail,
  Phone,
  ArrowRight,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SubscriptionQueueItem, FailedPaymentItem } from "../types";
import { retryFailedPaymentAction, sendTrialReminderAction } from "../actions";
import { formatINR } from "@/lib/money";

interface SubscriptionsViewProps {
  activeSubscriptions: SubscriptionQueueItem[];
  failedPayments: FailedPaymentItem[];
  upcomingCharges: SubscriptionQueueItem[];
  trialsEnding48h: SubscriptionQueueItem[];
}

export function SubscriptionsView({
  activeSubscriptions,
  failedPayments,
  upcomingCharges,
  trialsEnding48h,
}: SubscriptionsViewProps) {
  const [activeTab, setActiveTab] = useState<"active" | "failed" | "upcoming" | "trials">("active");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const handleRetryPayment = async (invoiceId: string) => {
    setActionLoadingId(invoiceId);
    setActionMessage(null);
    const res = await retryFailedPaymentAction(invoiceId);
    setActionLoadingId(null);
    if (res.success) {
      setActionMessage("Payment retry triggered and logged to audit.");
    } else {
      alert(res.error || "Failed to trigger retry.");
    }
  };

  const handleSendReminder = async (restaurantId: string) => {
    setActionLoadingId(restaurantId);
    setActionMessage(null);
    const res = await sendTrialReminderAction(restaurantId);
    setActionLoadingId(null);
    if (res.success) {
      setActionMessage("Courtesy reminder dispatched and logged to audit.");
    } else {
      alert(res.error || "Failed to dispatch reminder.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Action toast message */}
      {actionMessage && (
        <div className="p-3 bg-[#EDF7F1] border border-success/40 text-success text-xs font-semibold rounded-[8px] flex items-center justify-between animate-in fade-in">
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="text-success hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Navigation tabs */}
      <div className="flex items-center gap-1.5 border-b border-line pb-2 overflow-x-auto text-xs">
        <button
          type="button"
          onClick={() => setActiveTab("active")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors flex items-center gap-2 ${
            activeTab === "active"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          Active Subscriptions ({activeSubscriptions.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("failed")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors flex items-center gap-2 ${
            activeTab === "failed"
              ? "bg-danger text-white"
              : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-danger" />
          Failed Payments Queue ({failedPayments.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("upcoming")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors flex items-center gap-2 ${
            activeTab === "upcoming"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Upcoming Charges (7d) ({upcomingCharges.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("trials")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors flex items-center gap-2 ${
            activeTab === "trials"
              ? "bg-warning text-white"
              : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-warning" />
          Trials Ending &lt;48h ({trialsEnding48h.length})
        </button>
      </div>

      {/* Tab 1: Active Subscriptions */}
      {activeTab === "active" && (
        <Card>
          <CardHeader>
            <CardTitle>Active Recurring Subscriptions</CardTitle>
            <CardDescription>
              Live subscriptions synchronized with Razorpay Autopay mandates.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Restaurant</th>
                    <th className="px-5 py-3">Plan</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Mandate</th>
                    <th className="px-5 py-3">Next Billing Date</th>
                    <th className="px-5 py-3">Last Payment</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {activeSubscriptions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-8 text-center text-muted">
                        No active recurring subscriptions found.
                      </td>
                    </tr>
                  ) : (
                    activeSubscriptions.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                        <td className="px-5 py-3 font-bold text-ink">
                          <Link
                            href={`/admin/restaurants/${s.restaurant_id}`}
                            className="hover:text-primary transition-colors"
                          >
                            {s.restaurant_name}
                          </Link>
                        </td>
                        <td className="px-5 py-3">
                          <span className="font-semibold text-ink">{s.plan_name}</span>
                          <span className="text-muted block text-[11px]">
                            {formatINR(s.price_inr)}/mo
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <Badge variant={s.status === "active" ? "success" : "warning"}>
                            {s.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`font-semibold capitalize ${
                              s.mandate_status === "active"
                                ? "text-success"
                                : s.mandate_status === "failed"
                                ? "text-danger"
                                : "text-warning"
                            }`}
                          >
                            {s.mandate_status}
                          </span>
                        </td>
                        <td className="px-5 py-3 tabular-nums text-muted">
                          {s.current_period_end
                            ? new Date(s.current_period_end).toLocaleDateString("en-IN")
                            : "—"}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-muted">
                          {s.last_payment_at
                            ? new Date(s.last_payment_at).toLocaleDateString("en-IN")
                            : "None"}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/admin/restaurants/${s.restaurant_id}`}
                            className="text-primary hover:underline font-semibold"
                          >
                            Manage
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Failed Payments Queue */}
      {activeTab === "failed" && (
        <Card className="border-danger/30">
          <CardHeader className="bg-[#FDF2F2]/40">
            <CardTitle className="text-danger flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-danger" />
              Failed Payments Queue
            </CardTitle>
            <CardDescription>
              Autopay mandate charges that encountered bank rejections or insufficient funds.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Restaurant</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Failed At</th>
                    <th className="px-5 py-3">Reason</th>
                    <th className="px-5 py-3">Owner Contact</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {failedPayments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-8 text-center text-success font-semibold">
                        Zero failed payments! All accounts are in good standing.
                      </td>
                    </tr>
                  ) : (
                    failedPayments.map((f) => (
                      <tr key={f.id} className="hover:bg-[#FDF2F2]/30 transition-colors">
                        <td className="px-5 py-3 font-bold text-ink">
                          <Link
                            href={`/admin/restaurants/${f.restaurant_id}`}
                            className="hover:text-primary transition-colors"
                          >
                            {f.restaurant_name}
                          </Link>
                        </td>
                        <td className="px-5 py-3 font-bold text-danger tabular-nums">
                          {formatINR(f.amount_inr)}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-muted">
                          {new Date(f.failed_at).toLocaleDateString("en-IN")}
                        </td>
                        <td className="px-5 py-3 text-danger font-medium">{f.failure_reason}</td>
                        <td className="px-5 py-3 text-muted">
                          {f.owner_phone ? (
                            <a
                              href={`tel:${f.owner_phone}`}
                              className="text-ink font-semibold flex items-center gap-1 hover:text-primary"
                            >
                              <Phone className="w-3 h-3 text-muted" />
                              {f.owner_phone}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => handleRetryPayment(f.id)}
                              disabled={actionLoadingId === f.id}
                              className="h-7 text-[11px] gap-1"
                            >
                              {actionLoadingId === f.id && (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              )}
                              Retry Charge
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Upcoming Charges (7 Days) */}
      {activeTab === "upcoming" && (
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Autopay Charges (Next 7 Days)</CardTitle>
            <CardDescription>
              Subscriptions scheduled for automatic debit against active bank mandates.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Restaurant</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Scheduled Debit Date</th>
                    <th className="px-5 py-3">Mandate Status</th>
                    <th className="px-5 py-3 text-right">View</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {upcomingCharges.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-muted">
                        No subscription charges scheduled in the next 7 days.
                      </td>
                    </tr>
                  ) : (
                    upcomingCharges.map((u) => (
                      <tr key={u.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                        <td className="px-5 py-3 font-bold text-ink">{u.restaurant_name}</td>
                        <td className="px-5 py-3 font-bold text-ink tabular-nums">
                          {formatINR(u.price_inr)}
                        </td>
                        <td className="px-5 py-3 tabular-nums text-primary font-semibold">
                          {u.current_period_end
                            ? new Date(u.current_period_end).toLocaleDateString("en-IN")
                            : "—"}
                        </td>
                        <td className="px-5 py-3 capitalize font-medium text-success">
                          {u.mandate_status}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Link
                            href={`/admin/restaurants/${u.restaurant_id}`}
                            className="text-primary hover:underline font-semibold"
                          >
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Trials Ending in 48 Hours */}
      {activeTab === "trials" && (
        <Card className="border-warning/30">
          <CardHeader className="bg-[#FEF7ED]/40">
            <CardTitle className="text-[#B45309] flex items-center gap-2">
              <Clock className="w-4 h-4 text-warning" />
              Trials Ending in &lt;48 Hours
            </CardTitle>
            <CardDescription>
              Cafes whose 7-day free trial will end shortly and execute their first ₹499 mandate debit on Day 8.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F2] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Restaurant</th>
                    <th className="px-5 py-3">Trial Ends At</th>
                    <th className="px-5 py-3">Mandate Status</th>
                    <th className="px-5 py-3">Owner Contact</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {trialsEnding48h.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-muted">
                        No trials expiring in the next 48 hours.
                      </td>
                    </tr>
                  ) : (
                    trialsEnding48h.map((t) => (
                      <tr key={t.id} className="hover:bg-[#FEF7ED]/30 transition-colors">
                        <td className="px-5 py-3 font-bold text-ink">{t.restaurant_name}</td>
                        <td className="px-5 py-3 font-semibold text-warning tabular-nums">
                          {t.trial_ends_at
                            ? new Date(t.trial_ends_at).toLocaleDateString("en-IN")
                            : "—"}
                        </td>
                        <td className="px-5 py-3 capitalize font-medium text-ink">
                          {t.mandate_status}
                        </td>
                        <td className="px-5 py-3 text-muted">
                          {t.owner_phone ? (
                            <a
                              href={`tel:${t.owner_phone}`}
                              className="text-ink font-semibold flex items-center gap-1 hover:text-primary"
                            >
                              <Phone className="w-3 h-3 text-muted" />
                              {t.owner_phone}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleSendReminder(t.restaurant_id)}
                            disabled={actionLoadingId === t.restaurant_id}
                            className="h-7 text-[11px] gap-1"
                          >
                            <Mail className="w-3 h-3 text-primary" />
                            Send Reminder
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
