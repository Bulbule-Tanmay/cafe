"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import {
  callWaiterAction,
  linkOrderCustomerPhoneAction,
  getLiveCustomerOrderStatusAction,
  cancelTakeawayOrderAction,
} from "../actions";
import { addItemsByCustomerAction } from "../add-items-actions";
import { AddItemsDialog } from "./add-items-dialog";
import { isNewAddon } from "../utils/addons";
import { PushOptInBanner } from "@/features/marketing/components/push-opt-in-banner";
import { OrderRecord, OrderStatus } from "../types";
import {
  Clock,
  ChefHat,
  Bell,
  BellRing,
  CheckCircle2,
  XCircle,
  UtensilsCrossed,
  Receipt,
  PhoneCall,
  ArrowLeft,
  Sparkles,
  Info,
  Check,
  ShoppingBag,
  MapPin,
  Navigation,
} from "lucide-react";

interface CustomerOrderStatusViewProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    currency: string;
    gst_enabled: boolean;
    gst_rate: number;
    prices_include_gst: boolean;
    phone?: string | null;
    address?: string | null;
    push_cashback_enabled?: boolean;
    push_cashback_percent?: number;
  };
  table?: {
    id?: string;
    label: string;
    slug?: string;
  } | null;
  initialOrder: OrderRecord;
}

