"use client";

import { X, Minus, Plus, Tag, User, Phone, Loader2 } from "lucide-react";
import { FoodMark } from "@/components/ui/food-mark";
import { Button } from "@/components/ui/button";
import { formatINR, calculateBill } from "@/lib/money";
import { CartItem } from "../types";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  restaurant: {
    id: string;
    name: string;
    slug: string;
    gst_enabled: boolean;
    gst_rate: number;
    prices_include_gst: boolean;
    upi_id: string | null;
  };
  table?: {
    id?: string;
    label: string;
    slug?: string;
    section?: string | null;
  } | null;
  orderType?: "dine_in" | "takeaway";
  onOrderTypeChange?: (type: "dine_in" | "takeaway") => void;
  acceptsTakeaway?: boolean;
  takeawayPrepMin?: number;
  cart: CartItem[];
  onUpdateQty: (cartLineId: string, delta: number) => void;
  onUpdateItemNote: (cartLineId: string, note: string) => void;
  orderNote: string;
  setOrderNote: (note: string) => void;
  customerName: string;
  setCustomerName: (name: string) => void;
  customerPhone: string;
  setCustomerPhone: (phone: string) => void;
  marketingConsent: boolean;
  setMarketingConsent: (consent: boolean) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  appliedCoupon: { code: string; discountAmount: number } | null;
  couponError: string | null;
  applyingCoupon: boolean;
  onApplyCoupon: () => void;
  onRemoveCoupon: () => void;
  billBreakdown: ReturnType<typeof calculateBill>;
  pushCashbackPercent?: number;
  pushSubscribed?: boolean;
  onOpenPushAlerts?: () => void;
  placingOrder: boolean;
  orderError: string | null;
  onPlaceOrder: () => void;
  honeypot: string;
  setHoneypot: (v: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  restaurant,
  table,
  orderType = "dine_in",
  onOrderTypeChange,
  acceptsTakeaway = false,
  takeawayPrepMin = 15,
  cart,
  onUpdateQty,
  onUpdateItemNote,
  orderNote,
  setOrderNote,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  marketingConsent,
  setMarketingConsent,
  couponCode,
  setCouponCode,
  appliedCoupon,
  couponError,
  applyingCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  billBreakdown,
  pushCashbackPercent = 0,
  pushSubscribed = false,
  onOpenPushAlerts,
  placingOrder,
  orderError,
  onPlaceOrder,
  honeypot,
  setHoneypot,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const isTakeaway = orderType === "takeaway";
  const cleanPhone = customerPhone.replace(/\D/g, "").slice(-10);
  const isPhoneInvalidForTakeaway = isTakeaway && (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-[480px] bg-surface rounded-t-[16px] sm:rounded-[12px] border border-line shadow-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-line flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-ink">
              {isTakeaway ? "Review Takeaway Order" : "Review Order"}
            </h3>
            <p className="text-xs text-muted">
              {isTakeaway
                ? `🥡 Pay at Pickup · ${restaurant.name}`
                : `${table?.label || "Table"} · ${restaurant.name}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 overflow-y-auto flex-1 text-xs">
          {/* Order Type Toggle (if cafe accepts takeaway) */}
          {acceptsTakeaway && onOrderTypeChange && (
            <div className="flex bg-[#eef7e7] p-1 rounded-xl border border-line gap-1">
              {table && (
                <button
                  type="button"
                  onClick={() => onOrderTypeChange("dine_in")}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                    !isTakeaway
                      ? "bg-white text-ink shadow-2xs border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  🍽️ Dine-In ({table.label})
                </button>
              )}
              <button
                type="button"
                onClick={() => onOrderTypeChange("takeaway")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition ${
                  isTakeaway
                    ? "bg-amber-100 text-amber-950 shadow-2xs border border-amber-300"
                    : "text-muted hover:text-ink"
                }`}
              >
                🥡 Takeaway (Pickup)
              </button>
            </div>
          )}

          {/* Takeaway Prep Time Banner */}
          {isTakeaway && (
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-300 flex items-center justify-between text-amber-950">
              <span className="font-semibold text-xs">⚡ Estimated Kitchen Prep</span>
              <span className="font-bold text-xs bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200">
                ~{takeawayPrepMin} mins
              </span>
            </div>
          )}

          {orderError && (
            <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
              {orderError}
            </div>
          )}

          {/* Items in cart */}
          <div className="divide-y divide-line">
            {cart.map((c) => {
              const unitPrice =
                c.basePrice +
                c.selectedModifiers.reduce((s, m) => s + m.extraPrice, 0);

              return (
                <div key={c.id} className="py-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <FoodMark isVeg={c.isVeg} size="sm" />
                        <span className="font-semibold text-ink text-sm">{c.name}</span>
                      </div>

                      {c.selectedModifiers.length > 0 && (
                        <p className="text-[11px] text-muted italic mt-0.5">
                          {c.selectedModifiers.map((m) => m.name).join(", ")}
                        </p>
                      )}

                      <span className="text-xs font-bold tabular-nums text-ink mt-0.5 block">
                        {formatINR(unitPrice * c.qty)}
                      </span>
                    </div>

                    {/* Stepper */}
                    <div className="flex items-center gap-2 border border-line rounded-[6px] px-2 py-1">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(c.id, -1)}
                        className="text-muted hover:text-ink"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold tabular-nums text-xs min-w-4 text-center">
                        {c.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(c.id, 1)}
                        className="text-muted hover:text-ink"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* Per-item note */}
                  <input
                    type="text"
                    value={c.itemNote}
                    onChange={(e) => onUpdateItemNote(c.id, e.target.value)}
                    placeholder="Note for chef (e.g. less ice, extra hot)..."
                    className="w-full text-[11px] p-1.5 rounded-[4px] bg-[#eef7e7] border border-line placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              );
            })}
          </div>

          {/* Overall Order Note */}
          <div>
            <label className="block text-[11px] font-semibold text-ink mb-1">
              Special Instructions (Optional)
            </label>
            <input
              type="text"
              value={orderNote}
              onChange={(e) => setOrderNote(e.target.value)}
              placeholder="e.g. Bring drinks together"
              className="w-full text-xs p-2 rounded-[6px] border border-line bg-surface placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Customer Details */}
          <div className="p-3 bg-[#eef7e7] rounded-[8px] border border-line space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-ink block">
                {isTakeaway
                  ? "Pickup Contact (Required for 4-digit code)"
                  : "Diner Details (Optional for updates & loyalty)"}
              </span>
              {isTakeaway && (
                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                  Mandatory Phone
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <User className="w-3.5 h-3.5 text-muted absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your name"
                  className="w-full pl-8 pr-2 py-1.5 text-xs rounded-[6px] border border-line bg-surface"
                />
              </div>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-muted absolute left-2.5 top-2.5" />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={isTakeaway ? "Phone (10 digits) *" : "Phone (10 digits)"}
                  maxLength={10}
                  className={`w-full pl-8 pr-2 py-1.5 text-xs rounded-[6px] border bg-surface font-mono ${
                    isPhoneInvalidForTakeaway && customerPhone.length > 0
                      ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                      : isTakeaway
                      ? "border-amber-400 focus:ring-1 focus:ring-amber-500"
                      : "border-line"
                  }`}
                />
              </div>
            </div>

            {isPhoneInvalidForTakeaway && (
              <p className="text-[10px] text-amber-800 font-medium">
                ⚠️ Valid 10-digit mobile number required to generate your pickup code.
              </p>
            )}

            {/* WhatsApp Bill & Marketing Consent Checkbox */}
            <div className="flex items-start gap-2 pt-1 text-[11px] text-muted">
              <input
                type="checkbox"
                id="order-mktg-consent"
                checked={marketingConsent}
                onChange={(e) => setMarketingConsent(e.target.checked)}
                className="mt-0.5 rounded border-line text-primary focus:ring-primary/40 cursor-pointer"
              />
              <label htmlFor="order-mktg-consent" className="cursor-pointer leading-tight select-none">
                Send digital bill receipt &amp; promotional offers on WhatsApp
              </label>
            </div>
          </div>

          {/* Coupon Code Section */}
          <div className="p-3 bg-[#eef7e7] rounded-[8px] border border-line space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-primary" />
                Have a Promo Code?
              </span>
              {appliedCoupon && (
                <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                  Applied
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                disabled={!!appliedCoupon}
                value={appliedCoupon ? appliedCoupon.code : couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. WELCOME20"
                className="flex-1 uppercase font-mono px-2.5 py-1.5 text-xs rounded-[6px] border border-line bg-white text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={onRemoveCoupon}
                  className="px-3 py-1.5 text-xs text-rose-600 border border-rose-300 rounded-[6px] hover:bg-rose-50 font-semibold"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!couponCode.trim() || applyingCoupon}
                  onClick={onApplyCoupon}
                  className="px-3.5 py-1.5 text-xs bg-primary text-white rounded-[6px] hover:bg-primary/90 font-semibold disabled:opacity-50 transition"
                >
                  {applyingCoupon ? "..." : "Apply"}
                </button>
              )}
            </div>
            {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
          </div>

          {/* Hidden Honeypot */}
          <input
            type="text"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
          />

          {/* Bill Breakdown */}
          <div className="p-3 bg-[#eef7e7] rounded-[8px] border border-line space-y-1.5 text-xs">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatINR(billBreakdown.itemsSubtotal)}</span>
            </div>

            {billBreakdown.discountAmount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="tabular-nums">- {formatINR(billBreakdown.discountAmount)}</span>
              </div>
            )}

            {restaurant.gst_enabled && (
              <>
                <div className="flex justify-between text-muted">
                  <span>CGST ({billBreakdown.cgstRate}%)</span>
                  <span className="tabular-nums">{formatINR(billBreakdown.cgstAmount)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>SGST ({billBreakdown.sgstRate}%)</span>
                  <span className="tabular-nums">{formatINR(billBreakdown.sgstAmount)}</span>
                </div>
              </>
            )}

            {billBreakdown.roundOff !== 0 && (
              <div className="flex justify-between text-muted text-[11px]">
                <span>Round-off</span>
                <span className="tabular-nums">
                  {billBreakdown.roundOff > 0 ? "+" : ""}
                  {billBreakdown.roundOff.toFixed(2)}
                </span>
              </div>
            )}

            {(() => {
              const estAlertDiscount =
                pushCashbackPercent > 0
                  ? Math.round(billBreakdown.grandTotal * Math.min(pushCashbackPercent, 50)) / 100
                  : 0;
              const previewTotal =
                pushSubscribed && estAlertDiscount > 0
                  ? Math.max(0, Math.round(billBreakdown.grandTotal - estAlertDiscount))
                  : billBreakdown.grandTotal;
              return (
                <>
                  {pushSubscribed && estAlertDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Alert Discount ({pushCashbackPercent}%)</span>
                      <span className="tabular-nums">- {formatINR(estAlertDiscount)}</span>
                    </div>
                  )}

                  <div className="pt-2 border-t border-line flex justify-between font-bold text-sm text-ink">
                    <span>Grand Total</span>
                    <span className="tabular-nums text-primary font-display text-base">
                      {formatINR(previewTotal)}
                    </span>
                  </div>

                  {!pushSubscribed && estAlertDiscount > 0 && (
                    <div className="mt-2 p-2.5 rounded-[6px] bg-white border border-primary/30 flex items-center justify-between gap-2 text-[11px]">
                      <div>
                        <span className="font-bold text-primary block">
                          Get {pushCashbackPercent}% Off This Order
                        </span>
                        <span className="text-[10px] text-muted">
                          Approve order-ready notifications to deduct {formatINR(estAlertDiscount)} now.
                        </span>
                      </div>
                      {onOpenPushAlerts ? (
                        <button
                          type="button"
                          onClick={onOpenPushAlerts}
                          className="px-2.5 py-1 rounded-[6px] bg-primary text-white font-bold text-[10px] shrink-0 cursor-pointer hover:bg-primary/90"
                        >
                          Save {formatINR(estAlertDiscount)}
                        </button>
                      ) : (
                        <span className="font-extrabold text-primary tabular-nums shrink-0">
                          -{formatINR(estAlertDiscount)}
                        </span>
                      )}
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          <p className="text-[11px] text-muted text-center italic">
            {isTakeaway
              ? "Payment is Pay at Pickup at the café counter via Cash, UPI, or Card."
              : "Payment is not charged online. Pay directly at the counter or to your server via cash or UPI."}
          </p>
        </div>

        {/* Place Order CTA */}
        <div className="p-4 border-t border-line bg-surface">
          <Button
            onClick={onPlaceOrder}
            disabled={placingOrder || cart.length === 0 || (isTakeaway && isPhoneInvalidForTakeaway)}
            className="w-full h-11 text-sm font-semibold"
          >
            {placingOrder ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Sending to Kitchen...
              </>
            ) : isTakeaway ? (
              `Confirm Takeaway Order (${formatINR(billBreakdown.grandTotal)})`
            ) : (
              `Confirm & Place Order (${formatINR(billBreakdown.grandTotal)})`
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
