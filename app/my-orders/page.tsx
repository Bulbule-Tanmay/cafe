"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { getDinerOrdersAction } from "@/features/orders/actions";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronRight,
  RotateCw,
  Search,
  ArrowLeft,
  Sparkles,
  Phone,
  Store,
  ExternalLink,
} from "lucide-react";

interface DinerOrder {
  id: string;
  orderNo: string;
  publicToken: string | null;
  restaurantName: string;
  restaurantSlug: string;
  orderType: string;
  status: string;
  grandTotal: number;
  pickupCode: string | null;
  pickupEstimatedAt: string | null;
  createdAt: string;
  items: Array<{ name: string; qty: number; price: number }>;
}

export default function MyOrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<DinerOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchOrders = useCallback(async (phoneToSearch: string) => {
    const clean = phoneToSearch.replace(/\D/g, "").slice(-10);
    if (clean.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    try {
      localStorage.setItem("cryemic_diner_phone", clean);
    } catch {
      // Ignore
    }

    const res = await getDinerOrdersAction(clean);
    setLoading(false);
    setSearched(true);

    if (res.success && res.data) {
      setOrders(res.data);
    } else {
      setErrorMessage(res.error || "Failed to load orders");
    }
  }, []);

  // Auto-load if phone stored in localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("cryemic_diner_phone");
      if (stored && stored.length === 10) {
        window.setTimeout(() => {
          setPhone(stored);
          void fetchOrders(stored);
        }, 0);
      }
    } catch {
      // Ignore
    }
  }, [fetchOrders]);

  const activeOrders = orders.filter(
    (o) => o.status === "pending" || o.status === "accepted" || o.status === "preparing" || o.status === "ready"
  );
  const pastOrders = orders.filter(
    (o) => o.status === "served" || o.status === "completed" || o.status === "cancelled"
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col items-center pb-20">
      {/* Top Header */}
      <header className="w-full bg-white border-b border-[#E7DFD3] sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6F655C] hover:text-[#1F1A17] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore Cafés</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/my-rewards"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg hover:bg-amber-100 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>My Rewards</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full max-w-2xl px-4 pt-6 space-y-6">
        {/* Title Bar */}
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
            My Orders &amp; Receipts
          </h1>
          <p className="text-xs text-[#6F655C]">
            Track active takeaway orders, find your 4-digit pickup code, or reorder from your favorite cafés.
          </p>
        </div>

        {/* Phone Lookup Card */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E7DFD3] shadow-xs space-y-3">
          <label className="text-xs font-bold text-[#1F1A17] block">
            Enter your mobile number to view orders:
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void fetchOrders(phone);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#6F655C]">
                +91
              </span>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9876543210"
                className="w-full pl-11 pr-3 py-2.5 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] text-xs font-mono font-bold text-[#1F1A17] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8402A]"
              />
            </div>
            <button
              type="submit"
              disabled={loading || phone.length < 10}
              className="px-5 py-2.5 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              {loading ? (
                <>
                  <RotateCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Looking up...</span>
                </>
              ) : (
                <>
                  <Search className="w-3.5 h-3.5" />
                  <span>Find Orders</span>
                </>
              )}
            </button>
          </form>

          {errorMessage && (
            <p className="text-xs text-rose-600 font-medium">{errorMessage}</p>
          )}
        </div>

        {/* ACTIVE ORDERS SECTION */}
        {activeOrders.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <h2 className="text-sm font-bold text-[#1F1A17] uppercase tracking-wider">
                Live &amp; Preparing ({activeOrders.length})
              </h2>
            </div>

            <div className="space-y-3">
              {activeOrders.map((order) => {
                const trackingUrl = `/${order.restaurantSlug}/order/${order.publicToken || order.id}`;
                const isReady = order.status === "ready";

                return (
                  <div
                    key={order.id}
                    className={`rounded-2xl p-4 sm:p-5 border shadow-xs transition ${
                      isReady
                        ? "bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-400/30"
                        : "bg-white border-[#E7DFD3]"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7DFD3]/80">
                      <div>
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-[#B8402A]" />
                          <h3 className="font-display font-bold text-base text-[#1F1A17]">
                            {order.restaurantName}
                          </h3>
                        </div>
                        <p className="text-xs text-[#6F655C] mt-0.5">
                          Order #{order.orderNo} · {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                            isReady
                              ? "bg-emerald-100 text-emerald-800 border-emerald-300 animate-pulse"
                              : "bg-amber-100 text-amber-900 border-amber-300"
                          }`}
                        >
                          {isReady ? "Ready for Pickup!" : "In Kitchen"}
                        </span>
                      </div>
                    </div>

                    {/* Pickup Code Display */}
                    {order.pickupCode && (
                      <div className="my-3 p-3 rounded-xl bg-amber-500/10 border border-amber-300/80 flex items-center justify-between text-amber-950">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="w-4 h-4 text-amber-800" />
                          <span className="text-xs font-bold uppercase tracking-wider">Pickup Code</span>
                        </div>
                        <span className="font-display text-2xl font-black tracking-widest tabular-nums">
                          #{order.pickupCode}
                        </span>
                      </div>
                    )}

                    {/* Items & Total */}
                    <div className="text-xs text-[#6F655C] space-y-1 mb-3">
                      {order.items.map((i, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>{i.qty}× {i.name}</span>
                          <span className="tabular-nums font-semibold">{formatINR(i.price * i.qty)}</span>
                        </div>
                      ))}
                      <div className="pt-2 border-t border-[#E7DFD3] flex justify-between font-bold text-sm text-[#1F1A17]">
                        <span>Grand Total</span>
                        <span className="text-[#B8402A] tabular-nums">{formatINR(order.grandTotal)}</span>
                      </div>
                    </div>

                    {/* Track Button */}
                    <Link
                      href={trackingUrl}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1F1A17] text-white text-xs font-bold hover:bg-[#332A24] transition shadow-xs"
                    >
                      <span>Open Live Tracker</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PAST ORDERS SECTION */}
        {pastOrders.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold text-[#1F1A17] uppercase tracking-wider">
              Past Orders ({pastOrders.length})
            </h2>

            <div className="space-y-3">
              {pastOrders.map((order) => {
                const isCancelled = order.status === "cancelled";
                const reorderUrl = `/${order.restaurantSlug}/takeaway`;

                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 border border-[#E7DFD3] shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-sm text-[#1F1A17]">
                          {order.restaurantName}
                        </h3>
                        <p className="text-xs text-[#6F655C] mt-0.5">
                          #{order.orderNo} · {new Date(order.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isCancelled
                            ? "bg-rose-100 text-rose-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {isCancelled ? "Cancelled" : "Completed"}
                      </span>
                    </div>

                    <div className="text-xs text-[#6F655C]">
                      <span>{order.items.map((i) => `${i.qty}× ${i.name}`).join(", ")}</span>
                    </div>

                    <div className="pt-2 border-t border-[#E7DFD3] flex items-center justify-between">
                      <span className="text-xs font-black text-[#1F1A17]">
                        {formatINR(order.grandTotal)}
                      </span>

                      <Link
                        href={reorderUrl}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#F3EDE2] border border-[#E7DFD3] text-xs font-bold text-[#1F1A17] transition shadow-2xs"
                      >
                        <RotateCw className="w-3 h-3 text-[#B8402A]" />
                        <span>Reorder</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Empty state when searched but no orders */}
        {searched && orders.length === 0 && !loading && (
          <div className="bg-white rounded-2xl p-8 border border-[#E7DFD3] text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-800 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1F1A17]">No Takeaway Orders Found</h3>
              <p className="text-xs text-[#6F655C] mt-1 max-w-sm mx-auto">
                We couldn&apos;t find any orders placed with +91 {phone}. Check if you entered the same number used during checkout.
              </p>
            </div>
            <Link
              href="/explore"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs"
            >
              <span>Explore Nearby Cafés</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
