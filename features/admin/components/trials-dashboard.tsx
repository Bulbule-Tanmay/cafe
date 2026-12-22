"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Clock, ShieldCheck, AlertTriangle, ArrowRight, Phone, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExtendTrialDialog } from "./extend-trial-dialog";

interface TrialItem {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  city: string | null;
  trial_started_at: string | null;
  trial_ends_at: string;
  days_left: number;
  mandate_status: string;
  claim_hash_present: boolean;
}

interface TrialsDashboardProps {
  initialTrials: TrialItem[];
}

export function TrialsDashboard({ initialTrials }: TrialsDashboardProps) {
  const [filter, setFilter] = useState<"all" | "ending_soon" | "missing_mandate">("all");
  const [extendModal, setExtendModal] = useState<{
    isOpen: boolean;
    id: string;
    name: string;
    trialEndsAt: string | null;
  }>({ isOpen: false, id: "", name: "", trialEndsAt: null });

  const filtered = useMemo(() => {
    return initialTrials.filter((t) => {
      if (filter === "ending_soon") return t.days_left <= 2;
      if (filter === "missing_mandate") return t.mandate_status !== "active";
      return true;
    });
  }, [initialTrials, filter]);

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 border-b border-line pb-2 text-xs">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors ${
            filter === "all" ? "bg-primary text-white" : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          All Active Trials ({initialTrials.length})
        </button>

        <button
          type="button"
          onClick={() => setFilter("ending_soon")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors flex items-center gap-1.5 ${
            filter === "ending_soon"
              ? "bg-warning text-white"
              : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Ending Soon (&lt;48h)
        </button>

        <button
          type="button"
          onClick={() => setFilter("missing_mandate")}
          className={`px-3 py-1.5 rounded-[6px] font-semibold transition-colors flex items-center gap-1.5 ${
            filter === "missing_mandate"
              ? "bg-danger text-white"
              : "text-muted hover:text-ink hover:bg-bg"
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-danger" />
          Missing Mandate
        </button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>7-Day Free Trial Monitor</CardTitle>
          <CardDescription>
            All cafes currently in 7-day free trial status with payment mandate verification.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#eef7e7] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Restaurant</th>
                  <th className="px-5 py-3">Days Remaining</th>
                  <th className="px-5 py-3">Trial Expiry Date</th>
                  <th className="px-5 py-3">Mandate Status</th>
                  <th className="px-5 py-3">Anti-Repeat Hash</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-muted">
                      No cafes found matching this trial filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((t) => (
                    <tr key={t.id} className="hover:bg-[#eef7e7]/60 transition-colors">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/restaurants/${t.id}`}
                          className="font-bold text-ink hover:text-primary transition-colors block"
                        >
                          {t.name}
                        </Link>
                        <p className="text-[11px] text-muted">
                          {t.city || "No city"} · /{t.slug}
                        </p>
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={`font-bold tabular-nums text-xs px-2 py-0.5 rounded-[4px] border ${
                            t.days_left <= 2
                              ? "bg-[#FEF7ED] text-warning border-warning/30"
                              : "bg-[#EDF7F1] text-success border-success/30"
                          }`}
                        >
                          {t.days_left > 0 ? `${t.days_left} days left` : "Expires today"}
                        </span>
                      </td>

                      <td className="px-5 py-3 tabular-nums text-muted">
                        {new Date(t.trial_ends_at).toLocaleDateString("en-IN")}
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={`font-semibold capitalize flex items-center gap-1 ${
                            t.mandate_status === "active"
                              ? "text-success"
                              : t.mandate_status === "failed"
                              ? "text-danger"
                              : "text-warning"
                          }`}
                        >
                          {t.mandate_status === "active" && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {t.mandate_status}
                        </span>
                      </td>

                      <td className="px-5 py-3">
                        {t.claim_hash_present ? (
                          <span className="text-success text-[11px] font-medium flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Protected
                          </span>
                        ) : (
                          <span className="text-muted text-[11px]">—</span>
                        )}
                      </td>

                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setExtendModal({
                                isOpen: true,
                                id: t.id,
                                name: t.name,
                                trialEndsAt: t.trial_ends_at,
                              })
                            }
                            className="h-7 text-[11px] gap-1"
                          >
                            <Clock className="w-3 h-3 text-warning" />
                            Extend
                          </Button>

                          <Link
                            href={`/admin/restaurants/${t.id}`}
                            className="p-1 text-muted hover:text-ink rounded hover:bg-bg"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </Link>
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

      <ExtendTrialDialog
        restaurantId={extendModal.id}
        restaurantName={extendModal.name}
        currentTrialEndsAt={extendModal.trialEndsAt}
        isOpen={extendModal.isOpen}
        onClose={() => setExtendModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={() => window.location.reload()}
      />
    </div>
  );
}
