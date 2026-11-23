import { getSuperAdminMetrics } from "@/features/admin/queries";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { formatINR } from "@/lib/money";
import { calculateSubscriptionTax } from "@/lib/razorpay";
import { TrendingUp, ShoppingBag, Wallet, Receipt } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminRevenuePage() {
  const metrics = await getSuperAdminMetrics("30d");
  const tax = calculateSubscriptionTax(metrics.revenue.mrr);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Platform Revenue & GMV Analytics
        </h1>
        <p className="text-xs text-muted">
          Reconciled SaaS recurring subscription revenues, tenant GMV, and store credit liabilities.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Monthly Recurring Revenue</span>
            <div className="w-8 h-8 rounded-[6px] bg-[#EDF7F1] text-success flex items-center justify-center font-bold">
              ₹
            </div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-ink mt-2">
            {formatINR(metrics.revenue.mrr)}
          </p>
          <p className="text-xs text-muted mt-1">ARR: {formatINR(metrics.revenue.arr)}</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Platform GMV (This Month)</span>
            <div className="w-8 h-8 rounded-[6px] bg-[#F4EDE2] text-primary flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-ink mt-2">
            {formatINR(metrics.gmv.thisMonth)}
          </p>
          <p className="text-xs text-muted mt-1">{formatINR(metrics.gmv.today)} today</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Wallet Liability (Unredeemed)</span>
            <div className="w-8 h-8 rounded-[6px] bg-[#FEF7ED] text-warning flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-ink mt-2">
            {formatINR(metrics.growth.walletLiabilityTotal)}
          </p>
          <p className="text-xs text-muted mt-1">Total customer change rewards</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Average Revenue Per Cafe</span>
            <div className="w-8 h-8 rounded-[6px] bg-bg text-ink flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-ink mt-2">
            {formatINR(metrics.revenue.arpa)}
          </p>
          <p className="text-xs text-muted mt-1">Active subscriptions</p>
        </Card>
      </div>

      {/* GST Breakdown Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-primary" />
            SaaS B2B Invoicing GST Breakdown (18% Inclusive)
          </CardTitle>
          <CardDescription>
            Calculated Indian Goods and Services Tax breakdown for current active platform subscription volume.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-bg rounded-[8px] border border-line">
              <span className="text-muted block">Gross MRR (Inclusive)</span>
              <span className="font-bold text-ink text-base tabular-nums mt-0.5 block">
                {formatINR(tax.total)}
              </span>
            </div>
            <div className="p-3 bg-bg rounded-[8px] border border-line">
              <span className="text-muted block">Taxable Base (82%)</span>
              <span className="font-bold text-ink text-base tabular-nums mt-0.5 block">
                {formatINR(tax.base)}
              </span>
            </div>
            <div className="p-3 bg-bg rounded-[8px] border border-line">
              <span className="text-muted block">CGST (9%)</span>
              <span className="font-bold text-ink text-base tabular-nums mt-0.5 block">
                {formatINR(tax.cgst)}
              </span>
            </div>
            <div className="p-3 bg-bg rounded-[8px] border border-line">
              <span className="text-muted block">SGST (9%)</span>
              <span className="font-bold text-ink text-base tabular-nums mt-0.5 block">
                {formatINR(tax.sgst)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
