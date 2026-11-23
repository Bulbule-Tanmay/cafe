import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Settings, ShieldCheck, Key, CreditCard } from "lucide-react";
import { formatINR } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const supabase = createAdminClient();
  const { data: plans } = await supabase.from("plans").select("*");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Platform Configuration & Secrets
        </h1>
        <p className="text-xs text-muted">
          Global SaaS pricing read directly from database, API keys status, and system secrets.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dynamic Plan Pricing */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-primary" />
              SaaS Subscription Plans
            </CardTitle>
            <CardDescription>
              Live plan pricing read from the database <code>plans</code> table.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {plans?.map((plan) => (
              <div
                key={plan.id}
                className="p-3.5 rounded-[8px] border border-line bg-surface flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-ink">{plan.name}</p>
                  <p className="text-[11px] text-muted">Code: {plan.code} · Interval: {plan.interval}</p>
                </div>
                <div className="text-right">
                  <span className="text-base font-bold text-primary tabular-nums">
                    {formatINR(plan.price_inr)}
                  </span>
                  <span className="text-[10px] text-muted block">GST-inclusive</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* System Secrets & Keys Verification */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="w-4 h-4 text-primary" />
              Environment Secrets Status
            </CardTitle>
            <CardDescription>
              Validation of operational keys required for billing, webhooks, and push.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-line/40">
              <span className="text-muted">RAZORPAY_KEY_ID</span>
              <span className="font-semibold text-success">
                {process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
                  ? "Configured"
                  : "Missing"}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-line/40">
              <span className="text-muted">RAZORPAY_WEBHOOK_SECRET</span>
              <span className="font-semibold text-success">
                {process.env.RAZORPAY_WEBHOOK_SECRET ? "Configured" : "Missing"}
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-line/40">
              <span className="text-muted">CRON_SECRET</span>
              <span className="font-semibold text-success">
                {process.env.CRON_SECRET ? "Configured" : "Missing"}
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-muted">VAPID Push Keys (PWA)</span>
              <span className="font-semibold text-success">
                {process.env.VAPID_PRIVATE_KEY && process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
                  ? "Configured (V2)"
                  : "Missing"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
