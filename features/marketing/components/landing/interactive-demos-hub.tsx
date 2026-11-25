"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Calculator,
  QrCode,
  ChefHat,
  Receipt,
  TrendingUp,
  Send,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle2,
  Volume2,
  VolumeX,
  ArrowRight,
  Signal,
  Wifi,
  BatteryFull,
} from "lucide-react";
import { FauxQr } from "./visuals";
import { cn } from "@/lib/utils";

type DemoTab = "push" | "calculator" | "menu" | "kds" | "billing" | "attribution";

export function InteractiveDemosHub() {
  const [activeTab, setActiveTab] = useState<DemoTab>("push");

  return (
    <section id="demo" aria-labelledby="demos-heading" className="py-20 sm:py-28 bg-[#181210] text-white relative isolate overflow-hidden">
      {/* Background atmosphere */}
      <div className="absolute inset-0 -z-10 lp-dots-light opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 -z-10 w-[800px] h-[400px] rounded-full bg-primary/25 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-accent bg-accent/15 px-3.5 py-1 rounded-full border border-accent/20">
            Interactive Test Kitchen
          </span>
          <h2
            id="demos-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white text-balance"
          >
            Try the tools that run and grow your café
          </h2>
          <p className="text-base sm:text-lg text-white/75 leading-relaxed">
            Test the live push composer, calculate your WhatsApp savings, simulate a kitchen ticket, and build a 50/50 GST receipt.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="w-full overflow-x-auto lp-hide-scroll -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
          <div className="flex w-max min-w-full justify-start md:justify-center md:flex-wrap items-center gap-2 sm:gap-2.5">
            {[
              { id: "push" as const, label: "Live Push Composer", icon: Bell },
              { id: "calculator" as const, label: "WhatsApp Savings Calc", icon: Calculator },
              { id: "menu" as const, label: "Interactive Table QR", icon: QrCode },
              { id: "kds" as const, label: "KDS Board Simulator", icon: ChefHat },
              { id: "billing" as const, label: "GST & Dynamic UPI", icon: Receipt },
              { id: "attribution" as const, label: "24h ROI Attribution", icon: TrendingUp },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "shrink-0 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2",
                    isActive
                      ? "bg-primary text-white shadow-[0_8px_20px_-6px_rgba(184,64,42,0.8)] border border-primary-light"
                      : "bg-white/10 text-white/70 hover:bg-white/15 hover:text-white border border-white/10"
                  )}
                >
                  <Icon className="w-3.5 h-3.5 text-accent" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab content containers */}
        <div className="rounded-[32px] bg-[#221B17] border border-white/10 p-6 sm:p-10 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.8)]">
          {activeTab === "push" && <PushComposerDemo />}
          {activeTab === "calculator" && <SavingsCalculatorDemo />}
          {activeTab === "menu" && <InteractiveMenuDemo />}
          {activeTab === "kds" && <KdsSimulatorDemo />}
          {activeTab === "billing" && <GstBillBuilderDemo />}
          {activeTab === "attribution" && <RoiAttributionDemo />}
        </div>
      </div>
    </section>
  );
}

/* =========================================================================
   1. Live Push Composer Demo
   ========================================================================= */
