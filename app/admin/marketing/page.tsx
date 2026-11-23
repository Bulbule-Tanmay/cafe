import { getSuperAdminMetrics } from "@/features/admin/queries";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Bell, Smartphone, Send, Megaphone } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminMarketingPage() {
  const metrics = await getSuperAdminMetrics("30d");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Growth & Push Marketing
        </h1>
        <p className="text-xs text-muted">
          PWA adoption, Web Push subscriber metrics, and diner re-engagement channels.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Total Push Subscribers</span>
            <div className="w-8 h-8 rounded-[6px] bg-[#F4EDE2] text-primary flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold tabular-nums text-ink mt-2">
            {metrics.growth.pushSubscribersTotal}
          </p>
          <p className="text-xs text-muted mt-1">Active VAPID subscriptions</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Service Worker Cache</span>
            <div className="w-8 h-8 rounded-[6px] bg-[#EDF7F1] text-success flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-bold font-mono text-ink mt-2">v2 Active</p>
          <p className="text-xs text-muted mt-1">cryemic-static-v2</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Push Campaign Engine</span>
            <div className="w-8 h-8 rounded-[6px] bg-bg text-ink flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xl font-bold text-ink mt-2">Ready</p>
          <p className="text-xs text-muted mt-1">Web Push Protocol RFC 8291</p>
        </Card>
      </div>
    </div>
  );
}
