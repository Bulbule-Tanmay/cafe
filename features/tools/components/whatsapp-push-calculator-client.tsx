"use client";

import React, { useState } from "react";
import { formatINR } from "@/lib/money";
import { TrendingDown, Sparkles } from "lucide-react";

export function WhatsAppPushCalculatorClient() {
  const [subscribers, setSubscribers] = useState<number>(3000);
  const [campaignsPerMonth, setCampaignsPerMonth] = useState<number>(4);
  const [whatsappCostPerMsg, setWhatsappCostPerMsg] = useState<number>(0.85);

  const totalMonthlyMessages = subscribers * campaignsPerMonth;
  const monthlyWhatsAppSpend = totalMonthlyMessages * whatsappCostPerMsg;
  const cryemicMonthlySpend = 499;
  const monthlySavings = Math.max(0, monthlyWhatsAppSpend - cryemicMonthlySpend);
  const annualSavings = monthlySavings * 12;

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E7DFD3] shadow-xs space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label className="block text-xs font-bold text-[#1F1A17] mb-1.5">
            Diner Database Size
          </label>
          <div className="space-y-1">
            <input
              type="range"
              min={500}
              max={25000}
              step={500}
              value={subscribers}
              onChange={(e) => setSubscribers(Number(e.target.value))}
              className="w-full accent-[#B8402A]"
            />
            <div className="flex justify-between text-xs font-semibold text-[#1F1A17]">
              <span>500</span>
              <span className="text-[#B8402A] font-bold">{subscribers.toLocaleString("en-IN")} diners</span>
              <span>25,000</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1A17] mb-1.5">
            Broadcasts per Month
          </label>
          <div className="space-y-1">
            <input
              type="range"
              min={1}
              max={16}
              step={1}
              value={campaignsPerMonth}
              onChange={(e) => setCampaignsPerMonth(Number(e.target.value))}
              className="w-full accent-[#B8402A]"
            />
            <div className="flex justify-between text-xs font-semibold text-[#1F1A17]">
              <span>1/mo</span>
              <span className="text-[#B8402A] font-bold">{campaignsPerMonth} alerts/month</span>
              <span>16/mo</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1A17] mb-1.5">
            WhatsApp Rate / Msg
          </label>
          <select
            value={whatsappCostPerMsg}
            onChange={(e) => setWhatsappCostPerMsg(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] font-semibold text-[#1F1A17]"
          >
            <option value={0.78}>₹0.78 (Standard Meta Marketing Rate)</option>
            <option value={0.85}>₹0.85 (Meta + Typical BSP Fee)</option>
            <option value={0.95}>₹0.95 (High-Tier Third Party Gateway)</option>
          </select>
        </div>
      </div>

      {/* Results Matrix */}
      <div className="pt-4 border-t border-[#E7DFD3] grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#E7DFD3] space-y-1">
          <span className="text-[11px] font-semibold text-[#6F655C] uppercase tracking-wide">
            Monthly WhatsApp API Bill
          </span>
          <p className="font-display text-2xl font-black text-rose-700 tabular-nums">
            {formatINR(monthlyWhatsAppSpend)}
          </p>
          <p className="text-[10px] text-[#8C827A]">
            {totalMonthlyMessages.toLocaleString("en-IN")} messages × ₹{whatsappCostPerMsg}
          </p>
        </div>

        <div className="bg-[#FAF7F2] p-5 rounded-2xl border border-[#E7DFD3] space-y-1">
          <span className="text-[11px] font-semibold text-[#6F655C] uppercase tracking-wide">
            Cryemic Web Push
          </span>
          <p className="font-display text-2xl font-black text-[#1F1A17] tabular-nums">
            ₹499
          </p>
          <p className="text-[10px] text-emerald-700 font-semibold">
            Unlimited alerts · ₹0 per message
          </p>
        </div>

        <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200 space-y-1">
          <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Monthly Cash Saved</span>
          </span>
          <p className="font-display text-2xl font-black text-emerald-700 tabular-nums">
            {formatINR(monthlySavings)}
          </p>
          <p className="text-[10px] text-emerald-800 font-bold">
            {formatINR(annualSavings)} saved per year!
          </p>
        </div>
      </div>
    </div>
  );
}