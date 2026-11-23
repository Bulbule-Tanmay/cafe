import { getPaginatedCafes, getAuditLogs } from "@/features/admin/queries";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ShieldAlert, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminSupportPage() {
  const [cafesResult, auditResult] = await Promise.all([
    getPaginatedCafes({ page: 1, pageSize: 20 }),
    getAuditLogs({ action: "support_impersonation_start", page: 1, pageSize: 10 }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Support & Assistance Desk
        </h1>
        <p className="text-xs text-muted">
          Super-admin tenant impersonation, support session tracking, and diagnostic assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Launch Support View */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-primary" />
              Launch Support Session
            </CardTitle>
            <CardDescription>
              Select any cafe to initiate a time-limited (2-hour) support view with mandatory audit reasoning.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 max-h-96 overflow-y-auto">
            {cafesResult.items.map((cafe) => (
              <div
                key={cafe.id}
                className="p-3 rounded-[8px] border border-line bg-surface hover:bg-bg transition-colors flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-ink">{cafe.name}</p>
                  <p className="text-[11px] text-muted">{cafe.city || "No city"} · /{cafe.slug}</p>
                </div>
                <Link
                  href={`/admin/restaurants/${cafe.id}`}
                  className="px-2.5 py-1 rounded-[6px] border border-line font-semibold text-primary hover:bg-surface flex items-center gap-1"
                >
                  Inspect
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Support Sessions Log */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted" />
              Recent Support Sessions
            </CardTitle>
            <CardDescription>
              Audit record of all super-admin impersonation sessions and justifications.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {auditResult.items.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">No support sessions logged yet.</p>
            ) : (
              auditResult.items.map((item) => (
                <div key={item.id} className="p-3 bg-bg rounded-[8px] border border-line text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink">
                      {item.restaurant_name || String((item.meta as Record<string, unknown>)?.slug || "Cafe")}
                    </span>
                    <span className="text-[10px] text-muted tabular-nums">
                      {new Date(item.created_at).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <p className="text-muted text-[11px]">
                    Reason: <span className="text-ink font-medium">&ldquo;{String((item.meta as Record<string, unknown>)?.reason || "Not specified")}&rdquo;</span>
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
