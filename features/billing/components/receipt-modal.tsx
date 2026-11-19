"use client";

import React from "react";
import { formatINR } from "@/lib/money";
import { PrintableReceiptData } from "../types";
import { Printer, X, Download } from "lucide-react";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: PrintableReceiptData | null;
}

export function ReceiptModal({ isOpen, onClose, data }: ReceiptModalProps) {
  if (!isOpen || !data) return null;

  const { restaurant, order, billBreakdown, payments } = data;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      {/* On-Screen Container (hidden during browser print) */}
      <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-[#E7DFD3] space-y-4 animate-in fade-in zoom-in-95 duration-150 relative print:p-0 print:border-none print:shadow-none print:max-w-none print:w-full">
        {/* Modal Toolbar (hidden when printing) */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3] print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <h3 className="text-sm font-bold text-[#1F1A17] font-display">
              Bill Receipt Preview
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Bill</span>
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Thermal Receipt Canvas (80mm width standard) */}
        <div
          id="dineflow-printable-receipt"
          className="bg-white text-black p-4 font-mono text-[11px] leading-tight select-text border border-[#E7DFD3] rounded-xl print:border-none print:p-0 print:m-0 print:w-[72mm] print:text-black mx-auto max-w-[300px]"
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
              <div key={idx} className="flex justify-between text-slate-700">
                <span className="uppercase">{p.method}</span>
                <span className="tabular-nums font-semibold">
                  {formatINR(p.amount)}
                </span>
              </div>
            ))}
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
              DineFlow POS • Powered by Cloud SaaS • Computer Generated
            </p>
          </div>
        </div>

        {/* Modal Bottom Buttons (hidden when printing) */}
        <div className="flex gap-2 print:hidden pt-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-[#E7DFD3] text-xs font-bold text-[#6F655C] hover:bg-slate-50 transition"
          >
            Done
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] transition shadow-xs flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
