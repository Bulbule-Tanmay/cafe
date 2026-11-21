"use client";

import React, { useState } from "react";
import { formatINR, round2 } from "@/lib/money";

export function GstCalculatorClient() {
  const [subtotal, setSubtotal] = useState<number>(1200);
  const [discountPercent, setDiscountPercent] = useState<number>(10);
  const [gstRate, setGstRate] = useState<number>(5);

  const discountAmount = round2((subtotal * discountPercent) / 100);
  const taxableAmount = Math.max(0, subtotal - discountAmount);

  const halfRate = gstRate / 2;
  const cgstAmount = round2((taxableAmount * halfRate) / 100);
  const sgstAmount = round2((taxableAmount * halfRate) / 100);
  const totalTax = cgstAmount + sgstAmount;

  const rawGrandTotal = taxableAmount + totalTax;
  const roundedGrandTotal = Math.round(rawGrandTotal);
  const roundOff = round2(roundedGrandTotal - rawGrandTotal);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E7DFD3] shadow-xs space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-xs font-bold text-[#1F1A17] mb-1.5">
            Gross Item Subtotal (₹)
          </label>
          <input
            type="number"
            min={1}
            max={100000}
            value={subtotal}
            onChange={(e) => setSubtotal(Math.max(0, Number(e.target.value)))}
            className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] text-[#1F1A17]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1A17] mb-1.5">
            Discount (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={discountPercent}
            onChange={(e) => setDiscountPercent(Math.min(100, Math.max(0, Number(e.target.value))))}
            className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] text-[#1F1A17]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1A17] mb-1.5">
            GST Tax Slab
          </label>
          <select
            value={gstRate}
            onChange={(e) => setGstRate(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm font-semibold rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] text-[#1F1A17]"
          >
            <option value={5}>5% (Standard Restaurant Rate without ITC)</option>
            <option value={18}>18% (Luxury / Hotel Restaurant Rate)</option>
            <option value={0}>0% (Exempt F&amp;B Items)</option>
          </select>
        </div>
      </div>

      {/* Tax Breakdown Invoice Receipt Card */}
      <div className="max-w-md mx-auto bg-[#FAF7F2] p-6 rounded-2xl border border-[#E7DFD3] space-y-3 text-xs">
        <div className="text-center pb-2 border-b border-[#E7DFD3]">
          <span className="font-display font-bold text-sm text-[#1F1A17]">Sample Tax Invoice Calculation</span>
        </div>

        <div className="flex justify-between text-[#554D47]">
          <span>Gross Subtotal</span>
          <span className="font-semibold text-[#1F1A17] tabular-nums">{formatINR(subtotal)}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Discount ({discountPercent}%)</span>
            <span className="font-semibold tabular-nums">- {formatINR(discountAmount)}</span>
          </div>
        )}

        <div className="flex justify-between text-[#554D47] font-semibold border-t border-[#E7DFD3] pt-2">
          <span>Taxable Amount</span>
          <span className="text-[#1F1A17] tabular-nums">{formatINR(taxableAmount)}</span>
        </div>

        <div className="flex justify-between text-[#554D47]">
          <span>CGST ({halfRate}%)</span>
          <span className="tabular-nums">{formatINR(cgstAmount)}</span>
        </div>

        <div className="flex justify-between text-[#554D47]">
          <span>SGST ({halfRate}%)</span>
          <span className="tabular-nums">{formatINR(sgstAmount)}</span>
        </div>

        {roundOff !== 0 && (
          <div className="flex justify-between text-[#6F655C]">
            <span>Round-off</span>
            <span className="tabular-nums">{roundOff > 0 ? `+${roundOff.toFixed(2)}` : roundOff.toFixed(2)}</span>
          </div>
        )}

        <div className="flex justify-between text-base font-black text-[#1F1A17] border-t-2 border-[#1F1A17] pt-3">
          <span>Net Customer Payable</span>
          <span className="tabular-nums text-[#B8402A]">{formatINR(roundedGrandTotal)}</span>
        </div>
      </div>
    </div>
  );
}