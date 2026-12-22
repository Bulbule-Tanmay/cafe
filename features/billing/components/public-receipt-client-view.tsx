"use client";

import React from "react";
import Image from "next/image";
import { formatINR } from "@/lib/money";
import { Printer, CheckCircle2, AlertTriangle } from "lucide-react";

interface OrderItemRow {
  id: string;
  name_snapshot: string;
  price_snapshot: number;
  qty: number;
  modifiers_snapshot?: Array<{
    name?: string;
    extra_price?: number;
  }>;
}

interface PaymentRow {
  id: string;
  method: string;
  amount: number;
  amount_received?: number | null;
  change_returned?: number | null;
  roundup_credit?: number | null;
  created_at: string;
}

interface PublicReceiptClientViewProps {
  order: {
    id: string;
    order_no: string;
    bill_number: string | null;
    payment_status: string;
    subtotal: number;
    tax_total: number;
    discount_total: number;
    round_off: number;
    grand_total: number;
    roundup_credit?: number | null;
    wallet_redeemed?: number | null;
    created_at: string;
  };
  restaurant: {
    name: string;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    gstin: string | null;
    receipt_header: string | null;
    receipt_footer: string | null;
  };
  items: OrderItemRow[];
  payments: PaymentRow[];
  upiQrDataUrl: string | null;
}