function PushComposerDemo() {
  const [cafeName, setCafeName] = useState("Cafe Mocha");
  const [title, setTitle] = useState("🌧️ Rainy Afternoon Treat");
  const [message, setMessage] = useState(
    "Free cinnamon roll with any pour-over before 6 PM today! Tap to view menu."
  );
  const [sentCount, setSentCount] = useState(0);
  const [time, setTime] = useState("10:30");

  useEffect(() => {
    const tick = setInterval(() => {
      const d = new Date();
      setTime(d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    }, 60000);
    return () => clearInterval(tick);
  }, []);

  const templates = [
    {
      label: "☕ Rainy Day",
      title: "☕ Rainy Day Special",
      body: "Pouring outside? Free handmade biscuit with any Cappuccino or Cold Brew today!",
    },
    {
      label: "⚡ Happy Hour",
      title: "⚡ Happy Hour (4–7 PM)",
      body: "Buy 1 Artisanal Iced Latte, Get 1 on the house. Drop in before 7 PM!",
    },
    {
      label: "🥐 Fresh Bakes",
      title: "🥐 Warm Butter Croissants",
      body: "Fresh batch just pulled from the oven. 20% off for the next 45 minutes on table QR orders.",
    },
  ];

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-7 space-y-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent">Template Presets</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {templates.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setTitle(tpl.title);
                  setMessage(tpl.body);
                  setSentCount((c) => c + 1);
                }}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border cursor-pointer",
                  title === tpl.title
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                )}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="comp-cafe" className="block text-xs font-bold text-white/80 mb-1.5">Café Name</label>
            <input
              id="comp-cafe"
              type="text"
              value={cafeName}
              onChange={(e) => setCafeName(e.target.value)}
              maxLength={30}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-primary transition"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="comp-title" className="block text-xs font-bold text-white/80">Headline</label>
              <span className="text-[11px] text-white/40 tabular-nums">{title.length}/45</span>
            </div>
            <input
              id="comp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={45}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-primary transition"
            />
          </div>
          <div>
            <div className="flex justify-between mb-1">
              <label htmlFor="comp-msg" className="block text-xs font-bold text-white/80">Notification Body</label>
              <span className="text-[11px] text-white/40 tabular-nums">{message.length}/120</span>
            </div>
            <textarea
              id="comp-msg"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={120}
              className="w-full px-4 py-2.5 text-sm rounded-xl bg-white/5 border border-white/15 text-white placeholder:text-white/40 focus:outline-none focus:border-primary resize-none transition"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setSentCount((c) => c + 1)}
            className="lp-shine px-6 py-3 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send test broadcast
          </button>
          <p className="text-xs text-white/60 flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5 text-accent" />
            Zero per-message fees · No WhatsApp 48h template queue
          </p>
        </div>
      </div>

      {/* Phone Lock-Screen Preview */}
      <div className="lg:col-span-5 flex justify-center">
        <div className="relative w-full max-w-[310px] rounded-[42px] bg-[#0E0B09] p-[10px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.1)_inset]">
          <div className="relative rounded-[34px] overflow-hidden bg-gradient-to-b from-[#2E1812] via-[#1E100C] to-[#120906] min-h-[460px] px-4 pt-3 pb-6 text-white">
            <div className="flex items-center justify-between text-[11px] text-white/70 px-1">
              <span className="tabular-nums">{time}</span>
              <span className="w-20 h-4 rounded-full bg-black" />
              <span className="flex items-center gap-1"><Signal className="w-3 h-3" /><Wifi className="w-3 h-3" /><BatteryFull className="w-3.5 h-3.5" /></span>
            </div>

            <div className="text-center mt-7 mb-7">
              <p className="text-[11px] text-white/60">Lock-Screen Notification</p>
              <p className="font-display text-5xl font-light tracking-tight tabular-nums mt-0.5">{time}</p>
            </div>

            <div
              key={sentCount}
              className={cn(
                "rounded-2xl bg-white/95 backdrop-blur-xl p-3.5 text-[#1F1A17] shadow-xl border border-white/50",
                sentCount > 0 && "lp-notif-in"
              )}
            >
              <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-black/5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-4 h-4 rounded bg-primary text-white flex items-center justify-center shrink-0">
                    <Bell className="w-2.5 h-2.5" />
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider truncate">{cafeName}</span>
                </div>
                <span className="text-[9px] text-[#6F655C] font-semibold">now</span>
              </div>
              <p className="text-xs font-bold leading-snug">{title || "Special Offer"}</p>
              <p className="text-[11px] text-[#554D47] leading-snug mt-1">{message || "Tap to view menu."}</p>
              <div className="mt-2.5 pt-1.5 border-t border-black/5 flex items-center justify-between text-[10px] font-extrabold text-primary">
                <span>Tap to view offer</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>

            <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
              <span className="w-24 h-1 rounded-full bg-white/40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. WhatsApp vs Push Savings Calculator Demo
   ========================================================================= */
