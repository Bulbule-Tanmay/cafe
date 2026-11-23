import { getSystemHealthData } from "@/features/admin/queries";
import { SystemHealthView } from "@/features/admin/components/system-health-view";

export const dynamic = "force-dynamic";

export default async function AdminHealthPage() {
  const health = await getSystemHealthData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          System Health & Observability
        </h1>
        <p className="text-xs text-muted">
          Real-time diagnostics across database connectivity, Razorpay webhook ingest, cron schedules, and push services.
        </p>
      </div>

      <SystemHealthView health={health} />
    </div>
  );
}
