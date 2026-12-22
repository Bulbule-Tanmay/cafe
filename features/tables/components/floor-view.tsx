"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { DiningTable } from "../types";
import { ActiveBillableOrder } from "@/features/billing/types";
import { CallWaiterTicket } from "@/features/orders/types";
import {
  LayoutGrid,
  Users,
  Clock,
  Receipt,
  Plus,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronRight,
  UtensilsCrossed,
  Bell,
  Search,
} from "lucide-react";

interface FloorViewProps {
  restaurantSlug: string;
  tables: DiningTable[];
  activeOrders: ActiveBillableOrder[];
  waiterCalls: CallWaiterTicket[];
}

export function FloorView({
  restaurantSlug,
  tables,
  activeOrders,
  waiterCalls,
}: FloorViewProps) {
  const [selectedTable, setSelectedTable] = useState<DiningTable | null>(null);
  const [filterState, setFilterState] = useState<"all" | "occupied" | "free" | "bill_pending">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Map active orders by table_id
  const ordersByTable = useMemo(() => {
    const map = new Map<string, ActiveBillableOrder>();
    for (const order of activeOrders) {
      if (order.table_id) {
        map.set(order.table_id, order);
      }
    }
    return map;
  }, [activeOrders]);

  // Set of tables with pending bill requests
  const billPendingTableIds = useMemo(() => {
    const set = new Set<string>();
    for (const call of waiterCalls) {
      if (call.type === "request_bill") {
        set.add(call.table_id);
      }
    }
    return set;
  }, [waiterCalls]);

  // Table status calculator
  const getTableStatus = (tableId: string): "free" | "occupied" | "bill_pending" => {
    if (billPendingTableIds.has(tableId)) return "bill_pending";
    if (ordersByTable.has(tableId)) return "occupied";
    return "free";
  };

  // Seated elapsed timer
  const formatSeatedTime = (createdAt?: string) => {
    if (!createdAt) return "";
    const elapsedMs = nowMs - new Date(createdAt).getTime();
    const mins = Math.floor(elapsedMs / (1000 * 60));
    if (mins < 1) return "Just seated";
    if (mins < 60) return `${mins}m seated`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m seated`;
  };

  // Filtered tables
  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      const status = getTableStatus(table.id);
      if (filterState !== "all" && status !== filterState) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          table.label.toLowerCase().includes(q) ||
          (table.section && table.section.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [tables, filterState, searchQuery, ordersByTable, billPendingTableIds]);

  // Summary counts
  const totalTables = tables.length;
  const occupiedCount = tables.filter((t) => ordersByTable.has(t.id)).length;
  const freeCount = totalTables - occupiedCount;
  const billPendingCount = tables.filter((t) => billPendingTableIds.has(t.id)).length;

  const currentActiveOrder = selectedTable ? ordersByTable.get(selectedTable.id) : null;

  return (
    <div className="space-y-6">
      {/* Top Header & Occupancy Stats */}
      <div className="bg-white p-5 rounded-2xl border border-[#d7e3d0] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#eef7e7] border border-[#d7e3d0] flex items-center justify-center text-[#167a00]">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0f1a0c] font-display">
                Floor & Table Occupancy
              </h1>
              <p className="text-xs text-[#3b4836]">
                Real-time table occupancy, running tickets, and seated duration.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/${restaurantSlug}/dashboard/pos`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New POS Order</span>
            </Link>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#d7e3d0]">
          <div className="bg-[#eef7e7] p-3 rounded-xl border border-[#d7e3d0]">
            <span className="text-[11px] font-bold text-[#3b4836] block">Total Tables</span>
            <span className="text-xl font-black text-[#0f1a0c] font-display">
              {totalTables}
            </span>
          </div>

          <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
            <span className="text-[11px] font-bold text-amber-800 block">Occupied / Dining</span>
            <span className="text-xl font-black text-amber-950 font-display">
              {occupiedCount}
            </span>
          </div>

          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
            <span className="text-[11px] font-bold text-emerald-800 block">Free / Vacant</span>
            <span className="text-xl font-black text-emerald-950 font-display">
              {freeCount}
            </span>
          </div>

          <div className="bg-blue-50 p-3 rounded-xl border border-blue-200">
            <span className="text-[11px] font-bold text-blue-800 block">Bill Pending</span>
            <span className="text-xl font-black text-blue-950 font-display">
              {billPendingCount}
            </span>
          </div>
        </div>

        {/* Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
            {(
              [
                { id: "all", label: `All (${totalTables})` },
                { id: "occupied", label: `Occupied (${occupiedCount})` },
                { id: "bill_pending", label: `Bill Requested (${billPendingCount})` },
                { id: "free", label: `Vacant (${freeCount})` },
              ] as const
            ).map((filter) => (
              <button
                key={filter.id}
                onClick={() => setFilterState(filter.id)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition ${
                  filterState === filter.id
                    ? "bg-[#0f1a0c] text-white shadow-xs"
                    : "bg-[#eef7e7] text-[#3b4836] hover:bg-slate-100 border border-[#d7e3d0]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#3b4836] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search table or section..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredTables.map((table) => {
          const status = getTableStatus(table.id);
          const activeOrder = ordersByTable.get(table.id);

          return (
            <button
              key={table.id}
              onClick={() => setSelectedTable(table)}
              className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between h-44 relative group shadow-xs ${
                status === "occupied"
                  ? "bg-amber-50/70 border-amber-300 hover:border-amber-500 hover:shadow-sm"
                  : status === "bill_pending"
                  ? "bg-blue-50/70 border-blue-400 ring-2 ring-blue-300 hover:shadow-sm"
                  : "bg-white border-[#d7e3d0] hover:border-slate-400 hover:shadow-xs"
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-black text-[#0f1a0c] font-display">
                    {table.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      status === "occupied"
                        ? "bg-amber-200 text-amber-900"
                        : status === "bill_pending"
                        ? "bg-blue-200 text-blue-900 animate-pulse"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {status === "occupied"
                      ? "Dining"
                      : status === "bill_pending"
                      ? "Bill Due"
                      : "Free"}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-[#3b4836]">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {table.seats} seats
                  </span>
                  {table.section && <span>• {table.section}</span>}
                </div>
              </div>

              {/* Status Specific Footer */}
              <div className="pt-2 border-t border-[#d7e3d0]/80">
                {activeOrder ? (
                  <div className="space-y-0.5">
                    <div className="flex justify-between items-baseline">
                      <span className="text-[10px] font-bold text-[#3b4836]">
                        {formatSeatedTime(activeOrder.created_at)}
                      </span>
                      <span className="text-xs font-black text-[#0f1a0c] tabular-nums">
                        {formatINR(activeOrder.grand_total)}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#3b4836] block truncate">
                      {activeOrder.items.length} item{activeOrder.items.length !== 1 ? "s" : ""}
                      {activeOrder.customer_name ? ` • ${activeOrder.customer_name}` : ""}
                    </span>
                  </div>
                ) : (
                  <span className="text-[11px] font-bold text-emerald-700 block">
                    + Tap to assign
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Table Detail Drawer / Modal */}
      {selectedTable && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#d7e3d0] space-y-5 animate-in fade-in zoom-in-95 duration-150 relative">
            <button
              onClick={() => setSelectedTable(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Table Header */}
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-[#0f1a0c] font-display">
                  {selectedTable.label}
                </h2>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    getTableStatus(selectedTable.id) === "occupied"
                      ? "bg-amber-100 text-amber-800"
                      : getTableStatus(selectedTable.id) === "bill_pending"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {getTableStatus(selectedTable.id) === "occupied"
                    ? "Occupied"
                    : getTableStatus(selectedTable.id) === "bill_pending"
                    ? "Bill Requested"
                    : "Vacant"}
                </span>
              </div>
              <p className="text-xs text-[#3b4836] mt-0.5">
                {selectedTable.seats} Seats {selectedTable.section ? `• ${selectedTable.section}` : ""}
              </p>
            </div>

            {/* Running Order Details if Occupied */}
            {currentActiveOrder ? (
              <div className="space-y-4">
                <div className="bg-[#eef7e7] p-3.5 rounded-xl border border-[#d7e3d0] space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#3b4836]">Active Order:</span>
                    <strong className="text-[#0f1a0c]">#{currentActiveOrder.order_no}</strong>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-[#3b4836]">Time Seated:</span>
                    <span className="font-semibold text-[#0f1a0c]">
                      {formatSeatedTime(currentActiveOrder.created_at)}
                    </span>
                  </div>
                  {currentActiveOrder.customer_name && (
                    <div className="flex justify-between text-xs">
                      <span className="text-[#3b4836]">Customer:</span>
                      <span className="font-semibold text-[#0f1a0c]">
                        {currentActiveOrder.customer_name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Items List */}
                <div className="border border-[#d7e3d0] rounded-xl p-3 max-h-48 overflow-y-auto space-y-2">
                  <span className="text-[11px] font-bold text-[#3b4836] uppercase block">
                    Ordered Dishes
                  </span>
                  <div className="divide-y divide-[#d7e3d0]/60">
                    {currentActiveOrder.items.map((item, idx) => (
                      <div key={item.id || idx} className="py-1.5 flex justify-between text-xs">
                        <div>
                          <span className="font-medium text-[#0f1a0c]">
                            {item.qty}× {item.name_snapshot}
                          </span>
                        </div>
                        <span className="font-bold text-[#0f1a0c] tabular-nums">
                          {formatINR(item.price_snapshot * item.qty)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-baseline pt-2 border-t border-[#d7e3d0] text-sm font-bold text-[#0f1a0c]">
                  <span>Total Amount</span>
                  <span className="text-base font-black text-[#167a00] font-display">
                    {formatINR(currentActiveOrder.grand_total)}
                  </span>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <Link
                    href={`/${restaurantSlug}/dashboard/pos?table=${selectedTable.id}`}
                    className="py-2.5 px-3 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#0f1a0c] hover:bg-slate-50 transition flex items-center justify-center gap-1.5 text-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Items</span>
                  </Link>

                  <Link
                    href={`/${restaurantSlug}/dashboard/billing`}
                    className="py-2.5 px-3 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs flex items-center justify-center gap-1.5 text-center"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Settle Bill</span>
                  </Link>
                </div>
              </div>
            ) : (
              /* Vacant Table Actions */
              <div className="space-y-4 py-2">
                <p className="text-xs text-[#3b4836]">
                  This table is currently clean and ready for guests.
                </p>

                <div className="space-y-2">
                  <Link
                    href={`/${restaurantSlug}/dashboard/pos?table=${selectedTable.id}`}
                    className="w-full py-3 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Seat Guests & Start Order (POS)</span>
                  </Link>

                  <Link
                    href={`/${restaurantSlug}/dashboard/qr`}
                    className="w-full py-2.5 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#0f1a0c] hover:bg-slate-50 transition flex items-center justify-center gap-1.5"
                  >
                    <span>View QR Code</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
