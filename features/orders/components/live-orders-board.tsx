"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { soundEffects } from "../utils/sound-effects";
import {
  updateOrderStatusAction,
  resolveWaiterCallAction,
  getLiveOrdersAction,
  toggleTakeawayStatusAction,
  markOrderNoShowAction,
  blockCustomerPhoneAction,
} from "../actions";
import { addItemsByStaffAction, removeOrderItemAction } from "../add-items-actions";
import { AddItemsDialog } from "./add-items-dialog";
import { isNewAddon } from "../utils/addons";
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
  ShoppingBag,
  UserX,
  AlertTriangle,
  ArrowUpDown,
  Tag,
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
    accepts_takeaway?: boolean;
  };
  initialOrders: OrderRecord[];
  initialWaiterCalls: CallWaiterTicket[];
  canRemoveItems?: boolean;
}

export function LiveOrdersBoard({
  restaurant,
  initialOrders,
  initialWaiterCalls,
  canRemoveItems = false,
}: LiveOrdersBoardProps) {
  const [addingTo, setAddingTo] = useState<OrderRecord | null>(null);
  // Item ids already on screen, to chime when food is added to an existing order
  const seenItemsRef = useRef<Map<string, Set<string>>>(
    new Map(initialOrders.map((o) => [o.id, new Set((o.items || []).map((i) => i.id))]))
  );
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [waiterCalls, setWaiterCalls] = useState<CallWaiterTicket[]>(initialWaiterCalls);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Takeaway controls & filter state
  const [orderTypeFilter, setOrderTypeFilter] = useState<"all" | "dine_in" | "takeaway">("all");
  const [sortByPickup, setSortByPickup] = useState(false);
  const [acceptsTakeaway, setAcceptsTakeaway] = useState(restaurant.accepts_takeaway ?? true);
  const [togglingTakeaway, setTogglingTakeaway] = useState(false);

  // Mobile single-column stage tab state (desktop still shows 2/4-col Kanban)
  const [mobileStage, setMobileStage] = useState<"pending" | "preparing" | "ready" | "served">(() => {
    if (initialOrders.some((o) => o.status === "pending")) return "pending";
    if (initialOrders.some((o) => o.status === "accepted" || o.status === "preparing")) return "preparing";
    if (initialOrders.some((o) => o.status === "ready")) return "ready";
    if (initialOrders.some((o) => o.status === "served")) return "served";
    return "pending";
  });

  // Block customer modal state
  const [blockingOrder, setBlockingOrder] = useState<OrderRecord | null>(null);
  const [blockReason, setBlockReason] = useState("Repeated no-show on takeaway");
  const [isBlocking, setIsBlocking] = useState(false);

  // In-flight optimistic updates map to prevent polling / RSC revalidation from reverting before server confirms
  const pendingUpdatesRef = useRef<Map<string, { status: OrderStatus; timestamp: number }>>(new Map());

  // Reconcile incoming server orders with in-flight optimistic statuses
  const reconcileOrders = useCallback((incoming: OrderRecord[]) => {
    const now = Date.now();
    // Evict stale optimistic overrides older than 12 seconds
    for (const [id, update] of pendingUpdatesRef.current.entries()) {
      if (now - update.timestamp > 12000) {
        pendingUpdatesRef.current.delete(id);
      }
    }

    return incoming
      .map((order) => {
        const pending = pendingUpdatesRef.current.get(order.id);
        if (pending) {
          // If server caught up to or passed the target status, clear override
          if (order.status === pending.status) {
            pendingUpdatesRef.current.delete(order.id);
            return order;
          }
          // Otherwise preserve the optimistic status so the UI doesn't jump back
          return { ...order, status: pending.status };
        }
        return order;
      })
      .filter((order) => {
        const pending = pendingUpdatesRef.current.get(order.id);
        if (pending && (pending.status === "completed" || pending.status === "cancelled")) {
          return false;
        }
        return true;
      });
  }, []);

  // Reject modal state
  const [rejectingOrderId, setRejectingOrderId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [customRejectReason, setCustomRejectReason] = useState("");

  // Elapsed time state to force re-render every 30 seconds for timers
  const [currentTime, setCurrentTime] = useState(() => (typeof Date !== "undefined" ? Date.now() : 0));

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(Date.now());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Sync soundEffects setting
  useEffect(() => {
    soundEffects.enabled = soundEnabled;
  }, [soundEnabled]);

  // Sync state if initial props change
  useEffect(() => {
    queueMicrotask(() => {
      setOrders(reconcileOrders(initialOrders));
    });
  }, [initialOrders, reconcileOrders]);

  useEffect(() => {
    queueMicrotask(() => {
      setWaiterCalls(initialWaiterCalls);
    });
  }, [initialWaiterCalls]);

  // Authoritative server fetch to guarantee 100% accurate order reconciliation
  const syncLatestOrders = useCallback(
    async (playSoundOnNew = true) => {
      try {
        const res = await getLiveOrdersAction(restaurant.slug);
        if (res.success && res.data) {
          const incomingOrders = res.data.orders;
          const incomingWaiters = res.data.waiterCalls;

          const seen = seenItemsRef.current;
          const hasAddedItems = incomingOrders.some((o) => {
            const known = seen.get(o.id);
            return Boolean(known) && (o.items || []).some((i) => !known!.has(i.id));
          });
          seenItemsRef.current = new Map(
            incomingOrders.map((o) => [o.id, new Set((o.items || []).map((i) => i.id))])
          );
          if (hasAddedItems) soundEffects.playNewOrderChime();

          setOrders((prev) => {
            if (playSoundOnNew) {
              const prevIds = new Set(prev.map((o) => o.id));
              const hasNewTakeaway = incomingOrders.some(
                (o) => !prevIds.has(o.id) && o.order_type === "takeaway" && (o.status === "pending" || o.status === "preparing")
              );
              const hasNewPending = incomingOrders.some(
                (o) => !prevIds.has(o.id) && (o.status === "pending" || o.status === "preparing")
              );
              if (hasNewTakeaway) {
                soundEffects.playTakeawayOrderChime();
              } else if (hasNewPending) {
                soundEffects.playNewOrderChime();
              }
            }
            return reconcileOrders(incomingOrders);
          });

          setWaiterCalls((prev) => {
            if (playSoundOnNew) {
              const prevWaiters = new Set(prev.map((w) => w.id));
              const hasNewCall = incomingWaiters.some(
                (w) => !prevWaiters.has(w.id) && w.status === "pending"
              );
              if (hasNewCall) {
                soundEffects.playNewOrderChime();
              }
            }
            return incomingWaiters;
          });
        }
      } catch {
        // Non-blocking fallback
      }
    },
    [restaurant.slug, reconcileOrders]
  );

  // Realtime Supabase channels (Broadcast + Postgres changes)
  useEffect(() => {
    const supabase = createClient();

    // Channel for orders: broadcast from diners & staff + Postgres WAL stream
    const ordersChannel = supabase
      .channel(`live-orders-${restaurant.id}`)
      .on("broadcast", { event: "new_order" }, () => {
        void syncLatestOrders(true);
      })
      .on("broadcast", { event: "order_updated" }, () => {
        void syncLatestOrders(false);
      })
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
          void syncLatestOrders(payload.eventType === "INSERT");
        }
      )
      .subscribe();

    // Channel for waiter assistance calls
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
          void syncLatestOrders(payload.eventType === "INSERT");
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(waiterChannel);
    };
  }, [restaurant.id, syncLatestOrders]);

  // Fast 4-second heartbeat polling reconciler: guarantees updates even if socket disconnects
  useEffect(() => {
    const pollInterval = setInterval(() => {
      void syncLatestOrders(true);
    }, 4000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncLatestOrders(true);
      }
    };

    window.addEventListener("focus", handleVisibility);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(pollInterval);
      window.removeEventListener("focus", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [syncLatestOrders]);

  // Handle status update with optimistic lock, realtime broadcast, error recovery & auto-cleanup
  const handleUpdateStatus = async (
    orderId: string,
    newStatus: OrderStatus,
    reason?: string
  ) => {
    // Record in-flight optimistic override so background polling does not revert
    // eslint-disable-next-line react-hooks/purity
    pendingUpdatesRef.current.set(orderId, { status: newStatus, timestamp: Date.now() });

    // Optimistic UI update - card moves immediately with 0ms delay
    setOrders((prev) =>
      prev
        .map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        .filter((o) => (newStatus === "completed" || newStatus === "cancelled" ? o.id !== orderId : true))
    );

    soundEffects.playAcknowledgeBeep();

    // Broadcast to customer screen via WebSocket with auto-cleanup
    try {
      const supabase = createClient();
      const customerChannel = supabase.channel(`order-${orderId}`);
      customerChannel.subscribe((status: string) => {
        if (status === "SUBSCRIBED") {
          customerChannel.send({
            type: "broadcast",
            event: "status_updated",
            payload: { status: newStatus, note: reason ? `Rejected: ${reason}` : undefined },
          });
          setTimeout(() => {
            supabase.removeChannel(customerChannel);
          }, 1000);
        }
      });
    } catch {
      // Non-blocking fallback
    }

    try {
      const res = await updateOrderStatusAction(restaurant.slug, {
        order_id: orderId,
        status: newStatus,
        rejection_reason: reason,
      });

      if (!res.success) {
        pendingUpdatesRef.current.delete(orderId);
        setErrorMessage(res.error || "Failed to update order status");
        setTimeout(() => setErrorMessage(null), 5000);
        void syncLatestOrders(false);
      } else {
        // Keep in pendingUpdatesRef for 2s buffer so fast polling doesn't revert
        setTimeout(() => {
          pendingUpdatesRef.current.delete(orderId);
        }, 2000);
      }
    } catch (err: unknown) {
      pendingUpdatesRef.current.delete(orderId);
      const msg = err instanceof Error ? err.message : "Error updating order";
      setErrorMessage(msg);
      setTimeout(() => setErrorMessage(null), 5000);
      void syncLatestOrders(false);
    }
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
    const elapsedMs = currentTime - new Date(createdAt).getTime();
    const elapsedMinutes = Math.floor(elapsedMs / (1000 * 60));
    if (elapsedMinutes < 1) return "Just now";
    if (elapsedMinutes === 1) return "1m ago";
    if (elapsedMinutes < 60) return `${elapsedMinutes}m ago`;
    const hours = Math.floor(elapsedMinutes / 60);
    return `${hours}h ${elapsedMinutes % 60}m ago`;
  };

  // Confirm Block Customer
  const handleConfirmBlock = async () => {
    if (!blockingOrder || !blockingOrder.customer_phone) return;
    setIsBlocking(true);
    const cleanPhone = blockingOrder.customer_phone.replace(/\D/g, "").slice(-10);
    const res = await blockCustomerPhoneAction(restaurant.slug, {
      phone: cleanPhone,
      reason: blockReason,
    });
    setIsBlocking(false);
    if (!res.success) {
      setErrorMessage(res.error || "Failed to block customer");
    } else {
      setBlockingOrder(null);
      setBlockReason("Repeated no-show on takeaway");
      void syncLatestOrders(false);
    }
  };

  // Mark order as No-Show
  const handleMarkNoShow = async (orderId: string) => {
    soundEffects.playAcknowledgeBeep();
    const res = await markOrderNoShowAction(restaurant.slug, {
      order_id: orderId,
      reason: "Customer did not collect order",
    });
    if (!res.success) {
      setErrorMessage(res.error || "Failed to mark order as no-show");
    } else {
      void syncLatestOrders(false);
    }
  };

  const handleRemoveItem = async (itemId: string, name: string) => {
    if (!window.confirm(`Remove 1 × ${name} from this order?`)) return;
    const res = await removeOrderItemAction(restaurant.slug, itemId);
    if (!res.success) {
      setErrorMessage(res.error || "Failed to remove item");
      setTimeout(() => setErrorMessage(null), 5000);
    }
    void syncLatestOrders(false);
  };

  // Add / remove props shared by every order card
  const editProps = (order: OrderRecord) => ({
    onAddItems:
      order.order_type !== "takeaway" && order.payment_status !== "paid"
        ? () => setAddingTo(order)
        : undefined,
    onRemoveItem: canRemoveItems && order.payment_status !== "paid" ? handleRemoveItem : undefined,
  });

  // Filter & sort orders
  const filteredOrders = useMemo(() => {
    let list = orders;
    if (orderTypeFilter === "dine_in") {
      list = list.filter((o) => o.order_type !== "takeaway");
    } else if (orderTypeFilter === "takeaway") {
      list = list.filter((o) => o.order_type === "takeaway");
    }
    if (sortByPickup) {
      return [...list].sort((a, b) => {
        const timeA = a.pickup_estimated_at
          ? new Date(a.pickup_estimated_at).getTime()
          : new Date(a.created_at).getTime();
        const timeB = b.pickup_estimated_at
          ? new Date(b.pickup_estimated_at).getTime()
          : new Date(b.created_at).getTime();
        return timeA - timeB;
      });
    }
    return list;
  }, [orders, orderTypeFilter, sortByPickup]);

  // Group orders into columns
  const pendingOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "pending"),
    [filteredOrders]
  );
  const preparingOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "accepted" || o.status === "preparing"),
    [filteredOrders]
  );
  const readyOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "ready"),
    [filteredOrders]
  );
  const servedOrders = useMemo(
    () => filteredOrders.filter((o) => o.status === "served"),
    [filteredOrders]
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
                      <span className="font-bold text-[#0f1a0c]">{ticket.table_label}:</span>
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

      {/* Error alert toast / notification bar */}
      {errorMessage && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3.5 shadow-sm flex items-center justify-between text-rose-900 animate-in fade-in">
          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="p-1 rounded-lg hover:bg-rose-100 text-rose-600 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Control Header & Sound Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#d7e3d0] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#eef7e7] border border-[#d7e3d0] flex items-center justify-center text-[#167a00]">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-[#0f1a0c] font-display">
                Kitchen & Live Orders
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
            </div>
            <p className="text-xs text-[#3b4836]">
              {orders.length} active order{orders.length !== 1 ? "s" : ""} on floor
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Refresh Button */}
          <button
            onClick={() => void syncLatestOrders(false)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-[#d7e3d0] text-[#3b4836] hover:text-[#0f1a0c] hover:border-[#0f1a0c] transition shadow-2xs whitespace-nowrap"
            title="Instant Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* Audio Chime Toggle */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (!soundEnabled) {
                soundEffects.playAcknowledgeBeep();
              }
            }}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
              soundEnabled
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-slate-100 border-slate-300 text-slate-600"
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="hidden sm:inline">Audio Alert: ON</span>
                <span className="sm:hidden">Sound ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="hidden sm:inline">Audio Muted</span>
                <span className="sm:hidden">Muted</span>
              </>
            )}
          </button>

          {/* Takeaway Quick Toggle */}
          <button
            onClick={async () => {
              setTogglingTakeaway(true);
              const next = !acceptsTakeaway;
              setAcceptsTakeaway(next);
              const res = await toggleTakeawayStatusAction(restaurant.slug, next);
              setTogglingTakeaway(false);
              if (!res.success) {
                setAcceptsTakeaway(!next);
                setErrorMessage(res.error || "Failed to toggle takeaway status");
              }
            }}
            disabled={togglingTakeaway}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition whitespace-nowrap ${
              acceptsTakeaway
                ? "bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100"
                : "bg-slate-100 border-slate-300 text-slate-500 hover:bg-slate-200"
            }`}
            title="Toggle accepting online takeaway orders"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{acceptsTakeaway ? "Takeaway: Open" : "Takeaway: Paused"}</span>
            <span className="sm:hidden">{acceptsTakeaway ? "Takeaway ON" : "Paused"}</span>
          </button>

          <Link
            href={`/${restaurant.slug}/dashboard/pos`}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs whitespace-nowrap ml-auto sm:ml-0"
          >
            <span>Staff POS</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Filter Bar & Pickup Sort */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white px-3 sm:px-4 py-2.5 rounded-2xl border border-[#d7e3d0] shadow-xs">
        <div className="flex items-center gap-1 bg-[#eef7e7] p-1 rounded-xl border border-[#d7e3d0] overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setOrderTypeFilter("all")}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
              orderTypeFilter === "all"
                ? "bg-white text-[#0f1a0c] shadow-xs"
                : "text-[#3b4836] hover:text-[#0f1a0c]"
            }`}
          >
            All ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setOrderTypeFilter("dine_in")}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap shrink-0 ${
              orderTypeFilter === "dine_in"
                ? "bg-white text-[#0f1a0c] shadow-xs"
                : "text-[#3b4836] hover:text-[#0f1a0c]"
            }`}
          >
            Dine-In ({orders.filter((o) => o.order_type !== "takeaway").length})
          </button>
          <button
            type="button"
            onClick={() => setOrderTypeFilter("takeaway")}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              orderTypeFilter === "takeaway"
                ? "bg-amber-100 text-amber-950 border border-amber-300 shadow-xs"
                : "text-[#3b4836] hover:text-[#0f1a0c]"
            }`}
          >
            <span>🥡 Takeaway</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-200 text-amber-900 font-extrabold">
              {orders.filter((o) => o.order_type === "takeaway").length}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setSortByPickup(!sortByPickup)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition whitespace-nowrap ${
            sortByPickup
              ? "bg-amber-100 border-amber-300 text-amber-900 font-bold"
              : "bg-white border-[#d7e3d0] text-[#3b4836] hover:text-[#0f1a0c]"
          }`}
          title="Sort takeaway orders by pickup estimated time"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>{sortByPickup ? "Sorted by Pickup ETA" : "Standard Sort"}</span>
        </button>
      </div>

      {/* Mobile Stage Switcher Tabs */}
      <div className="md:hidden grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-[#d7e3d0] shadow-xs">
        {(
          [
            { id: "pending", label: "New", count: pendingOrders.length, dot: "bg-rose-500", activeBg: "bg-rose-50 border-rose-300 text-rose-900" },
            { id: "preparing", label: "Prep", count: preparingOrders.length, dot: "bg-amber-500", activeBg: "bg-amber-50 border-amber-300 text-amber-900" },
            { id: "ready", label: "Ready", count: readyOrders.length, dot: "bg-blue-500", activeBg: "bg-blue-50 border-blue-300 text-blue-900" },
            { id: "served", label: "Served", count: servedOrders.length, dot: "bg-emerald-500", activeBg: "bg-emerald-50 border-emerald-300 text-emerald-900" },
          ] as const
        ).map((tab) => {
          const active = mobileStage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileStage(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl border text-[11px] font-bold transition ${
                active
                  ? tab.activeBg
                  : "bg-[#eef7e7]/60 border-transparent text-[#3b4836]"
              }`}
            >
              <span className="inline-flex items-center gap-1 leading-none">
                <span className={`w-1.5 h-1.5 rounded-full ${tab.dot}`} />
                {tab.label}
              </span>
              <span className="text-xs font-black mt-1 tabular-nums">{tab.count}</span>
            </button>
          );
        })}
      </div>

      {/* 4-Column Responsive Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* COLUMN 1: NEW / PENDING */}
        <div className={`bg-[#eef7e7]/60 rounded-2xl p-3 border border-[#d7e3d0] flex-col h-full min-h-[220px] md:min-h-[500px] ${mobileStage === "pending" ? "flex" : "hidden md:flex"}`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#d7e3d0] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1a0c]">
                New Orders
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
              {pendingOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {pendingOrders.length === 0 ? (
              <div className="text-center py-12 text-[#3b4836] text-xs">
                No new orders waiting
              </div>
            ) : (
              pendingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  {...editProps(order)}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onAccept={() => handleUpdateStatus(order.id, "preparing")}
                  onDirectReady={() => handleUpdateStatus(order.id, "ready")}
                  onDirectServed={() => handleUpdateStatus(order.id, "served")}
                  onReject={() => setRejectingOrderId(order.id)}
                  onBlockCustomer={order.customer_phone ? () => setBlockingOrder(order) : undefined}
                />
              ))
            )}
          </div>
        </div>

        {/* COLUMN 2: PREPARING */}
        <div className={`bg-[#eef7e7]/60 rounded-2xl p-3 border border-[#d7e3d0] flex-col h-full min-h-[220px] md:min-h-[500px] ${mobileStage === "preparing" ? "flex" : "hidden md:flex"}`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#d7e3d0] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1a0c]">
                Preparing
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              {preparingOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {preparingOrders.length === 0 ? (
              <div className="text-center py-12 text-[#3b4836] text-xs">
                Kitchen is all caught up!
              </div>
            ) : (
              preparingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  {...editProps(order)}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onMarkReady={() => handleUpdateStatus(order.id, "ready")}
                  onDirectServed={() => handleUpdateStatus(order.id, "served")}
                  onBlockCustomer={order.customer_phone ? () => setBlockingOrder(order) : undefined}
                />
              ))
            )}
          </div>
        </div>

        {/* COLUMN 3: READY TO SERVE */}
        <div className={`bg-[#eef7e7]/60 rounded-2xl p-3 border border-[#d7e3d0] flex-col h-full min-h-[220px] md:min-h-[500px] ${mobileStage === "ready" ? "flex" : "hidden md:flex"}`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#d7e3d0] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1a0c]">
                Ready to Serve / Pickup
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              {readyOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {readyOrders.length === 0 ? (
              <div className="text-center py-12 text-[#3b4836] text-xs">
                No orders waiting on pickup
              </div>
            ) : (
              readyOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  {...editProps(order)}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onMarkServed={() => handleUpdateStatus(order.id, "served")}
                  onMarkNoShow={order.order_type === "takeaway" ? () => handleMarkNoShow(order.id) : undefined}
                  onBlockCustomer={order.customer_phone ? () => setBlockingOrder(order) : undefined}
                />
              ))
            )}
          </div>
        </div>

        {/* COLUMN 4: SERVED / UNPAID */}
        <div className={`bg-[#eef7e7]/60 rounded-2xl p-3 border border-[#d7e3d0] flex-col h-full min-h-[220px] md:min-h-[500px] ${mobileStage === "served" ? "flex" : "hidden md:flex"}`}>
          <div className="flex items-center justify-between pb-3 border-b border-[#d7e3d0] mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0f1a0c]">
                Served / Bill Due
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              {servedOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto">
            {servedOrders.length === 0 ? (
              <div className="text-center py-12 text-[#3b4836] text-xs">
                No unpaid served tables
              </div>
            ) : (
              servedOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  {...editProps(order)}
                  order={order}
                  currency={restaurant.currency}
                  formatElapsed={formatElapsed}
                  onComplete={() => handleUpdateStatus(order.id, "completed")}
                  onBlockCustomer={order.customer_phone ? () => setBlockingOrder(order) : undefined}
                  restaurantSlug={restaurant.slug}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Reject Order Modal */}
      {rejectingOrderId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#d7e3d0] space-y-4 animate-in fade-in zoom-in-95 duration-150">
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

            <p className="text-xs text-[#3b4836]">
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
                      : "bg-[#eef7e7] border-[#d7e3d0] text-[#0f1a0c] hover:bg-slate-50"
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
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167a00]"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingOrderId(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#3b4836] hover:bg-slate-50"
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

      {/* Block Customer Modal */}
      {blockingOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#d7e3d0] space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-rose-600" />
                <h3 className="text-base font-bold text-rose-950 font-display">
                  Block Takeaway Phone
                </h3>
              </div>
              <button
                onClick={() => setBlockingOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#3b4836]">
              Block <strong>{blockingOrder.customer_phone}</strong> from placing further takeaway orders at this café:
            </p>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-[#0f1a0c] block">Reason</label>
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="e.g. Repeated no-show / abuse"
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBlockingOrder(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#3b4836] hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBlocking}
                onClick={handleConfirmBlock}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 transition shadow-xs disabled:opacity-50"
              >
                {isBlocking ? "Blocking..." : "Block Phone"}
              </button>
            </div>
          </div>
        </div>
      )}

      {addingTo && (
        <AddItemsDialog
          slug={restaurant.slug}
          title={`Add to ${addingTo.table_label} #${addingTo.order_no}`}
          onSubmit={(items, requestId) =>
            addItemsByStaffAction(restaurant.slug, { order_id: addingTo.id, request_id: requestId, items })
          }
          onAdded={() => void syncLatestOrders(false)}
          onClose={() => setAddingTo(null)}
        />
      )}
    </div>
  );
}

interface OrderCardProps {
  onAddItems?: () => void;
  onRemoveItem?: (itemId: string, name: string) => void;
  order: OrderRecord;
  currency: string;
  formatElapsed: (time: string) => string;
  onAccept?: () => void;
  onReject?: () => void;
  onMarkReady?: () => void;
  onMarkServed?: () => void;
  onDirectReady?: () => void;
  onDirectServed?: () => void;
  onComplete?: () => void;
  onMarkNoShow?: () => void;
  onBlockCustomer?: () => void;
  restaurantSlug?: string;
}

function OrderCard({
  order,
  formatElapsed,
  onAccept,
  onReject,
  onMarkReady,
  onMarkServed,
  onDirectReady,
  onDirectServed,
  onComplete,
  onMarkNoShow,
  onBlockCustomer,
  restaurantSlug,
  onAddItems,
  onRemoveItem,
}: OrderCardProps) {
  const elapsedText = formatElapsed(order.created_at);
  const isTakeaway = order.order_type === "takeaway";

  return (
    <div className="bg-white rounded-xl p-3.5 border border-[#d7e3d0] shadow-xs hover:shadow-sm transition flex flex-col justify-between">
      <div>
        {/* Takeaway Pickup Banner */}
        {isTakeaway && (
          <div className="bg-amber-500/10 border border-amber-300/80 rounded-lg px-2.5 py-1.5 mb-2 flex items-center justify-between text-amber-950">
            <div className="flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-800" />
              <span className="text-xs font-black tracking-wide font-display">
                PICKUP #{order.pickup_code || "----"}
              </span>
            </div>
            {order.pickup_estimated_at && (
              <span className="text-[10px] font-bold text-amber-900 bg-amber-100/80 px-1.5 py-0.5 rounded">
                ETA: {new Date(order.pickup_estimated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
          </div>
        )}

        {/* Card Header: Table + Order # + Source + Timer */}
        <div className="flex items-start justify-between gap-2 mb-2 pb-2 border-b border-[#d7e3d0]/80">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-[#0f1a0c] font-display">
                {order.table_label || (isTakeaway ? "🥡 Takeaway" : "Table")}
              </span>
              <span className="text-[11px] font-bold text-[#3b4836]">
                #{order.order_no}
              </span>
              {order.is_no_show && (
                <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 text-[9px] font-extrabold">
                  NO-SHOW
                </span>
              )}
            </div>
            {order.customer_name && (
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[10px] text-[#3b4836]">
                  {order.customer_name}
                  {order.customer_phone ? ` (${order.customer_phone})` : ""}
                </span>
                {onBlockCustomer && (
                  <button
                    type="button"
                    onClick={onBlockCustomer}
                    className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition"
                    title="Block abusive customer phone"
                  >
                    <UserX className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="text-right flex flex-col items-end">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3b4836]">
              <Clock className="w-3 h-3" />
              {elapsedText}
            </span>
            <span
              className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded mt-0.5 ${
                isTakeaway
                  ? "bg-amber-100 text-amber-900 border border-amber-300"
                  : order.source === "qr"
                  ? "bg-purple-50 text-purple-700 border border-purple-200"
                  : "bg-blue-50 text-blue-700 border border-blue-200"
              }`}
            >
              {isTakeaway ? "Takeaway" : order.source}
            </span>
          </div>
        </div>

        {/* Order Items */}
        <div className="space-y-1.5 mb-3">
          {order.items?.map((item, idx) => (
            <div key={item.id || idx} className="text-xs">
              <div className="flex items-baseline justify-between font-medium text-[#0f1a0c]">
                <span>
                  <strong className="text-[#167a00] mr-1.5">{item.qty}×</strong>
                  {item.name_snapshot}
                  {isNewAddon(order, item.created_at) && (
                    <span className="ml-1.5 px-1 rounded bg-rose-600 text-white text-[9px] font-extrabold">NEW</span>
                  )}
                </span>
                {onRemoveItem && (
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id, item.name_snapshot)}
                    className="px-1.5 text-slate-400 hover:text-rose-600 font-bold cursor-pointer"
                    title="Remove one"
                    aria-label={`Remove one ${item.name_snapshot}`}
                  >
                    −
                  </button>
                )}
              </div>

              {item.modifiers_snapshot && item.modifiers_snapshot.length > 0 && (
                <div className="text-[10px] text-[#3b4836] pl-4">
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

        {onAddItems && (
          <button
            type="button"
            onClick={onAddItems}
            className="w-full mb-3 py-1.5 rounded-lg border border-dashed border-[#167a00] text-[#167a00] text-[11px] font-bold hover:bg-[#eef7e7] cursor-pointer"
          >
            + Add item
          </button>
        )}

        {/* Order-level note */}
        {order.note && (
          <div className="bg-amber-50 text-amber-900 border border-amber-200 rounded-lg p-2 text-[11px] font-semibold mb-3">
            Note: {order.note}
          </div>
        )}
      </div>

      {/* Card Footer: Total + Action Buttons */}
      <div className="pt-2.5 border-t border-[#d7e3d0] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-[#3b4836] block">Total</span>
            <span className="text-xs font-black text-[#0f1a0c] tabular-nums">
              {formatINR(order.grand_total)}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {/* Pending Actions */}
            {onAccept && (
              <>
                <button
                  type="button"
                  onClick={onReject}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 transition active:scale-95 cursor-pointer"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={onAccept}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs active:scale-95 cursor-pointer"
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
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition shadow-xs active:scale-95 cursor-pointer"
              >
                {isTakeaway ? "Mark Ready for Pickup" : "Mark Ready"}
              </button>
            )}

            {/* Ready Actions */}
            {onMarkServed && (
              <>
                {onMarkNoShow && !order.is_no_show && (
                  <button
                    type="button"
                    onClick={onMarkNoShow}
                    className="px-2 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-[11px] font-bold transition active:scale-95 cursor-pointer"
                    title="Mark customer as no-show"
                  >
                    No-Show
                  </button>
                )}
                <button
                  type="button"
                  onClick={onMarkServed}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-xs active:scale-95 cursor-pointer"
                >
                  {isTakeaway ? "Mark Picked Up" : "Mark Served"}
                </button>
              </>
            )}

            {/* Served Actions: POS Settle or Complete */}
            {onComplete && restaurantSlug && (
              <div className="flex items-center gap-1">
                <Link
                  href={`/${restaurantSlug}/dashboard/pos?table=${order.table_id || ""}`}
                  className="px-2.5 py-1.5 rounded-lg border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] text-[11px] font-bold hover:bg-white transition active:scale-95"
                >
                  POS Bill
                </Link>
                <button
                  type="button"
                  onClick={onComplete}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 transition active:scale-95 cursor-pointer"
                >
                  Complete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Direct Actions Bar (Direct Ready / Direct Served) */}
        {(onDirectReady || onDirectServed) && (
          <div className="flex items-center gap-1.5 pt-1.5 border-t border-dashed border-[#d7e3d0]">
            <span className="text-[10px] font-bold text-[#3b4836] uppercase tracking-wider shrink-0">
              Quick:
            </span>
            {onDirectReady && (
              <button
                type="button"
                onClick={onDirectReady}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-bold border border-blue-200 transition shadow-2xs active:scale-95 cursor-pointer"
                title="Skip kitchen preparation, mark directly as ready to serve"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                Direct Ready
              </button>
            )}
            {onDirectServed && (
              <button
                type="button"
                onClick={onDirectServed}
                className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold border border-emerald-200 transition shadow-2xs active:scale-95 cursor-pointer"
                title="Skip intermediate steps, mark directly as served"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                {isTakeaway ? "Direct Picked Up" : "Direct Served"}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