function SavingsCalculatorDemo() {
  const [regulars, setRegulars] = useState(2500);
  const [campaignsPerMonth, setCampaignsPerMonth] = useState(4);

  // Sourced rates: Meta India rate is ₹0.75 - ₹0.90 per marketing conversation
  const waRatePerMsg = 0.85;
  const totalMsgsMonth = regulars * campaignsPerMonth;
  const waCostMonth = Math.round(totalMsgsMonth * waRatePerMsg);
  const waCostYear = waCostMonth * 12;

  const cryemicMonthly = 499;
  const savingsMonth = Math.max(0, waCostMonth - cryemicMonthly);
  const savingsYear = savingsMonth * 12;

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-6 space-y-6">
        <div className="space-y-1.5">
          <h3 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Calculate your monthly &amp; annual marketing savings
          </h3>
          <p className="text-sm text-white/75 leading-relaxed">
            WhatsApp charges ₹0.75 to ₹0.90 per message in India. With Cryemic, unlimited Web Push is included in your ₹499/month fee.
          </p>
        </div>

        {/* Sliders */}
        <div className="space-y-5 bg-white/5 border border-white/10 rounded-2xl p-5">
          <div>
            <div className="flex justify-between items-center text-xs font-bold mb-2">
              <span className="text-white/80">Number of Regular Diners</span>
              <span className="font-display text-base text-accent tabular-nums">{regulars.toLocaleString("en-IN")} diners</span>
            </div>
            <input
              type="range"
              min={500}
              max={15000}
              step={250}
              value={regulars}
              onChange={(e) => setRegulars(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-white/40 mt-1">
              <span>500</span>
              <span>7,500</span>
              <span>15,000</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs font-bold mb-2">
              <span className="text-white/80">Campaigns / Broadcasts per Month</span>
              <span className="font-display text-base text-accent tabular-nums">{campaignsPerMonth} broadcasts/mo</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={campaignsPerMonth}
              onChange={(e) => setCampaignsPerMonth(Number(e.target.value))}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-white/40 mt-1">
              <span>1 (Weekly specials)</span>
              <span>6</span>
              <span>12 (3/week)</span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-white/50">
          * Based on Meta Business Help Center official marketing rate of ~₹0.85/conversation in India. Cryemic flat fee ₹499/mo GST inclusive.
        </p>
      </div>

      {/* Comparison & Savings Card */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-3xl bg-gradient-to-br from-primary/25 via-[#2A1611] to-[#1F120E] border border-primary/30 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="grid grid-cols-2 gap-4 pb-6 border-b border-white/10">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/60">WhatsApp API Cost</p>
              <p className="font-display text-2xl sm:text-3xl font-black text-danger tabular-nums mt-1">
                ₹{waCostMonth.toLocaleString("en-IN")}
              </p>
              <span className="text-[11px] text-white/50">per month</span>
            </div>

            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-accent">Cryemic Web Push</p>
              <p className="font-display text-2xl sm:text-3xl font-black text-white tabular-nums mt-1">
                ₹0
              </p>
              <span className="text-[11px] text-accent font-semibold">Included in ₹499</span>
            </div>
          </div>

          {/* Animated Highlight Rupee Total */}
          <div className="rounded-2xl bg-white/10 p-4 sm:p-5 border border-white/15 text-center space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">You Keep In Your Pocket</p>
            <p className="font-display text-4xl sm:text-5xl font-black text-white tabular-nums">
              ₹{savingsYear.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-white/80 font-medium">
              saved every year (₹{savingsMonth.toLocaleString("en-IN")}/month)
            </p>
          </div>

          <div className="space-y-2 text-xs text-white/80">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span>Zero phone number spam bans or account suspensions</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
              <span>Full table QR ordering, KDS and GST billing included</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. Interactive Table QR Menu Demo
   ========================================================================= */
function InteractiveMenuDemo() {
  const [milk, setMilk] = useState<"Whole" | "Oat" | "Almond">("Oat");
  const [sweetness, setSweetness] = useState<"None" | "Less" | "Regular">("Less");
  const [cartItems, setCartItems] = useState([
    { id: "flat-white", name: "Flat White", basePrice: 180, qty: 1 },
    { id: "brownie", name: "Sea Salt Dark Brownie", basePrice: 175, qty: 1 },
  ]);

  const milkPrice = milk === "Oat" ? 30 : milk === "Almond" ? 35 : 0;
  const subtotal =
    cartItems.reduce((sum, item) => {
      const extra = item.id === "flat-white" ? milkPrice : 0;
      return sum + (item.basePrice + extra) * item.qty;
    }, 0);

  const gstRate = 0.05; // 5% standalone restaurant GST
  const cgst = subtotal * (gstRate / 2);
  const sgst = subtotal * (gstRate / 2);
  const totalTax = cgst + sgst;
  const rawTotal = subtotal + totalTax;
  const roundedTotal = Math.round(rawTotal);
  const roundOff = Number((roundedTotal - rawTotal).toFixed(2));

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-6 space-y-5">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent">Diner Perspective</span>
          <h3 className="font-display text-2xl font-extrabold tracking-tight text-white mt-1">
            Tap modifiers &amp; watch the statutory GST split calculate live
          </h3>
          <p className="text-sm text-white/75 leading-relaxed mt-1">
            Diners configure dishes directly in Safari or Chrome. No app download. 5% GST is split equally into 2.5% CGST and 2.5% SGST with exact rupee round-off.
          </p>
        </div>

        {/* Customization controls */}
        <div className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-4">
          <div>
            <p className="text-xs font-bold text-white/90 mb-2">Flat White · Milk Options</p>
            <div className="flex gap-2">
              {[
                { id: "Whole" as const, label: "Whole Farm (+₹0)" },
                { id: "Oat" as const, label: "Oat (+₹30)" },
                { id: "Almond" as const, label: "Almond (+₹35)" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMilk(opt.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer",
                    milk === opt.id
                      ? "bg-primary text-white border-primary"
                      : "bg-white/5 border-white/15 text-white/70 hover:bg-white/10"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-white/90 mb-2">Sweetness Level</p>
            <div className="flex gap-2">
              {(["None", "Less", "Regular"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSweetness(lvl)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer",
                    sweetness === lvl
                      ? "bg-primary text-white border-primary"
                      : "bg-white/5 border-white/15 text-white/70 hover:bg-white/10"
                  )}
                >
                  {lvl} Sweet
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-white/60">
          <CheckCircle2 className="w-4 h-4 text-success" />
          <span>FSSAI Veg/Non-veg badges displayed beside each item</span>
        </div>
      </div>

      {/* Cart Drawer Simulation Phone */}
      <div className="lg:col-span-6 flex justify-center">
        <div className="w-full max-w-[340px] rounded-[32px] bg-white text-[#1F1A17] p-5 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3]">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">Table 4 Order Cart</p>
              <p className="font-display text-base font-extrabold">Cafe Mocha · Indiranagar</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-success/10 text-success">
              Live Cart
            </span>
          </div>

          <div className="space-y-3">
            {cartItems.map((item) => {
              const extra = item.id === "flat-white" ? milkPrice : 0;
              const itemTotal = (item.basePrice + extra) * item.qty;
              return (
                <div key={item.id} className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#1F1A17]">{item.name}</p>
                    {item.id === "flat-white" && (
                      <p className="text-[10px] text-[#6F655C]">
                        {milk} Milk · {sweetness} Sweetness
                      </p>
                    )}
                  </div>
                  <span className="font-bold tabular-nums">₹{itemTotal}</span>
                </div>
              );
            })}
          </div>

          {/* Tax Breakdown */}
          <div className="pt-3 border-t border-dashed border-[#E7DFD3] space-y-1.5 text-xs text-[#554D47]">
            <div className="flex justify-between">
              <span>Item Subtotal</span>
              <span className="tabular-nums">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>CGST (2.5%)</span>
              <span className="tabular-nums">₹{cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>SGST (2.5%)</span>
              <span className="tabular-nums">₹{sgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[11px] text-[#6F655C]">
              <span>Round-off</span>
              <span className="tabular-nums">
                {roundOff >= 0 ? `+₹${roundOff.toFixed(2)}` : `-₹${Math.abs(roundOff).toFixed(2)}`}
              </span>
            </div>
            <div className="pt-2 border-t border-[#E7DFD3] flex justify-between font-bold text-sm text-[#1F1A17]">
              <span>Total Payable</span>
              <span className="font-display text-base font-black text-primary tabular-nums">
                ₹{roundedTotal}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="w-full py-3 rounded-full bg-primary text-white text-xs font-bold shadow-md hover:bg-primary-hover transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            Place order to kitchen <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   4. Live KDS Board Simulator Demo
   ========================================================================= */
interface KdsTicket {
  id: string;
  orderNo: string;
  table: string;
  items: string[];
  status: "pending" | "preparing" | "ready" | "paid";
  elapsedMin: number;
}

function KdsSimulatorDemo() {
  const [chimeEnabled, setChimeEnabled] = useState(false);
  const [tickets, setTickets] = useState<KdsTicket[]>([
    {
      id: "t1",
      orderNo: "#102",
      table: "T4",
      items: ["2× Flat White (Oat)", "1× Scone"],
      status: "pending",
      elapsedMin: 1,
    },
    {
      id: "t2",
      orderNo: "#103",
      table: "T2",
      items: ["1× Dark Mocha", "1× Sea Salt Brownie"],
      status: "preparing",
      elapsedMin: 4,
    },
    {
      id: "t3",
      orderNo: "#101",
      table: "T7",
      items: ["1× Citrus Cold Brew"],
      status: "ready",
      elapsedMin: 7,
    },
    {
      id: "t4",
      orderNo: "#100",
      table: "T1",
      items: ["1× Filter Coffee", "1× Toastie"],
      status: "paid",
      elapsedMin: 12,
    },
  ]);

  const advanceTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus =
          t.status === "pending"
            ? "preparing"
            : t.status === "preparing"
            ? "ready"
            : t.status === "ready"
            ? "paid"
            : "pending";
        return { ...t, status: nextStatus };
      })
    );
  };

  const columns: Array<{ status: KdsTicket["status"]; label: string; tone: string }> = [
    { status: "pending", label: "Pending", tone: "text-warning bg-warning/10 border-warning/20" },
    { status: "preparing", label: "Preparing", tone: "text-primary bg-primary/10 border-primary/20" },
    { status: "ready", label: "Ready", tone: "text-success bg-success/10 border-success/20" },
    { status: "paid", label: "Paid", tone: "text-white/60 bg-white/5 border-white/10" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl font-extrabold tracking-tight text-white">
            Live Kitchen Display (KDS) Board
          </h3>
          <p className="text-xs text-white/70 mt-0.5">
            Click any ticket card below to advance it to the next kitchen status stage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setChimeEnabled(!chimeEnabled)}
          className={cn(
            "px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors flex items-center gap-2 cursor-pointer",
            chimeEnabled
              ? "bg-success/20 text-success border-success/40"
              : "bg-white/5 text-white/60 border-white/10"
          )}
        >
          {chimeEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>Audio Chime: {chimeEnabled ? "Active" : "Muted"}</span>
        </button>
      </div>

      {/* 4 Columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colTickets = tickets.filter((t) => t.status === col.status);
          return (
            <div key={col.status} className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className={cn("text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border", col.tone)}>
                  {col.label} ({colTickets.length})
                </span>
              </div>

              <div className="space-y-2.5 min-h-[140px]">
                {colTickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => advanceTicket(ticket.id)}
                    className="w-full text-left rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 space-y-1.5 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-white group-hover:text-accent">
                        {ticket.table} · {ticket.orderNo}
                      </span>
                      <span className="text-[10px] text-white/50 tabular-nums">{ticket.elapsedMin}m ago</span>
                    </div>
                    <ul className="text-[11px] text-white/80 space-y-0.5">
                      {ticket.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                    <p className="text-[9px] font-bold text-accent pt-1">Click to advance →</p>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =========================================================================
   5. GST Bill Builder & Dynamic UPI QR Demo
   ========================================================================= */
function GstBillBuilderDemo() {
  const [items, setItems] = useState([
    { name: "Single Origin Flat White", price: 180, qty: 2 },
    { name: "Grilled Amul Cheese Toastie", price: 195, qty: 1 },
  ]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cgst = subtotal * 0.025;
  const sgst = subtotal * 0.025;
  const totalTax = cgst + sgst;
  const grandTotal = Math.round(subtotal + totalTax);

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-6 space-y-5">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent">Counter POS &amp; Billing</span>
          <h3 className="font-display text-2xl font-extrabold tracking-tight text-white mt-1">
            Build a bill &amp; see the dynamic NPCI UPI QR generate
          </h3>
          <p className="text-sm text-white/75 leading-relaxed">
            Every invoice complies with Indian tax norms: sequential fiscal-year numbering, 50/50 CGST &amp; SGST breakdown, and an exact-amount UPI QR code for 0% commission payment.
          </p>
        </div>

        <div className="space-y-2 bg-white/5 border border-white/10 rounded-2xl p-4">
          <p className="text-xs font-bold text-white/80 mb-2">Order Line Items</p>
          {items.map((item, idx) => (
            <div key={item.name} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
              <span className="text-white/90">{item.name}</span>
              <div className="flex items-center gap-3">
                <span className="tabular-nums text-white/70">₹{item.price} × {item.qty}</span>
                <span className="font-bold text-white tabular-nums">₹{item.price * item.qty}</span>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setItems((prev) => [
                ...prev,
                { name: "Artisanal Cold Brew Tonic", price: 230, qty: 1 },
              ])
            }
            className="mt-3 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs font-bold text-accent transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Add Cold Brew (₹230)
          </button>
        </div>
      </div>

      {/* Thermal Receipt Mock with Dynamic QR */}
      <div className="lg:col-span-6 flex justify-center">
        <div className="w-full max-w-[320px] rounded-2xl bg-[#FAF7F2] text-[#1F1A17] p-6 shadow-2xl font-mono text-[11px] border border-[#E7DFD3] space-y-3">
          <div className="text-center font-sans space-y-0.5">
            <p className="font-black text-sm tracking-tight">CAFE MOCHA</p>
            <p className="text-[10px] text-[#6F655C]">100 Feet Rd, Indiranagar, Bengaluru</p>
            <p className="text-[10px] text-[#6F655C]">GSTIN: 29AAAAA0000A1Z5</p>
            <p className="text-[10px] font-bold text-primary pt-1">TAX INVOICE · INV/2026-27/0104</p>
          </div>

          <div className="border-t border-dashed border-[#1F1A17]/30 pt-2 space-y-1">
            {items.map((it) => (
              <div key={it.name} className="flex justify-between">
                <span>{it.qty}x {it.name.slice(0, 18)}</span>
                <span className="tabular-nums font-bold">₹{(it.price * it.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-[#1F1A17]/30 pt-2 space-y-1 text-[#6F655C]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="tabular-nums">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>CGST @ 2.5%</span>
              <span className="tabular-nums">₹{cgst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>SGST @ 2.5%</span>
              <span className="tabular-nums">₹{sgst.toFixed(2)}</span>
            </div>
            <div className="border-t border-[#1F1A17]/30 pt-1 flex justify-between font-sans font-black text-sm text-[#1F1A17]">
              <span>Grand Total</span>
              <span className="font-display text-primary tabular-nums">₹{grandTotal}</span>
            </div>
          </div>

          {/* Dynamic UPI QR */}
          <div className="border-t border-dashed border-[#1F1A17]/30 pt-3 text-center space-y-1.5 font-sans">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6F655C]">Scan with any UPI app</p>
            <FauxQr className="w-28 h-28 mx-auto my-1 rounded border border-[#E7DFD3]" />
            <p className="text-[10px] text-[#6F655C]">GPay · PhonePe · Paytm · BHIM</p>
            <p className="text-[9px] font-bold text-success">0% Payment Gateway Commission</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   6. Campaign ROI Attribution Tracker Demo
   ========================================================================= */
function RoiAttributionDemo() {
  const bars = [
    { hour: "3 PM", amount: 0, label: "Broadcast sent" },
    { hour: "4 PM", amount: 1420, orders: 3 },
    { hour: "5 PM", amount: 2840, orders: 6 },
    { hour: "6 PM", amount: 4890, orders: 11 },
    { hour: "7 PM", amount: 6320, orders: 14 },
  ];

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      <div className="lg:col-span-6 space-y-5">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent">Attribution Engine</span>
          <h3 className="font-display text-2xl font-extrabold tracking-tight text-white mt-1">
            Exact ₹ revenue attribution on every push broadcast
          </h3>
          <p className="text-sm text-white/75 leading-relaxed">
            Cryemic binds an attribution token to subscribers when they tap your lock-screen notification. When they place an order within the 24-hour window, the sale is tracked directly to that campaign.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/50">Attributed Revenue</p>
            <p className="font-display text-3xl font-black text-white tabular-nums mt-1">₹6,320</p>
            <span className="text-[11px] text-success font-bold mt-1 inline-block">14 orders generated</span>
          </div>

          <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-white/50">Broadcast Cost</p>
            <p className="font-display text-3xl font-black text-accent tabular-nums mt-1">₹0</p>
            <span className="text-[11px] text-white/60 mt-1 inline-block">Web Push Protocol</span>
          </div>
        </div>
      </div>

      {/* Attribution Timeline Bar Chart */}
      <div className="lg:col-span-6 rounded-2xl bg-white/5 border border-white/10 p-6 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs">
          <span className="font-bold text-white">Campaign: Quiet Tuesday Afternoon</span>
          <span className="px-2 py-0.5 rounded-full bg-success/20 text-success text-[10px] font-bold">
            24h Window Active
          </span>
        </div>

        <div className="space-y-3 pt-2">
          {bars.map((b) => {
            const pct = (b.amount / 6320) * 100;
            return (
              <div key={b.hour} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-mono text-white/70">{b.hour}</span>
                  <span className="font-bold text-white tabular-nums">
                    {b.amount === 0 ? b.label : `₹${b.amount.toLocaleString("en-IN")}`}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-white/50 pt-2">
          Every table QR scan and checkout is mapped back to the broadcast that prompted it.
        </p>
      </div>
    </div>
  );
}
