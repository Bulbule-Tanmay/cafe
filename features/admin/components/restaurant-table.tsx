"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ExternalLink, ShieldCheck, ArrowRight, Building2, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RestaurantListItem, PlanStatus } from "../types";
import { impersonateRestaurantAction } from "../actions";

interface RestaurantTableProps {
  initialRestaurants: RestaurantListItem[];
}

export function RestaurantTable({ initialRestaurants }: RestaurantTableProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return initialRestaurants.filter((item) => {
      const matchSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.slug.toLowerCase().includes(search.toLowerCase()) ||
        (item.city && item.city.toLowerCase().includes(search.toLowerCase()));

      const matchStatus = statusFilter === "all" || item.plan_status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [initialRestaurants, search, statusFilter]);

  const getStatusBadge = (status: PlanStatus) => {
    switch (status) {
      case "active":
        return <Badge variant="success">Active</Badge>;
      case "trial":
        return <Badge variant="warning">Trial</Badge>;
      case "expired":
        return <Badge variant="danger">Expired</Badge>;
      case "suspended":
        return <Badge variant="secondary">Suspended</Badge>;
    }
  };

  const [nowMs] = useState(() => Date.now());

  const calculateDaysRemaining = (activeUntil: string | null, trialEndsAt: string) => {
    const target = activeUntil ? new Date(activeUntil) : new Date(trialEndsAt);
    const diffMs = target.getTime() - nowMs;
    const days = Math.ceil(diffMs / 86400000);

    if (days < 0) {
      return <span className="text-danger font-medium">Expired {Math.abs(days)}d ago</span>;
    }
    if (days <= 7) {
      return <span className="text-warning font-semibold">{days} days left</span>;
    }
    return <span className="text-muted tabular-nums">{days} days</span>;
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, slug, or city..."
            className="w-full h-9 pl-9 pr-3 rounded-[8px] border border-line bg-surface text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
          {["all", "active", "trial", "expired", "suspended"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-[6px] font-medium capitalize transition-colors ${
                statusFilter === st
                  ? "bg-primary text-white"
                  : "bg-surface text-muted hover:text-ink border border-line"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="border border-line rounded-[12px] bg-surface overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF7F2] text-xs uppercase tracking-wider text-muted font-medium border-b border-line">
              <tr>
                <th className="px-5 py-3">Restaurant</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Plan Validity</th>
                <th className="px-5 py-3">Orders (Month)</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted">
                    <Store className="w-8 h-8 mx-auto text-muted/60 mb-2" />
                    <p className="font-medium text-sm text-ink">No restaurants found</p>
                    <p className="text-xs text-muted mt-0.5">
                      {search ? "Try adjusting your search criteria" : "Add your first restaurant to get started"}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((rest) => (
                  <tr key={rest.id} className="hover:bg-[#FAF7F2]/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-medium text-ink flex items-center gap-2">
                        <span>{rest.name}</span>
                      </div>
                      <div className="text-xs text-muted font-mono mt-0.5">/{rest.slug}</div>
                    </td>

                    <td className="px-5 py-4 text-xs text-muted">
                      {rest.city ? `${rest.city}, ${rest.state || "IN"}` : "Not set"}
                    </td>

                    <td className="px-5 py-4">{getStatusBadge(rest.plan_status)}</td>

                    <td className="px-5 py-4 text-xs">
                      {calculateDaysRemaining(rest.active_until, rest.trial_ends_at)}
                    </td>

                    <td className="px-5 py-4 text-xs tabular-nums text-muted">
                      {rest.orders_this_month} orders
                    </td>

                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/admin/restaurants/${rest.id}`}
                        className="inline-flex items-center text-xs font-semibold text-primary hover:underline px-2 py-1"
                      >
                        Manage →
                      </Link>

                      <form
                        action={() => impersonateRestaurantAction(rest.id, rest.slug)}
                        className="inline-block"
                      >
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink px-2 py-1 rounded-[6px] border border-line hover:bg-bg transition-colors"
                          title="Support view-as"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                          View As
                        </button>
                      </form>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
