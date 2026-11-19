import Link from "next/link";
import { CreditCard, IndianRupee, ArrowLeft } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { getAllSubscriptionLogs } from "@/features/admin/queries";
import { formatINR } from "@/lib/money";

export default async function SubscriptionsAdminPage() {
  const logs = await getAllSubscriptionLogs();
  const totalCollected = logs.reduce((sum, item) => sum + (Number(item.amount_inr) || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Subscription Ledger
          </h1>
          <p className="text-xs text-muted">
            All manual off-platform payments collected across cafés.
          </p>
        </div>

        <div className="p-3 bg-surface border border-line rounded-[8px] flex items-center gap-3">
          <div className="w-8 h-8 rounded-[6px] bg-[#EDF7F1] text-success flex items-center justify-center font-bold">
            ₹
          </div>
          <div>
            <span className="text-[10px] text-muted uppercase font-bold tracking-wider block">
              Total Revenue Logged
            </span>
            <span className="text-lg font-bold text-ink tabular-nums leading-none">
              {formatINR(totalCollected)}
            </span>
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manual Payment Entries</CardTitle>
          <CardDescription>
            Chronological log of manual payments and plan extensions.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-muted font-medium border-b border-line uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Restaurant</th>
                  <th className="px-5 py-3">Date Paid</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Active Until Extended</th>
                  <th className="px-5 py-3">Reference / Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-muted">
                      No subscription payments logged yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-5 py-3 font-semibold text-ink">
                        {log.restaurant_name}
                      </td>
                      <td className="px-5 py-3 font-medium text-ink tabular-nums">
                        {log.paid_on || "N/A"}
                      </td>
                      <td className="px-5 py-3 font-bold text-ink tabular-nums">
                        {log.amount_inr ? formatINR(log.amount_inr) : "Free"}
                      </td>
                      <td className="px-5 py-3 tabular-nums text-muted">
                        {log.active_until_set
                          ? new Date(log.active_until_set).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>
                      <td className="px-5 py-3 text-muted">{log.note || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
