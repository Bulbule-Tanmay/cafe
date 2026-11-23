import { getAuditLogs } from "@/features/admin/queries";
import { AuditLogView } from "@/features/admin/components/audit-log-view";

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  const result = await getAuditLogs({ page: 1, pageSize: 100 });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Platform Audit Log
        </h1>
        <p className="text-xs text-muted">
          Complete, tamper-evident audit ledger capturing every administrative mutation, status transition, and support session.
        </p>
      </div>

      <AuditLogView initialLogs={result.items} totalCount={result.totalCount} />
    </div>
  );
}
