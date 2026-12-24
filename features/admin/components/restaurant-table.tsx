"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  Building2,
  Store,
  Clock,
  Download,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RestaurantListItem, PlanStatus } from "../types";
import { ExtendTrialDialog } from "./extend-trial-dialog";
import { ImpersonateDialog } from "./impersonate-dialog";
import { exportCafesCsvAction } from "../actions";

interface RestaurantTableProps {
  initialRestaurants: RestaurantListItem[];
  cities?: string[];
  totalCount?: number;
}

export function RestaurantTable({
  initialRestaurants,
  cities = [],
  totalCount: initialTotal,
}: RestaurantTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [healthFilter, setHealthFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Modals state
  const [extendModal, setExtendModal] = useState<{
    isOpen: boolean;
    id: string;
    name: string;
    trialEndsAt: string | null;
    activeUntil: string | null;
    defaultTarget: "trial" | "expiry";
  }>({
    isOpen: false,
    id: "",
    name: "",
    trialEndsAt: null,
    activeUntil: null,
    defaultTarget: "trial",
  });

  const [impersonateModal, setImpersonateModal] = useState<{
    isOpen: boolean;
    id: string;
    name: string;
    slug: string;
  }>({ isOpen: false, id: "", name: "", slug: "" });

  const [exporting, setExporting] = useState(false);

  // Filtered and paginated list
  const filtered = useMemo(() => {
    return initialRestaurants.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.slug.toLowerCase().includes(search.toLowerCase()) ||
        (item.city && item.city.toLowerCase().includes(search.toLowerCase())) ||
        (item.phone && item.phone.includes(search));

      const matchStatus = statusFilter === "all" || item.plan_status === statusFilter;
      const matchCity = cityFilter === "all" || item.city === cityFilter;
      const matchHealth = healthFilter === "all" || item.health?.status === healthFilter;

      return matchSearch && matchStatus && matchCity && matchHealth;
    });
  }, [initialRestaurants, search, statusFilter, cityFilter, healthFilter]);

  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const from = (page - 1) * pageSize;
    return filtered.slice(from, from + pageSize);
  }, [filtered, page, pageSize]);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await exportCafesCsvAction();
      if (!res.success || !res.data) {
        alert(res.error || "Failed to export CSV");
        return;
      }
      const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `cryemic_cafes_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Export failed:", err);
    } finally {
      setExporting(false);
    }
  };

  const getStatusBadge = (status: PlanStatus) => {
    switch (status) {
      case "active":
        return <Badge variant="success">Active</Badge>;
      case "trialing":
        return <Badge variant="warning">Trialing</Badge>;
      case "past_due":
        return <Badge variant="danger">Past Due</Badge>;
      case "expired":
        return <Badge variant="danger">Expired</Badge>;
      case "suspended":
        return <Badge variant="secondary">Suspended</Badge>;
      case "pending":
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const renderHealthScorePill = (health?: RestaurantListItem["health"]) => {
    if (!health) return null;
    const { score, status, reasons } = health;

    let badgeClass = "bg-[#EDF7F1] text-success border-[#A3D9B8]";
    if (status === "critical") {
      badgeClass = "bg-[#FDF2F2] text-danger border-[#F8C8C6]";
    } else if (status === "at_risk") {
      badgeClass = "bg-[#FEF7ED] text-[#C97A12] border-[#F9DEB5]";
    }

    return (
      <div className="group relative inline-block">
        <div
          className={`px-2 py-0.5 rounded-[4px] border text-[11px] font-bold tabular-nums flex items-center gap-1 cursor-default ${badgeClass}`}
        >
          {status === "healthy" ? (
            <CheckCircle2 className="w-3 h-3" />
          ) : (
            <AlertTriangle className="w-3 h-3" />
          )}
          <span>{score}</span>
        </div>

        {/* Hover diagnosis popover */}
        {reasons.length > 0 && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block z-50 w-56 p-2.5 bg-ink text-white rounded-[8px] shadow-xl text-[11px] leading-tight">
            <p className="font-bold border-b border-white/20 pb-1 mb-1">
              Health Diagnostics ({score}/100)
            </p>
            <ul className="space-y-1 list-disc pl-3 text-[10px] text-white/90">
              {reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Search & Multi-Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-surface p-3 sm:p-4 rounded-[12px] border border-line shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search cafes by name, slug, city, or phone..."
            className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-line bg-surface text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* City filter */}
          {cities.length > 0 && (
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setPage(1);
              }}
              className="h-9 px-2.5 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none"
            >
              <option value="all">All Cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}

          {/* Health status filter */}
          <select
            value={healthFilter}
            onChange={(e) => {
              setHealthFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none"
          >
            <option value="all">All Health Scores</option>
            <option value="healthy">Healthy (70+)</option>
            <option value="at_risk">At Risk (40-69)</option>
            <option value="critical">Critical (&lt;40)</option>
          </select>

          {/* CSV Export Button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={exporting}
            className="h-9 gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-muted" />
            <span>{exporting ? "Exporting..." : "Export CSV"}</span>
          </Button>
        </div>
      </div>

      {/* Plan Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {["all", "active", "trialing", "past_due", "expired", "suspended", "pending"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => {
              setStatusFilter(st);
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-[6px] font-medium capitalize transition-colors whitespace-nowrap ${
              statusFilter === st
                ? "bg-primary text-white font-bold shadow-2xs"
                : "bg-surface text-muted hover:text-ink border border-line"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Desktop Table View (Hidden on mobile < 768px) */}
      <div className="hidden md:block border border-line rounded-[12px] bg-surface overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#eef7e7] text-[11px] uppercase tracking-wider text-muted font-bold border-b border-line">
              <tr>
                <th className="px-4 py-3">Restaurant</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Health Score</th>
                <th className="px-4 py-3">7D Orders</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {paginatedItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-muted">
                    No restaurants match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedItems.map((r) => (
                  <tr key={r.id} className="hover:bg-[#eef7e7]/60 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-[6px] bg-bg border border-line flex items-center justify-center text-muted shrink-0">
                          <Store className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <Link
                            href={`/admin/restaurants/${r.id}`}
                            className="font-bold text-ink hover:text-primary transition-colors text-xs"
                          >
                            {r.name}
                          </Link>
                          <p className="text-[11px] text-muted">
                            {r.city || "No city"} · /{r.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">{getStatusBadge(r.plan_status)}</td>

                    <td className="px-4 py-3">{renderHealthScorePill(r.health)}</td>

                    <td className="px-4 py-3 font-semibold tabular-nums text-ink">
                      {r.orders_7d} <span className="text-[10px] text-muted font-normal">orders</span>
                    </td>

                    <td className="px-4 py-3 text-muted tabular-nums text-[11px]">
                      {r.last_order_at
                        ? new Date(r.last_order_at).toLocaleDateString("en-IN")
                        : "Never"}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setExtendModal({
                              isOpen: true,
                              id: r.id,
                              name: r.name,
                              trialEndsAt: r.trial_ends_at,
                              activeUntil: r.active_until,
                              defaultTarget: r.plan_status === "active" ? "expiry" : "trial",
                            })
                          }
                          className="h-7 text-[11px] px-2 gap-1"
                        >
                          <Clock className="w-3 h-3 text-warning" />
                          Extend
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setImpersonateModal({
                              isOpen: true,
                              id: r.id,
                              name: r.name,
                              slug: r.slug,
                            })
                          }
                          className="h-7 text-[11px] px-2 gap-1 text-danger hover:bg-[#FDF2F2]"
                        >
                          <ShieldAlert className="w-3 h-3" />
                          Support View
                        </Button>

                        <Link
                          href={`/admin/restaurants/${r.id}`}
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
      </div>

      {/* Mobile Card View (Rendered below 768px) */}
      <div className="md:hidden space-y-3">
        {paginatedItems.length === 0 ? (
          <div className="p-8 text-center text-xs text-muted bg-surface rounded-[12px] border border-line">
            No cafes match your filters.
          </div>
        ) : (
          paginatedItems.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-[12px] border border-line bg-surface shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/admin/restaurants/${r.id}`}
                    className="font-bold text-ink text-sm hover:text-primary transition-colors block"
                  >
                    {r.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {r.city || "No city"} · /{r.slug}
                  </p>
                </div>
                {getStatusBadge(r.plan_status)}
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-line/60">
                <div className="flex items-center gap-2">
                  <span className="text-muted">Health:</span>
                  {renderHealthScorePill(r.health)}
                </div>
                <div className="text-muted">
                  7D Orders: <span className="font-bold text-ink">{r.orders_7d}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1 border-t border-line/60">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setExtendModal({
                      isOpen: true,
                      id: r.id,
                      name: r.name,
                      trialEndsAt: r.trial_ends_at,
                      activeUntil: r.active_until,
                      defaultTarget: r.plan_status === "active" ? "expiry" : "trial",
                    })
                  }
                  className="h-8 text-xs flex-1"
                >
                  <Clock className="w-3.5 h-3.5 text-warning mr-1" />
                  Extend
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setImpersonateModal({
                      isOpen: true,
                      id: r.id,
                      name: r.name,
                      slug: r.slug,
                    })
                  }
                  className="h-8 text-xs flex-1 text-danger hover:bg-[#FDF2F2]"
                >
                  <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                  Support
                </Button>

                <Link
                  href={`/admin/restaurants/${r.id}`}
                  className="px-3 py-1.5 rounded-[6px] bg-bg border border-line text-xs font-semibold text-ink flex items-center gap-1"
                >
                  Detail
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between px-2 pt-2 text-xs text-muted">
        <div>
          Showing{" "}
          <span className="font-bold text-ink">
            {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}
          </span>{" "}
          to{" "}
          <span className="font-bold text-ink">
            {Math.min(filtered.length, page * pageSize)}
          </span>{" "}
          of <span className="font-bold text-ink">{filtered.length}</span> cafes
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="h-8 px-2"
          >
            <ChevronLeft className="w-3.5 h-3.5 mr-1" />
            Prev
          </Button>

          <span className="font-semibold text-ink px-1">
            Page {page} of {totalPages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="h-8 px-2"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {/* Modals */}
      <ExtendTrialDialog
        restaurantId={extendModal.id}
        restaurantName={extendModal.name}
        currentTrialEndsAt={extendModal.trialEndsAt}
        currentActiveUntil={extendModal.activeUntil}
        defaultTarget={extendModal.defaultTarget}
        isOpen={extendModal.isOpen}
        onClose={() => setExtendModal((prev) => ({ ...prev, isOpen: false }))}
        onSuccess={() => {
          // Trigger route refresh
          window.location.reload();
        }}
      />

      <ImpersonateDialog
        restaurantId={impersonateModal.id}
        restaurantName={impersonateModal.name}
        restaurantSlug={impersonateModal.slug}
        isOpen={impersonateModal.isOpen}
        onClose={() => setImpersonateModal((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
