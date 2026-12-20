"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ShieldAlert, Check, X, Loader2, MapPinOff } from "lucide-react";
import { formatINR } from "@/lib/money";
import { createClient } from "@/lib/supabase/client";
import { soundEffects } from "../utils/sound-effects";
import { updateOrderStatusAction, getLiveOrdersAction } from "../actions";
import type { OrderRecord } from "../types";

interface AwaitingConfirmationTrayProps {
  restaurantId: string;
  restaurantSlug: string;
  orders?: OrderRecord[];
  initialOrders?: OrderRecord[];
  standalone?: boolean;
  onChanged?: () => void;
}

const REJECT_PRESETS = [
  "Guest not at table",
  "Unverified remote order",
  "Duplicate order",
];

/**
 * Displays dine-in orders held as awaiting_confirmation (borderline or unavailable location).
 * Keeps them off the KDS until staff explicitly Confirm (moves to 'pending') or Reject (with reason).
 */
export function AwaitingConfirmationTray({
  restaurantId,
  restaurantSlug,
  orders: controlledOrders,
  initialOrders = [],
  standalone = false,
  onChanged,
}: AwaitingConfirmationTrayProps) {
  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(initialOrders);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState(REJECT_PRESETS[0]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set(initialOrders.map((o) => o.id)));

  const displayOrders = controlledOrders ?? localOrders;

  const refreshLocal = useCallback(
    async (playSound: boolean) => {
      try {
        const res = await getLiveOrdersAction(restaurantSlug);
        if (res.success && res.data?.awaitingOrders) {
          const incoming = res.data.awaitingOrders;
          if (playSound && incoming.some((o) => !seenIdsRef.current.has(o.id))) {
            soundEffects.playNewOrderChime();
          }
          seenIdsRef.current = new Set(incoming.map((o) => o.id));
          setLocalOrders(incoming);
        }
      } catch {
        // Non-blocking fallback
      }
    },
    [restaurantSlug]
  );

  // When mounted standalone (e.g. inside POSTerminal), subscribe to realtime updates + chime
  useEffect(() => {
    if (!standalone) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`awaiting-confirm-${restaurantId}`)
      .on("broadcast", { event: "new_order" }, () => void refreshLocal(true))
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `restaurant_id=eq.${restaurantId}`,
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (payload: any) => void refreshLocal(payload.eventType === "INSERT")
      )
      .subscribe();

    const poll = setInterval(() => void refreshLocal(true), 15000);
    return () => {
      clearInterval(poll);
      supabase.removeChannel(channel);
    };
  }, [standalone, restaurantId, refreshLocal]);

  if (displayOrders.length === 0) {
    return null;
  }

  const handleConfirm = async (orderId: string) => {
    setBusyId(orderId);
    setErrorMsg(null);
    const res = await updateOrderStatusAction(restaurantSlug, {
      order_id: orderId,
      status: "pending",
    });
    setBusyId(null);

    if (!res.success) {
      setErrorMsg(res.error || "Could not confirm order.");
      return;
    }

    soundEffects.playAcknowledgeBeep();
    if (standalone) {
      setLocalOrders((prev) => prev.filter((o) => o.id !== orderId));
    }
    onChanged?.();
  };

  const handleReject = async (orderId: string) => {
    setBusyId(orderId);
    setErrorMsg(null);
    const finalReason = reason.trim() || "Rejected by staff";
    const res = await updateOrderStatusAction(restaurantSlug, {
      order_id: orderId,
      status: "cancelled",
      rejection_reason: finalReason,
    });
    setBusyId(null);

    if (!res.success) {
      setErrorMsg(res.error || "Could not reject order.");
      return;
    }

    setRejectingId(null);
    setReason(REJECT_PRESETS[0]);
    if (standalone) {
      setLocalOrders((prev) => prev.filter((o) => o.id !== orderId));
    }
    onChanged?.();
  };

  return (
    <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-950 flex items-center gap-2">
              <span>Needs Staff Confirmation</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[11px] tabular-nums">
                {displayOrders.length}
              </span>
            </h3>
            <p className="text-[11px] text-amber-900/80">
              Location was unavailable or borderline. Not on KDS until confirmed.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5">
          {errorMsg}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {displayOrders.map((order) => {
          const isBusy = busyId === order.id;
          const isRejecting = rejectingId === order.id;
          const itemsSummary = (order.items || [])
            .map((i) => `${i.qty}× ${i.name_snapshot}`)
            .join(", ");

          return (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-amber-300 p-3 shadow-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-black text-[#1F1A17] font-display">
                      #{order.order_no}
                    </span>
                    <span className="text-xs font-bold text-[#B8402A]">
                      {order.table_label || "Table"}
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-800 font-semibold flex items-center gap-1 mt-0.5">
                    <MapPinOff className="w-3 h-3 shrink-0" />
                    <span>
                      {order.location_distance_m !== null && order.location_distance_m !== undefined
                        ? `~${order.location_distance_m} m (borderline)`
                        : "Location unavailable"}
                    </span>
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#1F1A17] tabular-nums">
                  {formatINR(order.grand_total)}
                </span>
              </div>

              {itemsSummary && (
                <p className="text-[11px] text-[#6F655C] line-clamp-2">{itemsSummary}</p>
              )}

              {isRejecting ? (
                <div className="space-y-2 pt-1 border-t border-amber-100">
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full text-xs border border-[#E7DFD3] rounded-lg px-2 py-1.5 bg-[#FAF7F2] text-[#1F1A17]"
                  >
                    {REJECT_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleReject(order.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 disabled:opacity-50"
                    >
                      {isBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Reject Order"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setRejectingId(null)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E7DFD3] text-xs font-semibold text-[#6F655C]"
                    >
                      Back
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleConfirm(order.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                  >
                    {isBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Confirm</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setRejectingId(order.id);
                      setReason(REJECT_PRESETS[0]);
                    }}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 text-rose-700 text-xs font-bold hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
