"use client";

import React, { useState } from "react";
import { formatINR } from "@/lib/money";
import { PrintableReceiptData } from "../types";
import { Printer, X, MessageCircle, Check, AlertCircle } from "lucide-react";
import { buildWhatsAppBillUrl } from "../utils/whatsapp";
import { normalizeIndianPhone } from "@/lib/phone";
import { recordWhatsAppBillSentAction } from "@/features/marketing/actions";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: PrintableReceiptData | null;
  slug?: string;
}

export function ReceiptModal({ isOpen, onClose, data, slug }: ReceiptModalProps) {
  const [showPhonePrompt, setShowPhonePrompt] = useState(false);
  const [customPhone, setCustomPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [whatsappSent, setWhatsappSent] = useState(false);

  if (!isOpen || !data) return null;

  const { restaurant, order, billBreakdown, payments } = data;
  const currentSlug = slug || order.table_label.toLowerCase();

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppClick = () => {
    const existingPhone = order.customer_phone;
    if (existingPhone) {
      const norm = normalizeIndianPhone(existingPhone);
      if (norm.isValid && norm.normalized) {
        dispatchWhatsApp(norm.normalized);
        return;
      }
    }

    // No valid phone on file, prompt staff inline
    setShowPhonePrompt(true);
  };

  const dispatchWhatsApp = async (phone: string) => {
    const res = buildWhatsAppBillUrl({
      restaurantName: restaurant.name,
      restaurantSlug: slug || "cafe",
      invoiceNo: order.bill_number || `ORD-${order.order_no}`,
      grandTotal: billBreakdown.grandTotal,
      publicToken: order.public_token,
      phone,
    });

    if (res.error || !res.url || !res.normalizedPhone) {
      setPhoneError(res.error || "Failed to generate WhatsApp link.");
      return;
    }

    // Open WhatsApp in new window / tab
    window.open(res.url, "_blank");
    setWhatsappSent(true);
    setShowPhonePrompt(false);

    // Asynchronously record audit log and order update if slug is available
    if (slug) {
      recordWhatsAppBillSentAction(slug, order.id, res.normalizedPhone).catch(console.error);
    }

    setTimeout(() => setWhatsappSent(false), 4000);
  };

  const handleCustomPhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);

    const norm = normalizeIndianPhone(customPhone);
    if (!norm.isValid || !norm.normalized) {
      setPhoneError(norm.error || "Please enter a valid 10-digit mobile number.");
      return;
    }

    dispatchWhatsApp(norm.normalized);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      {/* On-Screen Container (hidden during browser print) */}
      <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#d7e3d0] space-y-4 animate-in fade-in zoom-in-95 duration-150 relative print:p-0 print:border-none print:shadow-none print:max-w-none print:w-full">
        {/* Modal Toolbar (hidden when printing) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-[#d7e3d0] print:hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <h3 className="text-sm font-bold text-[#0f1a0c] font-display">
                Bill Receipt Preview
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition sm:hidden"
              aria-label="Close receipt preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-1.5 w-full sm:w-auto">
            <button
              onClick={handleWhatsAppClick}
              className={`flex-1 sm:flex-none justify-center inline-flex items-center gap-1 px-2.5 py-2 sm:py-1.5 rounded-lg text-white text-xs font-bold transition shadow-xs ${
                whatsappSent ? "bg-emerald-700" : "bg-emerald-600 hover:bg-emerald-700"
              }`}
              title="Send bill on WhatsApp"
            >
              {whatsappSent ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Sent!</span>
                </>
              ) : (
                <>
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-none justify-center inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="hidden sm:inline-flex p-1 rounded-lg text-slate-400 hover:text-slate-600 transition"
              aria-label="Close receipt preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* WhatsApp Phone Prompt Box (hidden when printing) */}
        {showPhonePrompt && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-2 text-xs print:hidden animate-in fade-in duration-150">
            <div className="flex items-center justify-between font-bold text-emerald-900">
              <span className="flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                Send Bill via WhatsApp
              </span>
              <button
                type="button"
                onClick={() => setShowPhonePrompt(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-emerald-800">
              Enter customer mobile number to share digital receipt link:
            </p>
            <form onSubmit={handleCustomPhoneSubmit} className="flex gap-2">
              <input
                type="tel"
                required
                autoFocus
                value={customPhone}
                onChange={(e) => setCustomPhone(e.target.value)}
                placeholder="10-digit mobile"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 text-xs bg-white text-ink focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg font-bold text-xs hover:bg-emerald-700 transition shrink-0"
              >
                Send
              </button>
            </form>
            {phoneError && (
              <p className="text-[10px] text-rose-600 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3 h-3" />
                {phoneError}
              </p>
            )}
          </div>
        )}

        {/* Printable Thermal Receipt Canvas (80mm width standard) */}
        <div
          id="cryemic-printable-receipt"
          className="bg-white text-black p-4 font-mono text-[11px] leading-tight select-text border border-[#d7e3d0] rounded-xl print:border-none print:p-0 print:m-0 print:w-[72mm] print:text-black mx-auto max-w-[300px]"
        >
          {/* Header */}
          <div className="text-center space-y-0.5 pb-2">
            <h1 className="text-sm font-black uppercase tracking-wider font-sans">
              {restaurant.name}
            </h1>
            {restaurant.address && (
              <p className="text-[10px] text-slate-700">{restaurant.address}</p>
            )}
            {(restaurant.city || restaurant.pincode) && (
              <p className="text-[10px] text-slate-700">
                {[restaurant.city, restaurant.state, restaurant.pincode]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
            {restaurant.phone && (
              <p className="text-[10px] text-slate-700">Phone: {restaurant.phone}</p>
            )}
            {restaurant.gstin && (
              <p className="text-[10px] font-bold text-slate-900 mt-0.5">
                GSTIN: {restaurant.gstin}
              </p>
            )}
            {restaurant.receipt_header && (
              <p className="text-[10px] text-slate-600 italic pt-1 whitespace-pre-line">
                {restaurant.receipt_header}
              </p>
            )}
          </div>

          <div className="border-t border-dashed border-slate-400 my-1.5" />

          {/* Meta Info */}
          <div className="space-y-0.5 text-[10px]">
            <div className="flex justify-between">
              <span>Bill No:</span>
              <strong className="text-[11px]">
                {order.bill_number || `DF-ORD-${order.order_no}`}
              </strong>
            </div>
            <div className="flex justify-between">
              <span>Date:</span>
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}{" "}
                {new Date().toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Table / Order:</span>
              <span className="font-bold">{order.table_label}</span>
            </div>
            {order.customer_name && (
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>{order.customer_name}</span>
              </div>
            )}
            {order.customer_phone && (
              <div className="flex justify-between">
                <span>Phone:</span>
                <span>{order.customer_phone}</span>
              </div>
            )}
          </div>

          <div className="border-t border-dashed border-slate-400 my-1.5" />

          {/* Items Header */}
          <div className="flex justify-between font-bold text-[10px] uppercase pb-1">
            <span className="w-8">Qty</span>
            <span className="flex-1 text-left">Item</span>
            <span className="text-right w-16">Amount</span>
          </div>

          {/* Item Lines */}
          <div className="space-y-1.5 py-1">
            {order.items.map((item, idx) => (
              <div key={item.id || idx}>
                <div className="flex justify-between items-start">
                  <span className="w-8 font-bold">{item.qty}x</span>
                  <span className="flex-1 text-left">{item.name_snapshot}</span>
                  <span className="text-right w-16 tabular-nums">
                    {(
                      (item.price_snapshot +
                        (item.modifiers_snapshot?.reduce(
                          (sum, m) => sum + (m.extra_price || 0),
                          0
                        ) || 0)) *
                      item.qty
                    ).toFixed(2)}
                  </span>
                </div>
                {item.modifiers_snapshot && item.modifiers_snapshot.length > 0 && (
                  <div className="text-[9px] text-slate-600 pl-8">
                    {item.modifiers_snapshot.map((m) => `+${m.name}`).join(", ")}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-slate-400 my-1.5" />

          {/* Calculations */}
          <div className="space-y-1 text-[10px]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">
                {billBreakdown.itemsSubtotal.toFixed(2)}
              </span>
            </div>

            {billBreakdown.discountAmount > 0 && (
              <div className="flex justify-between text-slate-700">
                <span>Discount</span>
                <span className="tabular-nums">
                  -{billBreakdown.discountAmount.toFixed(2)}
                </span>
              </div>
            )}

            {billBreakdown.taxTotal > 0 && (
              <>
                <div className="flex justify-between text-slate-700">
                  <span>CGST ({billBreakdown.cgstRate}%)</span>
                  <span className="tabular-nums">
                    {billBreakdown.cgstAmount.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-700">
                  <span>SGST ({billBreakdown.sgstRate}%)</span>
                  <span className="tabular-nums">
                    {billBreakdown.sgstAmount.toFixed(2)}
                  </span>
                </div>
              </>
            )}

            {billBreakdown.roundOff !== 0 && (
              <div className="flex justify-between text-slate-700">
                <span>Round Off</span>
                <span className="tabular-nums">
                  {billBreakdown.roundOff > 0 ? "+" : ""}
                  {billBreakdown.roundOff.toFixed(2)}
                </span>
              </div>
            )}

            <div className="border-t border-black pt-1.5 flex justify-between items-baseline font-bold text-xs">
              <span>GRAND TOTAL</span>
              <span className="text-sm font-sans font-black">
                {formatINR(billBreakdown.grandTotal)}
              </span>
            </div>
          </div>

          <div className="border-t border-dashed border-slate-400 my-1.5" />

          {/* Payment Method Breakdown */}
          <div className="space-y-0.5 text-[10px]">
            <span className="font-bold block">Payment Breakdown:</span>
            {payments.map((p, idx) => (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between text-slate-700">
                  <span className="uppercase">
                    {p.method === "wallet" ? "🎁 REWARD REDEEMED" : p.method}
                  </span>
                  <span className="tabular-nums font-semibold">
                    {formatINR(p.amount)}
                  </span>
                </div>
                {p.amount_received != null && Number(p.amount_received) > Number(p.amount) && (
                  <div className="flex justify-between text-[9px] text-slate-500 pl-2">
                    <span>Tendered: {formatINR(Number(p.amount_received))}</span>
                    <span>Change: {formatINR(Number(p.change_returned || 0))}</span>
                  </div>
                )}
              </div>
            ))}

            {Number(order.roundup_credit || 0) > 0 && (
              <div className="pt-1 mt-1 border-t border-dotted border-slate-300 text-slate-800 flex justify-between font-bold">
                <span>✨ REWARD ADDED:</span>
                <span>+{formatINR(Number(order.roundup_credit))}</span>
              </div>
            )}

            {Number(order.push_cashback_credit || 0) > 0 && (
              <div className="pt-1 mt-1 border-t border-dotted border-slate-300 text-slate-800 flex justify-between font-bold">
                <span>ALERT CASHBACK:</span>
                <span>+{formatINR(Number(order.push_cashback_credit))}</span>
              </div>
            )}
          </div>

          <div className="border-t border-dashed border-slate-400 my-1.5" />

          {/* Footer Note */}
          <div className="text-center space-y-1 pt-1 text-[9px] text-slate-600">
            {restaurant.receipt_footer ? (
              <p className="whitespace-pre-line font-medium text-slate-800">
                {restaurant.receipt_footer}
              </p>
            ) : (
              <p className="font-medium text-slate-800">Thank you for dining with us!</p>
            )}
            <p className="text-[8px] text-slate-400">
              Cryemic POS • Powered by Cloud SaaS • Computer Generated
            </p>
          </div>
          <div className="mp-receipt-edge -mx-4 -mb-4 mt-3 print:hidden" aria-hidden="true" />
        </div>

        {/* Modal Bottom Buttons (hidden when printing) */}
        <div className="flex gap-2 print:hidden pt-2">
          <button
            onClick={handleWhatsAppClick}
            className="flex-1 py-2.5 rounded-full bg-wash text-ink border border-[#2b9a0038] text-xs font-bold hover:bg-[#dff0d4] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 text-brand-deep" />
            <span>Send on WhatsApp</span>
          </button>
          <button
            onClick={handlePrint}
            className="mp-cta-pill flex-1 py-2.5 text-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