export function CustomerOrderStatusView({
  restaurant,
  table,
  initialOrder,
}: CustomerOrderStatusViewProps) {
  const [order, setOrder] = useState<OrderRecord>(initialOrder);
  const [callingWaiter, setCallingWaiter] = useState(false);
  const [waiterFeedback, setWaiterFeedback] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState("");
  const [linkingPhone, setLinkingPhone] = useState(false);
  const [phoneLinked, setPhoneLinked] = useState(false);
  const [phoneCashbackMsg, setPhoneCashbackMsg] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [pushSubscribed, setPushSubscribed] = useState(false);
  const [pushSheetOpen, setPushSheetOpen] = useState(false);

  const [showAddItems, setShowAddItems] = useState(false);

  // Takeaway cancellation window state
  const [remainingSecs, setRemainingSecs] = useState<number>(() => {
    if (!initialOrder.cancellation_deadline) return 0;
    const diff = Math.floor(
      (new Date(initialOrder.cancellation_deadline).getTime() - Date.now()) / 1000
    );
    return Math.max(0, diff);
  });
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    if (remainingSecs <= 0) return;
    const interval = setInterval(() => {
      setRemainingSecs((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [remainingSecs]);

  const handleCancelTakeaway = async () => {
    if (!order.public_token) return;
    setCancellingOrder(true);
    setCancelError(null);
    const res = await cancelTakeawayOrderAction({
      public_token: order.public_token,
      reason: "Diner cancelled within 2 minutes",
    });
    setCancellingOrder(false);
    if (res.success) {
      setOrder((prev) => ({
        ...prev,
        status: "cancelled",
        note: "Cancelled by customer within 2 minutes",
      }));
    } else {
      setCancelError(res.error || "Failed to cancel order");
    }
  };

  const handleLinkPhone = async () => {
    if (phoneInput.length !== 10) {
      setPhoneError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLinkingPhone(true);
    setPhoneError(null);
    const res = await linkOrderCustomerPhoneAction(restaurant.slug, order.id, phoneInput);
    setLinkingPhone(false);
    if (res.success) {
      setPhoneLinked(true);
      if (res.data?.cashbackAwarded && res.data.cashbackAwarded > 0) {
        setPhoneCashbackMsg(`₹${res.data.cashbackAwarded} cashback added to your wallet!`);
      }
      setOrder((prev) => ({ ...prev, customer_phone: `91${phoneInput}` }));
    } else {
      setPhoneError(res.error || "Failed to link phone number.");
    }
  };

  const [prevInitialOrder, setPrevInitialOrder] = useState(initialOrder);
  if (initialOrder !== prevInitialOrder) {
    setPrevInitialOrder(initialOrder);
    setOrder(initialOrder);
  }

  // 1. Realtime Subscriptions (Broadcast channel from staff + Postgres WAL replication)
  useEffect(() => {
    const supabase = createClient();

    // Broadcast channel for instant (<10ms) status updates directly from staff actions
    const broadcastChannel = supabase
      .channel(`order-${order.id}`)
      .on(
        "broadcast",
        { event: "status_updated" },
        (msg: { payload?: { status?: OrderStatus; note?: string } }) => {
          if (msg.payload?.status) {
            setOrder((prev) => ({
              ...prev,
              status: msg.payload?.status ?? prev.status,
              note: msg.payload?.note ?? prev.note,
            }));
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${order.id}`,
        },
        (payload: { new?: Record<string, unknown> }) => {
          if (payload.new) {
            const updated = payload.new as Partial<OrderRecord>;
            setOrder((prev) => ({
              ...prev,
              ...updated,
              subtotal: Number(updated.subtotal ?? prev.subtotal),
              tax_total: Number(updated.tax_total ?? prev.tax_total),
              discount_total: Number(updated.discount_total ?? prev.discount_total),
              round_off: Number(updated.round_off ?? prev.round_off),
              grand_total: Number(updated.grand_total ?? prev.grand_total),
            }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(broadcastChannel);
    };
  }, [order.id]);

  // 3. Heartbeat Polling: Guarantees updates across mobile lock screen, tab sleep & firewalls
  useEffect(() => {
    const isTerminal = order.status === "completed" || order.status === "cancelled";
    if (isTerminal) return;

    let isMounted = true;

    const checkLatestStatus = async () => {
      try {
        const res = await getLiveCustomerOrderStatusAction(restaurant.slug, order.id);
        if (isMounted && res.success && res.data) {
          const incoming = res.data;
          setOrder((prev) => {
            if (
              prev.status !== incoming.status ||
              prev.payment_status !== incoming.payment_status ||
              prev.grand_total !== incoming.grand_total ||
              prev.discount_total !== incoming.discount_total ||
              prev.accepted_at !== incoming.accepted_at ||
              prev.completed_at !== incoming.completed_at ||
              prev.note !== incoming.note ||
              JSON.stringify(prev.items?.map((i) => [i.id, i.qty])) !==
                JSON.stringify(incoming.items?.map((i) => [i.id, i.qty]))
            ) {
              return {
                ...prev,
                ...incoming,
              };
            }
            return prev;
          });
        }
      } catch {
        // Non-blocking fallback
      }
    };

    // Fast 3-second heartbeat polling while active
    const pollTimer = setInterval(checkLatestStatus, 3000);

    // Immediate re-fetch when customer unlocks phone or switches back to tab
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkLatestStatus();
      }
    };

    window.addEventListener("focus", handleVisibilityChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      clearInterval(pollTimer);
      window.removeEventListener("focus", handleVisibilityChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [order.id, order.status, restaurant.slug]);

  const refreshOrderNow = async () => {
    try {
      const res = await getLiveCustomerOrderStatusAction(restaurant.slug, order.id);
      if (res.success && res.data) {
        setOrder((prev) => ({ ...prev, ...res.data }));
      }
    } catch {
      // Heartbeat polling will catch up
    }
  };

  const handleCallWaiter = async (type: "call_waiter" | "request_bill") => {
    if (!table?.id) return;
    setCallingWaiter(true);
    setWaiterFeedback(null);

    const res = await callWaiterAction(restaurant.slug, {
      table_id: table.id,
      type,
    });

    setCallingWaiter(false);

    if (res.success) {
      setWaiterFeedback(
        type === "call_waiter"
          ? "Waiter alerted! Someone will visit your table shortly."
          : "Bill request sent! A staff member is preparing your bill."
      );
      setTimeout(() => setWaiterFeedback(null), 5000);
    } else {
      setWaiterFeedback(res.error || "Could not alert staff. Please wave down a waiter.");
      setTimeout(() => setWaiterFeedback(null), 5000);
    }
  };

  // Determine active step index (0 to 3)
  const getStepIndex = (status: OrderStatus): number => {
    switch (status) {
      case "pending":
        return 0;
      case "accepted":
      case "preparing":
        return 1;
      case "ready":
        return 2;
      case "served":
      case "completed":
        return 3;
      case "cancelled":
        return -1;
      default:
        return 0;
    }
  };

  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === "cancelled";
  const isOrderActive = order.status !== "completed" && order.status !== "cancelled";
  const isTakeaway = order.order_type === "takeaway";
  const canAddItems =
    !isTakeaway && isOrderActive && order.payment_status !== "paid" && Boolean(order.public_token);

  const steps = isTakeaway
    ? [
        { title: "Received", desc: "Sent to café", icon: Clock },
        { title: "Preparing", desc: "Cooking in kitchen", icon: ChefHat },
        { title: "Ready for Pickup", desc: "Packed at counter", icon: BellRing },
        { title: "Collected", desc: "Picked up & enjoyed", icon: CheckCircle2 },
      ]
    : [
        { title: "Received", desc: "Sent to counter", icon: Clock },
        { title: "Preparing", desc: "In the kitchen", icon: ChefHat },
        { title: "Ready", desc: "Hot & fresh", icon: BellRing },
        { title: "Served", desc: "Enjoy your food", icon: CheckCircle2 },
      ];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] pb-16">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-[#eef7e7]/90 backdrop-blur-md border-b border-[#d7e3d0] px-4 py-3.5">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link
            href={
              isTakeaway
                ? `/${restaurant.slug}/takeaway`
                : `/${restaurant.slug}/${table?.slug || ""}`
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Order Menu</span>
          </Link>
          <div className="text-right">
            <span className="text-xs font-bold text-[#0f1a0c] block">{restaurant.name}</span>
            <span className="text-[11px] font-semibold text-[#167a00]">
              {isTakeaway ? "🥡 Takeaway (Pickup)" : table?.label || "Table"}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-5 space-y-5">
        {/* Order Header Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#d7e3d0] shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#167a00]/5 rounded-bl-full pointer-events-none" />

          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold tracking-wider uppercase text-[#3b4836]">
              {isTakeaway ? "Takeaway Tracker" : "Order Tracker"}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Updates
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <h1 className="text-2xl font-black text-[#0f1a0c] font-display">
              Order #{order.order_no}
            </h1>
            <span className="text-sm font-bold text-[#3b4836]">
              {new Date(order.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>

          <p className="text-xs text-[#3b4836] mt-1">
            {isTakeaway ? "Order Type: " : "Table: "}
            <strong className="text-[#0f1a0c]">
              {isTakeaway ? "🥡 Takeaway (Pay at Pickup)" : order.table_label || table?.label}
            </strong>
            {order.customer_name && ` • ${order.customer_name}`}
          </p>
        </div>

        {/* Prominent opt-in modal right after order is placed */}
        {isOrderActive && (
          <PushOptInBanner
            slug={restaurant.slug}
            restaurantName={restaurant.name}
            orderToken={order.public_token || null}
            pushCashbackPercent={
              restaurant.push_cashback_enabled ? Number(restaurant.push_cashback_percent || 0) : 0
            }
            trigger="post_order"
            variant="sheet"
            onSubscribedChange={setPushSubscribed}
            onDiscountApplied={() => void refreshOrderNow()}
          />
        )}

        {/* Takeaway 4-Digit Pickup Code Banner */}
        {isTakeaway && !isCancelled && (
          <div className="bg-amber-500/10 border-2 border-amber-400 rounded-3xl p-6 text-center shadow-xs">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-widest">
              <ShoppingBag className="w-4 h-4 text-amber-800" />
              <span>Takeaway Pickup Code</span>
            </div>
            <div className="font-display text-5xl sm:text-6xl font-black text-amber-950 tracking-widest my-2 tabular-nums">
              #{order.pickup_code || "----"}
            </div>
            <p className="text-xs text-amber-900/80 font-medium">
              Show this 4-digit code to the café counter staff to collect your order.
            </p>
            {order.pickup_estimated_at && (
              <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/80 text-amber-950 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>
                  Ready by ~
                  {new Date(order.pickup_estimated_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            )}
          </div>
        )}

        {/* 2-Minute Cancellation Window */}
        {isTakeaway &&
          remainingSecs > 0 &&
          (order.status === "pending" || order.status === "accepted") && (
            <div className="bg-white border border-[#d7e3d0] rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#0f1a0c]">Need to change your mind?</p>
                <p className="text-[11px] text-[#3b4836]">
                  You can cancel free within the next{" "}
                  <strong className="text-rose-600 font-mono">{remainingSecs}s</strong>
                </p>
                {cancelError && <p className="text-[10px] text-rose-600 mt-1">{cancelError}</p>}
              </div>
              <button
                type="button"
                disabled={cancellingOrder}
                onClick={handleCancelTakeaway}
                className="px-3.5 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition disabled:opacity-50 shrink-0"
              >
                {cancellingOrder ? "Cancelling..." : "Cancel Order"}
              </button>
            </div>
          )}

        {/* Stepper Status / Notice */}
        {isCancelled ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-rose-900">
            <div className="flex items-start gap-3">
              <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold">Order Cancelled</h2>
                <p className="text-xs text-rose-700 mt-1">
                  {order.note?.startsWith("Rejected:")
                    ? order.note
                    : "This order was cancelled by the restaurant counter."}
                </p>
                <p className="text-xs text-rose-700 mt-2 font-medium">
                  Please speak with a staff member or place a new order.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-5 border border-[#d7e3d0] shadow-sm">
            <div className="relative mb-6">
              {/* Stepper Track */}
              <div className="absolute top-4 left-4 right-4 h-0.5 bg-[#d7e3d0] -z-0" />
              <div
                className="absolute top-4 left-4 h-0.5 bg-[#167a00] transition-all duration-500 -z-0"
                style={{
                  width: `${(Math.min(currentStep, 3) / 3) * 100}%`,
                }}
              />

              {/* Steps Icons */}
              <div className="relative z-10 flex items-center justify-between">
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isDone = currentStep > idx;
                  const isCurrent = currentStep === idx;

                  return (
                    <div key={step.title} className="flex flex-col items-center text-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                          isDone
                            ? "bg-[#167a00] text-white"
                            : isCurrent
                            ? "bg-[#167a00] text-white ring-4 ring-[#167a00]/20 scale-110 shadow-sm"
                            : "bg-[#eef7e7] text-[#3b4836] border border-[#d7e3d0]"
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Icon className="w-4 h-4" />
                        )}
                      </div>
                      <span
                        className={`text-[11px] font-bold mt-2 ${
                          isCurrent
                            ? "text-[#167a00]"
                            : isDone
                            ? "text-[#0f1a0c]"
                            : "text-[#3b4836]"
                        }`}
                      >
                        {step.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Current State Message */}
            <div className="bg-[#eef7e7] rounded-xl p-3.5 border border-[#d7e3d0]/80 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[#167a00] shrink-0" />
              <div className="text-xs">
                {currentStep === 0 && (
                  <span>
                    <strong>Order Placed.</strong> Waiting for counter staff to accept...
                  </span>
                )}
                {currentStep === 1 && (
                  <span>
                    <strong>Kitchen Preparing.</strong>{" "}
                    {isTakeaway
                      ? "Fresh food is being cooked & packed for your pickup!"
                      : "Fresh food is cooking on the stove!"}
                  </span>
                )}
                {currentStep === 2 && (
                  <span>
                    <strong>Ready for Pickup!</strong>{" "}
                    {isTakeaway
                      ? `Please show code #${order.pickup_code || "----"} to staff at the counter.`
                      : "Your dishes are on the way to your table!"}
                  </span>
                )}
                {currentStep === 3 && (
                  <span>
                    <strong>{isTakeaway ? "Collected!" : "Served!"}</strong> Enjoy your meal. Let us know if you need anything else.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Feedback Banner for Waiter Calls */}
        {waiterFeedback && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs font-semibold flex items-center gap-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0" />
            <span>{waiterFeedback}</span>
          </div>
        )}

        {/* Action Buttons: Table Service vs Pickup Location */}
        {!isTakeaway && table ? (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => handleCallWaiter("call_waiter")}
              disabled={callingWaiter}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#d7e3d0] bg-white text-xs font-bold text-[#0f1a0c] hover:bg-[#eef7e7] active:scale-[0.98] transition shadow-sm disabled:opacity-50"
            >
              <PhoneCall className="w-4 h-4 text-[#167a00]" />
              <span>Call Waiter</span>
            </button>

            <button
              onClick={() => handleCallWaiter("request_bill")}
              disabled={callingWaiter}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-[#d7e3d0] bg-white text-xs font-bold text-[#0f1a0c] hover:bg-[#eef7e7] active:scale-[0.98] transition shadow-sm disabled:opacity-50"
            >
              <Receipt className="w-4 h-4 text-[#167a00]" />
              <span>Request Bill</span>
            </button>
          </div>
        ) : isTakeaway && restaurant.address ? (
          <div className="bg-white rounded-2xl p-4 border border-[#d7e3d0] shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#167a00] shrink-0" />
                <span className="text-xs font-bold text-[#0f1a0c]">Café Pickup Location</span>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  restaurant.name + " " + (restaurant.address || "")
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#167a00] hover:underline"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Directions</span>
              </a>
            </div>
            <p className="text-xs text-[#3b4836] leading-relaxed pl-6">
              {restaurant.address}
            </p>
          </div>
        ) : null}

        {/* Order Items Snapshot Card */}
        <div className="bg-white rounded-2xl p-5 border border-[#d7e3d0] shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-[#0f1a0c] border-b border-[#d7e3d0] pb-2 flex items-center justify-between">
            <span>Ordered Items</span>
            <span className="text-xs font-medium text-[#3b4836]">
              {order.items?.length || 0} items
            </span>
          </h2>

          <div className="divide-y divide-[#d7e3d0]">
            {order.items?.map((item, idx) => (
              <div key={item.id || idx} className="py-2.5 flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#0f1a0c] bg-[#eef7e7] px-1.5 py-0.5 rounded border border-[#d7e3d0]">
                      {item.qty}x
                    </span>
                    <span className="text-xs font-bold text-[#0f1a0c]">
                      {item.name_snapshot}
                    </span>
                    {isNewAddon(order, item.created_at) && (
                      <span className="px-1 rounded bg-rose-600 text-white text-[9px] font-extrabold">NEW</span>
                    )}
                  </div>

                  {item.modifiers_snapshot && item.modifiers_snapshot.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1 pl-7">
                      {item.modifiers_snapshot.map((m, mIdx) => (
                        <span
                          key={mIdx}
                          className="text-[10px] font-medium bg-[#eef7e7] text-[#3b4836] px-1.5 py-0.5 rounded border border-[#d7e3d0]"
                        >
                          +{m.name} ({formatINR(m.extra_price)})
                        </span>
                      ))}
                    </div>
                  )}

                  {item.item_note && (
                    <p className="text-[11px] text-[#3b4836] italic mt-1 pl-7">
                      Note: &quot;{item.item_note}&quot;
                    </p>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-[#0f1a0c]">
                    {formatINR(
                      (item.price_snapshot +
                        (item.modifiers_snapshot?.reduce(
                          (sum, mod) => sum + (mod.extra_price || 0),
                          0
                        ) || 0)) *
                        item.qty
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Summary */}
          <div className="pt-3 border-t border-[#d7e3d0] space-y-1.5 text-xs text-[#3b4836]">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="font-semibold text-[#0f1a0c]">
                {formatINR(order.subtotal)}
              </span>
            </div>

            {order.discount_total > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount</span>
                <span>-{formatINR(order.discount_total)}</span>
              </div>
            )}

            {restaurant.gst_enabled && order.tax_total > 0 && (
              <>
                <div className="flex justify-between text-[11px]">
                  <span>CGST ({restaurant.gst_rate / 2}%)</span>
                  <span>{formatINR(order.tax_total / 2)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>SGST ({restaurant.gst_rate / 2}%)</span>
                  <span>{formatINR(order.tax_total / 2)}</span>
                </div>
              </>
            )}

            {order.round_off !== 0 && (
              <div className="flex justify-between text-[11px]">
                <span>Round Off</span>
                <span>{formatINR(order.round_off)}</span>
              </div>
            )}

            <div className="flex justify-between items-baseline pt-2 border-t border-[#d7e3d0] text-sm font-bold text-[#0f1a0c]">
              <span>Grand Total</span>
              <span className="text-base font-extrabold text-[#167a00]">
                {formatINR(order.grand_total)}
              </span>
            </div>

            {restaurant.push_cashback_enabled &&
              Number(restaurant.push_cashback_percent || 0) > 0 &&
              order.status !== "cancelled" &&
              order.discount_total <= 0 &&
              (() => {
                const pct = Math.min(Number(restaurant.push_cashback_percent || 0), 50);
                const estDiscount = Math.round(order.grand_total * pct) / 100;
                if (estDiscount <= 0) return null;
                return (
                  <button
                    type="button"
                    onClick={() => setPushSheetOpen(true)}
                    className="w-full flex items-center justify-between gap-2 text-[11px] font-bold text-[#167a00] bg-[#eef7e7] border border-[#167a00]/30 rounded-lg px-2.5 py-2 mt-1 cursor-pointer hover:bg-[#e1f0d6]"
                  >
                    <span>Enable alerts for {pct}% off this order</span>
                    <span className="tabular-nums shrink-0">-{formatINR(estDiscount)}</span>
                  </button>
                );
              })()}

            <div className="pt-2 text-center">
              <span
                className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                  order.payment_status === "paid"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {order.payment_status === "paid"
                  ? "✓ Paid at Counter"
                  : "Payment Due: Pay at counter by Cash or UPI"}
              </span>
            </div>
          </div>
        </div>

        {/* Add More Items Button */}
        <div className="text-center pt-2 space-y-2">
          {canAddItems ? (
            <button
              type="button"
              onClick={() => setShowAddItems(true)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#167a00] text-white text-xs font-bold shadow-sm hover:bg-[#0f5c00] active:scale-[0.98] transition"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Add to this order</span>
            </button>
          ) : (
          <Link
            href={
              isTakeaway
                ? `/${restaurant.slug}/takeaway`
                : `/${restaurant.slug}/${table?.slug || ""}`
            }
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#167a00] text-white text-xs font-bold shadow-sm hover:bg-[#0f5c00] active:scale-[0.98] transition"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Order More Items</span>
          </Link>
          )}

          {showAddItems && canAddItems && (
            <AddItemsDialog
              slug={restaurant.slug}
              title={`Add to order #${order.order_no}`}
              onSubmit={(items, requestId) =>
                addItemsByCustomerAction(restaurant.slug, {
                  public_token: order.public_token!,
                  request_id: requestId,
                  items,
                })
              }
              onAdded={() => void refreshOrderNow()}
              onClose={() => setShowAddItems(false)}
            />
          )}

          {isTakeaway && (
            <Link
              href="/my-orders"
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c] transition"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>View Past Takeaway Orders</span>
            </Link>
          )}
        </div>

        {/* Optional Loyalty Phone Link Card (Enables audience targeting like visited in 30d / VIP) */}
        {!order.customer_phone && !phoneLinked ? (
          <div className="bg-white rounded-2xl p-4 border border-[#d7e3d0] shadow-xs space-y-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#167a00]" />
              <span className="text-xs font-bold text-[#0f1a0c]">
                Unlock VIP Offers &amp; Regulars Rewards
              </span>
            </div>
            <p className="text-[11px] text-[#3b4836] leading-relaxed">
              Link your mobile number to earn visit counts and receive secret deals from {restaurant.name}.
            </p>
            {phoneError && (
              <p className="text-[10px] text-rose-600 font-medium">{phoneError}</p>
            )}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-[#3b4836] font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="w-full text-xs pl-10 pr-2.5 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:outline-none focus:ring-1 focus:ring-[#167a00]"
                />
              </div>
              <button
                type="button"
                onClick={handleLinkPhone}
                disabled={linkingPhone || phoneInput.length < 10}
                className="px-3.5 py-2 bg-[#0f1a0c] text-white text-xs font-semibold rounded-xl hover:bg-[#332A24] transition disabled:opacity-50 cursor-pointer"
              >
                {linkingPhone ? "Linking..." : "Link Phone"}
              </button>
            </div>
          </div>
        ) : phoneLinked ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Your phone is linked!{" "}
              {phoneCashbackMsg ? (
                <strong>{phoneCashbackMsg}</strong>
              ) : (
                "You are eligible for VIP regular offers & rewards."
              )}
            </span>
          </div>
        ) : null}

        {/* Controlled sheet opened by the sticky bar */}
        <PushOptInBanner
          slug={restaurant.slug}
          restaurantName={restaurant.name}
          orderToken={order.public_token || null}
          pushCashbackPercent={
            restaurant.push_cashback_enabled ? Number(restaurant.push_cashback_percent || 0) : 0
          }
          trigger="manual"
          isOpen={pushSheetOpen}
          onClose={() => setPushSheetOpen(false)}
          onSubscribedChange={setPushSubscribed}
          onDiscountApplied={() => void refreshOrderNow()}
        />
      </main>

      {/* Slim sticky bar while order is active and notifications are not yet enabled */}
      {isOrderActive && !pushSubscribed && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#0f1a0c] text-white border-t border-white/10 px-4 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))] shadow-lg">
          <div className="max-w-md mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Bell className="w-4 h-4 text-[#E0A526] shrink-0" />
              <span className="text-xs font-semibold truncate">
                Get a ping when your order is ready
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPushSheetOpen(true)}
              className="px-3.5 py-1.5 rounded-lg bg-[#167a00] hover:bg-[#0f5c00] text-white text-xs font-bold shrink-0 cursor-pointer transition"
            >
              Notify me
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
