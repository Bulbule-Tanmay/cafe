"use client";

import { useState } from "react";
import Link from "next/link";
import { ScrollText, Search, Download, Eye, X, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AuditLogItem } from "../types";
import { exportAuditCsvAction } from "../actions";

interface AuditLogViewProps {
  initialLogs: AuditLogItem[];
  totalCount: number;
}

export function AuditLogView({ initialLogs, totalCount }: AuditLogViewProps) {
  const [logs, setLogs] = useState<AuditLogItem[]>(initialLogs);
  const [selectedMeta, setSelectedMeta] = useState<Record<string, unknown> | null>(null);
  const [actionFilter, setActionFilter] = useState("");
  const [exporting, setExporting] = useState(false);

  const filtered = logs.filter((l) => {
    if (!actionFilter) return true;
    return l.action.toLowerCase().includes(actionFilter.toLowerCase()) ||
      l.entity.toLowerCase().includes(actionFilter.toLowerCase()) ||
      (l.restaurant_name && l.restaurant_name.toLowerCase().includes(actionFilter.toLowerCase()));
  });

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await exportAuditCsvAction();
      if (!res.success || !res.data) {
        alert(res.error || "Failed to export audit CSV");
        return;
      }
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `cryemic_audit_log_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Export Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-[12px] border border-line shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            placeholder="Filter by action, entity, or cafe name..."
            className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-line bg-surface text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          disabled={exporting}
          className="h-9 gap-1.5 text-xs"
        >
          <Download className="w-3.5 h-3.5 text-muted" />
          <span>{exporting ? "Exporting..." : "Export Audit CSV"}</span>
        </Button>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Platform Audit Trail</CardTitle>
          <CardDescription>
            Immutable event records of all super-admin mutations, trial changes, and support impersonation sessions.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Timestamp (IST)</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Cafe</th>
                  <th className="px-5 py-3">Actor</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-muted">
                      No audit events match your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                      <td className="px-5 py-3 tabular-nums text-muted text-[11px]">
                        {new Date(log.created_at).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-3 font-bold text-ink">
                        <span className="font-mono bg-bg px-1.5 py-0.5 rounded border border-line text-[11px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-muted capitalize">{log.entity}</td>
                      <td className="px-5 py-3">
                        {log.restaurant_id ? (
                          <Link
                            href={`/admin/restaurants/${log.restaurant_id}`}
                            className="font-medium text-ink hover:text-primary transition-colors"
                          >
                            {log.restaurant_name || log.restaurant_id.slice(0, 8)}
                          </Link>
                        ) : (
                          <span className="text-muted">Platform</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-muted font-mono text-[11px]">
                        {log.user_id ? log.user_id.slice(0, 8) : "System"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedMeta(log.meta)}
                          className="h-7 text-[11px] gap-1 px-2"
                        >
                          <Eye className="w-3 h-3" />
                          JSON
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

      {/* JSON Metadata Diff Modal */}
      {selectedMeta && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in">
          <div className="w-full max-w-lg bg-surface border border-line rounded-[12px] shadow-2xl overflow-hidden flex flex-col">
            <div className="p-4 border-b border-line flex items-center justify-between bg-[#FAF7F2]">
              <span className="text-xs font-bold text-ink">Audit Event Metadata</span>
              <button
                type="button"
                onClick={() => setSelectedMeta(null)}
                className="p-1 rounded text-muted hover:text-ink hover:bg-bg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 max-h-96 overflow-y-auto font-mono text-xs text-ink bg-bg">
              <pre>{JSON.stringify(selectedMeta, null, 2)}</pre>
            </div>
            <div className="p-3 border-t border-line text-right">
              <Button type="button" size="sm" onClick={() => setSelectedMeta(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
