"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { soundEffects } from "../utils/sound-effects";
import { updateOrderStatusAction, resolveWaiterCallAction } from "../actions";
import { OrderRecord, OrderStatus, CallWaiterTicket } from "../types";
import {
  Bell,
  BellOff,
  ChefHat,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Volume2,
  VolumeX,
  Phone,
  RefreshCw,
  Utensils,
  Receipt,
  Check,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface LiveOrdersBoardProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    currency: string;
    gst_enabled: boolean;
    gst_rate: number;
    prices_include_gst: boolean;
  };
  initialOrders: OrderRecord[];
  initialWaiterCalls: CallWaiterTicket[];
}

export function LiveOrdersBoard({
  restaurant,
  initialOrders,
  initialWaiterCalls,
}: LiveOrdersBoardProps) {
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [waiterCalls, setWaiterCalls] = useState<CallWaiterTicket[]>(initialWaiterCalls);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);

  // Reject modal state
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [customRejectReason, setCustomRejectReason] = useState("");

  // Elapsed time state to force re-render every 30 seconds for timers
  const [, setTimerTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimerTick((t) => t + 1);
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Sync soundEffects setting
  useEffect(() => {
    soundEffects.enabled = soundEnabled;
  }, [soundEnabled]);

  // Realtime Supabase channel
  useEffect(() => {
    const supabase = createClient();

    // Channel for orders
    const ordersChannel = supabase
      .channel(`live-orders-${restaurant.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `restaurant_id=eq.${restaurant.id}`,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (payload: any) => {
          void (async () => {
            if (payload.eventType === "INSERT") {
              const newOrder = payload.new as { id: string };
              // Fetch items and table label for complete display
              const { data: fullOrder } = await supabase
                .from("orders")
                .select(`
                  *,
                  dining_tables ( label ),
                  order_items ( * )
                `)
                .eq("id", newOrder.id)
                .single();

              if (fullOrder) {
                const formatted: OrderRecord = {
                  ...fullOrder,
                  subtotal: Number(fullOrder.subtotal),
                  tax_total: Number(fullOrder.tax_total),
                  discount_total: Number(fullOrder.discount_total),
                  round_off: Number(fullOrder.round_off),
                  grand_total: Number(fullOrder.grand_total),
                  table_label: fullOrder.dining_tables?.label || "Takeaway",
                  items: (fullOrder.order_items || []).map((i: Record<string, unknown> & { price_snapshot: number | string }) => ({
                    ...i,
                    price_snapshot: Number(i.price_snapshot),
                  })) as OrderRecord["items"],
                };

                setOrders((prev) => [formatted, ...prev.filter((o) => o.id !== formatted.id)]);
                // Play new order chime
                soundEffects.playNewOrderChime();
              }
            } else if (payload.eventType === "UPDATE") {
              const updated = payload.new as Record<string, unknown> & { id: string };
              setOrders((prev) =>
                prev.map((o) => {
                  if (o.id === updated.id) {
                    return {
                      ...o,
                      ...updated,
                      subtotal: Number(updated.subtotal ?? o.subtotal),
                      tax_total: Number(updated.tax_total ?? o.tax_total),
                      discount_total: Number(updated.discount_total ?? o.discount_total),
                      round_off: Number(updated.round_off ?? o.round_off),
                      grand_total: Number(updated.grand_total ?? o.grand_total),
                    };
                  }
                  return o;
                })
              );
            } else if (payload.eventType === "DELETE") {
              const deleted = payload.old as { id: string };
              setOrders((prev) => prev.filter((o) => o.id !== deleted.id));
            }
          })();
        }
      )
      .subscribe();

    // Channel for waiter calls
    const waiterChannel = supabase
      .channel(`waiter-calls-${restaurant.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "call_waiter_requests",
          filter: `restaurant_id=eq.${restaurant.id}`,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (payload: any) => {
          void (async () => {
            if (payload.eventType === "INSERT") {
              const inserted = payload.new as { id: string };
              const { data: ticket } = await supabase
                .from("call_waiter_requests")
                .select("*, dining_tables(label)")
                .eq("id", inserted.id)
                .single();

              if (ticket && ticket.status === "pending") {
                const formatted: CallWaiterTicket = {
                  id: ticket.id,
                  restaurant_id: ticket.restaurant_id,
                  table_id: ticket.table_id,
                  type: ticket.type,
                  status: ticket.status,
                  created_at: ticket.created_at,
                  table_label: ticket.dining_tables?.label || "Table",
                };
                setWaiterCalls((prev) => [formatted, ...prev.filter((w) => w.id !== formatted.id)]);
                soundEffects.playNewOrderChime();
              }
            } else if (payload.eventType === "UPDATE") {
              const updated = payload.new as { id: string; status?: string };
              if (updated.status !== "pending") {
                setWaiterCalls((prev) => prev.filter((w) => w.id !== updated.id));
              }
            }
          })();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(waiterChannel);
    };
  }, [restaurant.id]);

  // Handle status update
  const handleUpdateStatus = async (
    orderId: string,
    newStatus: OrderStatus,
    reason?: string
  ) => {
    setActionInProgress(orderId);

    // Optimistic UI update
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    soundEffects.playAcknowledgeBeep();

    await updateOrderStatusAction(restaurant.slug, {
      order_id: orderId,
      status: newStatus,
      rejection_reason: reason,
    });

    setActionInProgress(null);
  };

  // Handle Reject Submit
  const handleConfirmReject = async () => {
    if (!rejectingOrderId) return;
    const finalReason = customRejectReason.trim() || rejectReason || "Kitchen busy";
    await handleUpdateStatus(rejectingOrderId, "cancelled", finalReason);
    setRejectingOrderId(null);
    setRejectReason("");
    setCustomRejectReason("");
  };

  // Handle Resolve Waiter Call
  const handleResolveWaiter = async (ticketId: string) => {
    setWaiterCalls((prev) => prev.filter((w) => w.id !== ticketId));
    soundEffects.playAcknowledgeBeep();
    await resolveWaiterCallAction(restaurant.slug, ticketId);
  };

  // Calculate elapsed time formatted
  const formatElapsed = (createdAt: string) => {
    const elapsedMs = Date.now() - new Date(createdAt).getTime();
    const elapsedMinutes = Math.floor(elapsedMs / (1000 * 60));
    if (elapsedMinutes < 1) return "Just now";
    if (elapsedMinutes === 1) return "1m ago";
    if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;
    const hours = Math.floor(elapsedMinutes / 60);
    return `${hours}h ${elapsedMinutes % 60}m ago`;
  };

  // Group orders into columns
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === "pending"),
    [orders]
  );
  const preparingOrders = useMemo(
    () => orders.filter((o) => o.status === "accepted" || o.status === "preparing"),
    [orders]
  );
  const readyOrders = useMemo(
    () => orders.filter((o) => o.status === "ready"),
    [orders]
  );
  const servedOrders = useMemo(
    () => orders.filter((o) => o.status === "served"),
    [orders]
  );

  return (
    <div className="space-y-6">
      {/* Pending Waiter Calls Alert Bar */}
      {waiterCalls.length > 0 && (
        <div className="bg-amber-500/10 border-2 border-amber-500 rounded-2xl p-4 shadow-sm animate-pulse">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow">
                <Bell className="w-5 h-5 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-amber-950">
                  {waiterCalls.length} Table Assistance Request{waiterCalls.length > 1 ? "s" : ""}
                </h3>
                <div className="flex flex-wrap gap-2 mt-1">
                  {waiterCalls.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="inline-flex items-center gap-2 bg-white text-xs font-semibold px-2.5 py-1 rounded-lg border border-amber-300 shadow-xs"
                    >
                      <span className="font-bold text-[#1F1A17]">{ticket.table_label}:</span>
                      <span className="text-amber-800">
                        {ticket.type === "request_bill" ? "Bill Requested" : "Called Waiter"}
                      </span>
                      <button
                        onClick={() => handleResolveWaiter(ticket.id)}
                        className="ml-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold hover:bg-emerald-700 transition"
                      >
                        Done ✓
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Control Header & Sound Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E7DFD3] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1F1A17] font-display">
              Kitchen & Live Orders
            </h2>
            <p className="text-xs text-[#6F655C]">
              {orders.length} active order{orders.length !== 1 ? "s" : ""} on floor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Chime Toggle */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (!soundEnabled) {
                soundEffects.playAcknowledgeBeep();
              }
            }}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              soundEnabled
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-slate-100 border-slate-300 text-slate-600"
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-600" />
                <span>Audio Alert: ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400" />
                <span>Audio Muted</span>
              </>
            )}
          </button>

          <Link
            href={`/${restaurant.slug}/dashboard/pos`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs"
          >
            <span>Staff POS</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 4-Column Responsive Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* COLUMN 1: NEW / PENDING */}
        <div className="bg-[#FAF7F2]/60 rounded-2xl p-3 border border-[#E7DFD3] flex flex-col h-full min-h-[500px]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F1A17]">
                New Orders
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
              {pendingOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {pendingOrders.length === 0 ? (
              <div className="text-center py-12 text-[#6F655C] text-xs">
                No new orders waiting
              </div>
            ) : (
              pendingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onAccept={() => handleUpdateStatus(order.id, "preparing")}
                  onReject={() => setRejectingOrderId(order.id)}
                  isProcessing={actionInProgress === order.id}
                />
              ))
            )}
          </div>
        </div>

        {/* COLUMN 2: PREPARING */}
        <div className="bg-[#FAF7F2]/60 rounded-2xl p-3 border border-[#E7DFD3] flex flex-col h-full min-h-[500px]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F1A17]">
                Preparing
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {preparingOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {preparingOrders.length === 0 ? (
              <div className="text-center py-12 text-[#6F655C] text-xs">
                Kitchen is all caught up!
              </div>
            ) : (
              preparingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onMarkReady={() => handleUpdateStatus(order.id, "ready")}
                  isProcessing={actionInProgress === order.id}
                />
              ))
            )}
          </div>
        </div>

        {/* COLUMN 3: READY TO SERVE */}
        <div className="bg-[#FAF7F2]/60 rounded-2xl p-3 border border-[#E7DFD3] flex flex-col h-full min-h-[500px]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F1A17]">
                Ready to Serve
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              {readyOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {readyOrders.length === 0 ? (
              <div className="text-center py-12 text-[#6F655C] text-xs">
                No orders waiting on pickup
              </div>
            ) : (
              readyOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onMarkServed={() => handleUpdateStatus(order.id, "served")}
                  isProcessing={actionInProgress === order.id}
                />
              ))
            )}
          </div>
        </div>

        {/* COLUMN 4: SERVED / UNPAID */}
        <div className="bg-[#FAF7F2]/60 rounded-2xl p-3 border border-[#E7DFD3] flex flex-col h-full min-h-[500px]">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1F1A17]">
                Served / Bill Due
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {servedOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {servedOrders.length === 0 ? (
              <div className="text-center py-12 text-[#6F655C] text-xs">
                No unpaid served tables
              </div>
            ) : (
              servedOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onComplete={() => handleUpdateStatus(order.id, "completed")}
                  restaurantSlug={restaurant.slug}
                  isProcessing={actionInProgress === order.id}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Reject Order Modal */}
      {rejectingOrderId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#E7DFD3] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-rose-950 font-display">
                Reject Order #{orders.find((o) => o.id === rejectingOrderId)?.order_no}
              </h3>
              <button
                onClick={() => setRejectingOrderId(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#6F655C]">
              Select a reason to let the customer know why their order could not be fulfilled:
            </p>

            <div className="space-y-2">
              {[
                "Item out of stock",
                "Kitchen closing soon",
                "Table payment dispute",
                "Duplicate order submitted",
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => {
                    setRejectReason(reason);
                    setCustomRejectReason("");
                  }}
                  className={`w-full text-left text-xs font-medium px-3 py-2.5 rounded-xl border transition ${
                    rejectReason === reason
                      ? "bg-rose-50 border-rose-400 text-rose-900 font-bold"
                      : "bg-[#FAF7F2] border-[#E7DFD3] text-[#1F1A17] hover:bg-slate-50"
                  }`}
                >
                  {reason}
                </button>
              ))}

              <input
                type="text"
                value={customRejectReason}
                onChange={(e) => {
                  setCustomRejectReason(e.target.value);
                  setRejectReason("");
                }}
                placeholder="Or type custom reason..."
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8402A]"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingOrderId(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#E7DFD3] text-xs font-bold text-[#6F655C] hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition shadow-xs"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface OrderCardProps {
  order: OrderRecord;
  currency: string;
  formatElapsed: (time: string) => string;
  onAccept?: () => void;
  onReject?: () => void;
  onMarkReady?: () => void;
  onMarkServed?: () => void;
  onComplete?: () => void;
  restaurantSlug?: string;
  isProcessing?: boolean;
}

function OrderCard({
  order,
  formatElapsed,
  onAccept,
  onReject,
  onMarkReady,
  onMarkServed,
  onComplete,
  restaurantSlug,
  isProcessing,
}: OrderCardProps) {
  const elapsedText = formatElapsed(order.created_at);

  return (
    <div className="bg-white rounded-xl p-3.5 border border-[#E7DFD3] shadow-xs hover:shadow-sm transition flex flex-col justify-between">
      <div>
        {/* Card Header: Table + Order # + Source + Timer */}
        <div className="flex items-start justify-between gap-2 mb-2 pb-2 border-b border-[#E7DFD3]/80">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-[#1F1A17] font-display">
                {order.table_label || "Table"}
              </span>
              <span className="text-[11px] font-bold text-[#6F655C]">
                #{order.order_no}
              </span>
            </div>
            {order.customer_name && (
              <span className="text-[10px] text-[#6F655C] block">
                {order.customer_name}
                {order.customer_phone ? ` (${order.customer_phone})` : ""}
              </span>
            )}
          </div>

          <div className="text-right flex flex-col items-end">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6F655C]">
              <Clock className="w-3 h-3" />
              {elapsedText}
            </span>
            <span
              className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded mt-0.5 ${
                order.source === "qr"
                  ? "bg-purple-50 text-purple-700 border border-purple-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {order.source}
            </span>
          </div>
        </div>

        {/* Order Items */}
        <div className="space-y-1.5 mb-3">
          {order.items?.map((item, idx) => (
            <div key={item.id || idx} className="text-xs">
              <div className="flex items-baseline justify-between font-medium text-[#1F1A17]">
                <span>
                  <strong className="text-[#B8402A] mr-1.5">{item.qty}×</strong>
                  {item.name_snapshot}
                </span>
              </div>

              {item.modifiers_snapshot && item.modifiers_snapshot.length > 0 && (
                <div className="text-[10px] text-[#6F655C] pl-4">
                  {item.modifiers_snapshot.map((m) => m.name).join(", ")}
                </div>
              )}

              {item.item_note && (
                <div className="text-[10px] text-amber-800 italic pl-4 font-semibold">
                  &quot;{item.item_note}&quot;
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Order-level note */}
        {order.note && (
          <div className="bg-amber-50 text-amber-900 border border-amber-200 rounded-lg p-2 text-[11px] font-semibold mb-3">
            Note: {order.note}
          </div>
        )}
      </div>

      {/* Card Footer: Total + Action Buttons */}
      <div className="pt-2 border-t border-[#E7DFD3] flex items-center justify-between gap-2">
        <div>
          <span className="text-[10px] text-[#6F655C] block">Total</span>
          <span className="text-xs font-black text-[#1F1A17]">
            {formatINR(order.grand_total)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Pending Actions */}
          {onAccept && (
            <>
              <button
                type="button"
                onClick={onReject}
                disabled={isProcessing}
                className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 transition disabled:opacity-50"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={onAccept}
                disabled={isProcessing}
                className="px-3 py-1.5 rounded-lg bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs disabled:opacity-50"
              >
                Accept
              </button>
            </>
          )}

          {/* Preparing Actions */}
          {onMarkReady && (
            <button
              type="button"
              onClick={onMarkReady}
              disabled={isProcessing}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition shadow-xs disabled:opacity-50"
            >
              Mark Ready
            </button>
          )}

          {/* Ready Actions */}
          {onMarkServed && (
            <button
              type="button"
              onClick={onMarkServed}
              disabled={isProcessing}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-xs disabled:opacity-50"
            >
              Mark Served
            </button>
          )}

          {/* Served Actions: POS Settle or Complete */}
          {onComplete && restaurantSlug && (
            <div className="flex items-center gap-1">
              <Link
                href={`/${restaurantSlug}/dashboard/pos?table=${order.table_id || ""}`}
                className="px-2.5 py-1.5 rounded-lg border border-[#E7DFD3] bg-[#FAF7F2] text-[#1F1A17] text-[11px] font-bold hover:bg-white transition"
              >
                POS Bill
              </Link>
              <button
                type="button"
                onClick={onComplete}
                disabled={isProcessing}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 transition disabled:opacity-50"
              >
                Complete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