export function PublicReceiptClientView({
  order,
  restaurant,
  items,
  payments,
  upiQrDataUrl,
}: PublicReceiptClientViewProps) {
  const handlePrint = () => {
    window.print();
  };

  const isPaid = order.payment_status === "paid";
  const formattedDate = new Date(order.created_at).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-[#eef7e7]/55 text-[#0f1a0c] flex flex-col items-center justify-center p-4 selection:bg-[#45c800]/30">
      {/* Top Action Bar (hidden during printing) */}
      <div className="max-w-sm w-full flex items-center justify-between mb-3 print:hidden">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#3b4836]">
          Digital Bill Receipt
        </span>
        <button
          onClick={handlePrint}
          className="mp-cta-pill h-9 px-4 text-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Thermal Receipt Card */}
      <div className="max-w-sm w-full print:max-w-none print:w-full">
      <div className="mp-receipt p-6 space-y-4 print:p-0 print:border-none print:shadow-none print:rounded-none">
        {/* Receipt Header */}
        <div className="text-center space-y-1 pb-2">
          <h1 className="text-base font-black uppercase tracking-wider font-sans text-ink">
            {restaurant.name}
          </h1>
          {restaurant.address && (
            <p className="text-[11px] text-[#3b4836]">{restaurant.address}</p>
          )}
          {(restaurant.city || restaurant.pincode) && (
            <p className="text-[11px] text-[#3b4836]">
              {[restaurant.city, restaurant.state, restaurant.pincode]
                .filter(Boolean)
                .join(", ")}
            </p>
          )}
          {restaurant.phone && (
            <p className="text-[11px] text-[#3b4836]">Phone: {restaurant.phone}</p>
          )}
          {restaurant.gstin && (
            <p className="text-[11px] font-bold text-ink mt-0.5">
              GSTIN: {restaurant.gstin}
            </p>
          )}
          {restaurant.receipt_header && (
            <p className="text-[11px] text-[#3b4836] italic pt-1 whitespace-pre-line">
              {restaurant.receipt_header}
            </p>
          )}
        </div>

        <div className="border-t border-dashed border-[#c2d4b8] my-2" />

        {/* Bill Meta */}
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-muted">Invoice No:</span>
            <strong className="text-ink font-mono">
              {order.bill_number || `ORD-${order.order_no}`}
            </strong>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Date:</span>
            <span className="text-ink">{formattedDate}</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-muted">Status:</span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isPaid
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {isPaid ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Paid</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                  <span>Unpaid</span>
                </>
              )}
            </span>
          </div>
        </div>

        <div className="border-t border-dashed border-[#c2d4b8] my-2" />

        {/* Items Table */}
        <div className="space-y-2 text-xs">
          <div className="flex justify-between text-[11px] font-bold text-muted border-b border-[#d7e3d0] pb-1">
            <span>Item</span>
            <span>Total</span>
          </div>

          <div className="space-y-1.5 divide-y divide-[#eef7e7]">
            {items.map((it) => {
              const unitPrice = Number(it.price_snapshot);
              let modsTotal = 0;
              if (Array.isArray(it.modifiers_snapshot)) {
                for (const m of it.modifiers_snapshot) {
                  modsTotal += Number(m.extra_price || 0);
                }
              }
              const itemTotal = (unitPrice + modsTotal) * it.qty;

              return (
                <div key={it.id} className="pt-1.5 space-y-0.5">
                  <div className="flex justify-between text-ink font-medium">
                    <span>
                      {it.name_snapshot} <span className="text-muted">× {it.qty}</span>
                    </span>
                    <span className="tabular-nums font-mono">{formatINR(itemTotal)}</span>
                  </div>

                  {Array.isArray(it.modifiers_snapshot) &&
                    it.modifiers_snapshot.map((m, mIdx) => (
                      <div
                        key={mIdx}
                        className="text-[10px] text-muted pl-2 flex justify-between italic"
                      >
                        <span>+ {m.name}</span>
                        {Number(m.extra_price || 0) > 0 && (
                          <span>+{formatINR(Number(m.extra_price) * it.qty)}</span>
                        )}
                      </div>
                    ))}
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-t border-dashed border-[#c2d4b8] my-2" />

        {/* Totals Breakdown */}
        <div className="space-y-1 text-xs">
          <div className="flex justify-between text-muted">
            <span>Items Subtotal</span>
            <span className="tabular-nums font-mono">{formatINR(Number(order.subtotal))}</span>
          </div>

          {Number(order.discount_total) > 0 && (
            <div className="flex justify-between text-emerald-600 font-semibold">
              <span>Discount</span>
              <span className="tabular-nums font-mono">- {formatINR(Number(order.discount_total))}</span>
            </div>
          )}

          {Number(order.tax_total) > 0 && (
            <>
              <div className="flex justify-between text-muted text-[11px]">
                <span>CGST (2.5%)</span>
                <span className="tabular-nums font-mono">
                  {formatINR(Number(order.tax_total) / 2)}
                </span>
              </div>
              <div className="flex justify-between text-muted text-[11px]">
                <span>SGST (2.5%)</span>
                <span className="tabular-nums font-mono">
                  {formatINR(Number(order.tax_total) / 2)}
                </span>
              </div>
            </>
          )}

          {Number(order.round_off) !== 0 && (
            <div className="flex justify-between text-muted text-[11px]">
              <span>Round-off</span>
              <span className="tabular-nums font-mono">
                {Number(order.round_off) > 0 ? "+" : ""}
                {Number(order.round_off).toFixed(2)}
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-[#c2d4b8] flex justify-between font-bold text-sm text-ink">
            <span>Grand Total</span>
            <span className="tabular-nums text-[#167a00] font-display text-base font-black">
              {formatINR(Number(order.grand_total))}
            </span>
          </div>
        </div>

        {/* Voluntary Round-up Rewards Celebration Badge */}
        {Number(order.roundup_credit || 0) > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-center space-y-0.5">
            <p className="text-xs font-bold text-amber-900">
              ✨ ₹{Number(order.roundup_credit).toFixed(2)} Credited to Your Rewards!
            </p>
            <p className="text-[10px] text-amber-700">
              Voluntary change round-up saved for your next visit at this cafe.
            </p>
          </div>
        )}

        {/* Payments Section */}
        {payments.length > 0 && (
          <div className="pt-2 border-t border-dashed border-[#c2d4b8] space-y-1.5 text-xs">
            <span className="text-muted text-[11px] font-semibold">Payment Details:</span>
            {payments.map((p) => (
              <div key={p.id} className="text-ink text-[11px] space-y-0.5">
                <div className="flex justify-between">
                  <span className="capitalize font-medium">
                    {p.method === "wallet" ? "🎁 Cryemic Rewards Redeemed" : `${p.method} Settlement`}
                  </span>
                  <span className="tabular-nums font-mono font-bold">{formatINR(Number(p.amount))}</span>
                </div>
                {p.amount_received != null && Number(p.amount_received) > Number(p.amount) && (
                  <div className="text-[10px] text-muted pl-2 flex justify-between">
                    <span>Cash Tendered: {formatINR(Number(p.amount_received))}</span>
                    <span>Change Returned: {formatINR(Number(p.change_returned || 0))}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Dynamic UPI QR for unpaid orders */}
        {!isPaid && upiQrDataUrl && (
          <div className="p-4 bg-[#eef7e7] rounded-xl border border-[#d7e3d0] text-center space-y-2 mt-2">
            <p className="text-[11px] font-bold text-ink">Scan &amp; Pay via UPI</p>
            <div className="relative w-44 h-44 mx-auto bg-white p-2 rounded-lg border border-[#d7e3d0]">
              <Image
                src={upiQrDataUrl}
                alt="UPI Payment QR Code"
                fill
                className="object-contain p-1"
                unoptimized
              />
            </div>
            <p className="text-[10px] text-muted">
              Accepts GPay, PhonePe, Paytm, BHIM and all banking apps.
            </p>
          </div>
        )}

        {/* Footer */}
        {restaurant.receipt_footer && (
          <div className="text-center pt-2 border-t border-dashed border-[#c2d4b8] text-[10px] text-[#3b4836] whitespace-pre-line italic">
            {restaurant.receipt_footer}
          </div>
        )}

        <div className="pt-3 space-y-2 text-center" aria-hidden="true">
          <div className="mp-barcode max-w-[200px] mx-auto opacity-75 print:hidden" />
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#3b4836]">
            Powered by Cryemic POS • Thank you for dining with us!
          </p>
        </div>
      </div>
      <div className="mp-receipt-edge print:hidden" aria-hidden="true" />
      </div>
    </div>
  );
}
