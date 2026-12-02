"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ChefHat,
  QrCode,
  Receipt,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

type Job = {
  id: "orders" | "kitchen" | "billing" | "regulars";
  tab: string;
  icon: typeof QrCode;
  headline: string;
  before: string[];
  after: string[];
};

const JOBS: Job[] = [
  {
    id: "orders",
    tab: "Taking orders",
    icon: QrCode,
    headline: "Guests order from their own phone",
    before: [
      "Waiters scribble orders and shout them to the kitchen",
      "Wrong orders, long waits at the counter",
      "Printed menus that go out of date",
    ],
    after: [
      "Guest scans the table QR and orders — no app to install",
      "Milk, sweetness and add-ons chosen right on the phone",
      "Menu and prices update the moment you change them",
    ],
  },
  {
    id: "kitchen",
    tab: "Running the kitchen",
    icon: ChefHat,
    headline: "Every order lands on the kitchen screen",
    before: [
      "Paper tickets that get lost or smudged",
      "Counter and kitchen out of sync during rush hour",
      "No idea how long each order has been waiting",
    ],
    after: [
      "Live board: New → Preparing → Ready → Served",
      "Chime the second a new order arrives",
      "Everyone sees the same status in real time",
    ],
  },
  {
    id: "billing",
    tab: "Billing & payments",
    icon: Receipt,
    headline: "GST bills and UPI payments, done",
    before: [
      "Hand-calculated GST and CGST/SGST splits",
      "Static UPI standee — staff check phones to confirm",
      "Commission cuts on every online order",
    ],
    after: [
      "Automatic 50/50 CGST & SGST invoices with round-off",
      "Dynamic UPI QR for the exact bill amount",
      "Money goes straight to your bank — 0% commission",
    ],
  },
  {
    id: "regulars",
    tab: "Bringing regulars back",
    icon: BellRing,
    headline: "Fill a quiet Tuesday for ₹0",
    before: [
      "WhatsApp broadcasts that cost per message",
      "Number bans and approval waits",
      "No way to tell which offer brought people in",
    ],
    after: [
      "Send an offer straight to customers' phone lock-screens",
      "₹0 per message, no WhatsApp account to get banned",
      "See orders from each campaign in ₹ within 24 hours",
    ],
  },
];

const AUTO_MS = 7000;

export function WhatIsCryemic() {
  const [activeId, setActiveId] = useState<Job["id"]>("orders");
  const [withCryemic, setWithCryemic] = useState(true);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);
  const [userTouched, setUserTouched] = useState(false);

  const job = JOBS.find((j) => j.id === activeId) ?? JOBS[0];

  // Auto-rotate tabs until the visitor interacts.
  useEffect(() => {
    if (paused || userTouched) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => {
      const next = JOBS[(JOBS.findIndex((j) => j.id === activeId) + 1) % JOBS.length];
      setActiveId(next.id);
    }, AUTO_MS);
    return () => clearTimeout(id);
  }, [activeId, paused, userTouched]);

  // Shared animation clock for the mini visuals.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setTick((t) => t + 1), 1500);
    return () => clearInterval(id);
  }, []);

  const pick = (id: Job["id"]) => {
    setUserTouched(true);
    setActiveId(id);
  };

  return (
    <section
      id="what-it-does"
      aria-labelledby="what-heading"
      className="py-20 sm:py-28 bg-white border-b border-[#E7DFD3]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <Reveal className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full inline-block">
            What is Cryemic?
          </span>
          <h2
            id="what-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            One app that runs your café — and fills your tables
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            Cryemic is café software for Indian cafés, bakeries and roasteries. Customers order from a QR on the
            table, your kitchen and counter stay in sync, bills are GST-ready, and a free lock-screen message brings
            regulars back. <strong className="text-[#1F1A17]">₹499/month, flat.</strong>
          </p>
        </Reveal>

        {/* Job tabs */}
        <div
          role="tablist"
          aria-label="What Cryemic does for your café"
          className="flex flex-wrap justify-center gap-2.5"
        >
          {JOBS.map((j) => {
            const Icon = j.icon;
            const isActive = j.id === activeId;
            return (
              <button
                key={j.id}
                type="button"
                role="tab"
                id={`what-tab-${j.id}`}
                aria-selected={isActive}
                aria-controls="what-panel"
                onClick={() => pick(j.id)}
                className={cn(
                  "relative overflow-hidden flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer",
                  isActive
                    ? "bg-primary text-white shadow-[0_8px_20px_-6px_rgba(184,64,42,0.6)]"
                    : "bg-[#FAF7F2] text-[#554D47] border border-[#E7DFD3] hover:border-primary/40"
                )}
              >
                <Icon className="w-4 h-4" />
                {j.tab}
                {isActive && !paused && !userTouched && (
                  <span
                    key={activeId}
                    aria-hidden="true"
                    className="lp-tab-progress absolute left-0 bottom-0 h-0.5 bg-white/70"
                    style={{ animationDuration: `${AUTO_MS}ms` }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Panel */}
        <div
          id="what-panel"
          role="tabpanel"
          aria-labelledby={`what-tab-${activeId}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-[32px] bg-[#FAF7F2] border border-[#E7DFD3] p-5 sm:p-8 lg:p-10"
        >
          <div className="lg:col-span-6 space-y-6">
            <h3 key={job.id} className="lp-notif-in font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1A17]">
              {job.headline}
            </h3>

            {/* Before / With toggle */}
            <div
              role="group"
              aria-label="Compare without and with Cryemic"
              className="inline-flex p-1 rounded-full bg-white border border-[#E7DFD3] shadow-sm"
            >
              {[
                { v: false, label: "Without Cryemic" },
                { v: true, label: "With Cryemic" },
              ].map((o) => (
                <button
                  key={o.label}
                  type="button"
                  aria-pressed={withCryemic === o.v}
                  onClick={() => setWithCryemic(o.v)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold transition-all cursor-pointer",
                    withCryemic === o.v
                      ? o.v
                        ? "bg-primary text-white shadow"
                        : "bg-[#1F1A17] text-white shadow"
                      : "text-[#554D47] hover:text-[#1F1A17]"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>

            <ul key={`${job.id}-${withCryemic}`} className="space-y-3">
              {(withCryemic ? job.after : job.before).map((line, i) => (
                <li
                  key={line}
                  className="lp-notif-in flex items-start gap-3 text-sm sm:text-[15px] text-[#3A322C] leading-relaxed"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  {withCryemic ? (
                    <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0 text-success" />
                  ) : (
                    <X className="w-5 h-5 mt-0.5 shrink-0 text-danger" />
                  )}
                  {line}
                </li>
              ))}
            </ul>

            <Link
              href="/signup"
              className="lp-shine inline-flex items-center gap-2 h-11 px-5 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-[0_10px_30px_-10px_rgba(184,64,42,0.7)] transition-all"
            >
              Try it free for 7 days <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div
              className={cn(
                "w-full max-w-[420px] rounded-3xl p-5 sm:p-6 border shadow-[0_30px_60px_-30px_rgba(31,26,23,0.35)] transition-colors duration-500",
                withCryemic ? "bg-white border-[#E7DFD3]" : "bg-[#EDE6DA] border-[#D9CDBB] grayscale-[0.6]"
              )}
            >
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#6F655C] mb-3 flex items-center justify-between">
                <span>{withCryemic ? "With Cryemic" : "Today"}</span>
                <span className="normal-case tracking-normal font-semibold">Simulated demo</span>
              </p>
              <JobVisual id={job.id} tick={tick} live={withCryemic} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Mini visuals ───────────────────────── */

function JobVisual({ id, tick, live }: { id: Job["id"]; tick: number; live: boolean }) {
  if (!live) return <ManualVisual id={id} />;
  switch (id) {
    case "orders":
      return <OrdersVisual tick={tick} />;
    case "kitchen":
      return <KitchenVisual tick={tick} />;
    case "billing":
      return <BillingVisual tick={tick} />;
    case "regulars":
      return <RegularsVisual tick={tick} />;
  }
}

const MANUAL_NOTES: Record<Job["id"], string[]> = {
  orders: ["2 cold brew, 1 croissant??", "Table 4 - no sugar (?)", "Ask Ravi about milk"],
  kitchen: ["KOT #37 — misplaced", "Table 2 waiting 25 min", "Who took table 6?"],
  billing: ["₹320 + 5% = ?", "CGST ___  SGST ___", "UPI paid? check phone"],
  regulars: ["Type same message 120 times", "Broadcast blocked 🚫", "Which offer worked? 🤷"],
};

function ManualVisual({ id }: { id: Job["id"] }) {
  return (
    <div className="space-y-2.5">
      {MANUAL_NOTES[id].map((n, i) => (
        <div
          key={n}
          className="bg-[#FFF8C9] text-[#5B4B1E] text-sm font-semibold px-4 py-3 shadow-sm font-mono"
          style={{ transform: `rotate(${i % 2 === 0 ? -1.2 : 1.4}deg)` }}
        >
          {n}
        </div>
      ))}
    </div>
  );
}

const MENU = [
  { name: "Cold brew", price: 180 },
  { name: "Almond croissant", price: 140 },
  { name: "Filter coffee", price: 90 },
  { name: "Banana bread", price: 120 },
];

function OrdersVisual({ tick }: { tick: number }) {
  const count = (tick % 4) + 1;
  const items = MENU.slice(0, count);
  const total = items.reduce((s, i) => s + i.price, 0);
  return (
    <div className="rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] p-4 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center">
          <QrCode className="w-7 h-7 text-[#1F1A17]" />
        </div>
        <div>
          <p className="text-sm font-extrabold text-[#1F1A17]">Table 5 · Cafe Mocha</p>
          <p className="text-[11px] text-[#6F655C]">Scanned just now — no app needed</p>
        </div>
      </div>
      <ul className="space-y-1.5 min-h-[132px]">
        {items.map((it) => (
          <li
            key={it.name}
            className="lp-notif-in flex items-center justify-between rounded-xl bg-white border border-[#E7DFD3] px-3 py-2 text-sm"
          >
            <span className="font-semibold text-[#1F1A17]">{it.name}</span>
            <span className="tabular-nums font-bold text-primary">₹{it.price}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between pt-1 border-t border-[#E7DFD3]">
        <span className="text-xs font-bold text-[#6F655C]">Cart total</span>
        <span className="tabular-nums text-lg font-black text-[#1F1A17]">₹{total}</span>
      </div>
    </div>
  );
}

const COLUMNS = ["New", "Preparing", "Ready", "Served"];

function KitchenVisual({ tick }: { tick: number }) {
  // Three tickets, each offset in the cycle, advancing one column per tick.
  const tickets = [
    { id: "#41", table: "T2", offset: 0 },
    { id: "#42", table: "T5", offset: 1 },
    { id: "#43", table: "T7", offset: 2 },
  ];
  return (
    <div className="grid grid-cols-4 gap-2">
      {COLUMNS.map((col, ci) => (
        <div key={col} className="rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] p-1.5 min-h-[170px]">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#6F655C] text-center mb-1.5">
            {col}
          </p>
          <div className="space-y-1.5">
            {tickets
              .filter((t) => Math.floor(((tick + t.offset * 2) % 8) / 2) === ci)
              .map((t) => (
                <div
                  key={t.id}
                  className={cn(
                    "lp-notif-in rounded-lg px-1.5 py-2 text-center text-[11px] font-extrabold text-white",
                    ci === 0 && "bg-primary",
                    ci === 1 && "bg-warning",
                    ci === 2 && "bg-success",
                    ci === 3 && "bg-[#6F655C]"
                  )}
                >
                  {t.id}
                  <span className="block text-[9px] font-semibold opacity-80">{t.table}</span>
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function BillingVisual({ tick }: { tick: number }) {
  const paid = tick % 4 >= 2;
  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] p-4 font-mono text-[12px] text-[#3A322C] space-y-1">
        <div className="flex justify-between"><span>Cold brew</span><span>₹180</span></div>
        <div className="flex justify-between"><span>Almond croissant</span><span>₹140</span></div>
        <div className="flex justify-between border-t border-dashed border-[#D9CDBB] pt-1 mt-1"><span>Subtotal</span><span>₹320</span></div>
        <div className="flex justify-between text-[#6F655C]"><span>CGST (2.5%)</span><span>₹8</span></div>
        <div className="flex justify-between text-[#6F655C]"><span>SGST (2.5%)</span><span>₹8</span></div>
        <div className="flex justify-between text-sm font-black text-[#1F1A17] border-t border-dashed border-[#D9CDBB] pt-1 mt-1"><span>Total</span><span>₹336</span></div>
      </div>
      <div
        className={cn(
          "rounded-2xl border px-4 py-3 flex items-center justify-between transition-colors duration-500",
          paid ? "bg-success/10 border-success/40" : "bg-white border-[#E7DFD3]"
        )}
      >
        <span className="text-sm font-bold text-[#1F1A17]">
          {paid ? "Paid via UPI ✓" : "Dynamic UPI QR for ₹336"}
        </span>
        <span className="text-[11px] font-semibold text-[#6F655C]">{paid ? "0% commission" : "Waiting…"}</span>
      </div>
      <p className="text-[10px] text-[#6F655C]">Illustrative sample bill. Your GST rate is configurable in Settings.</p>
    </div>
  );
}

const OFFERS = [
  { emoji: "🌧️", title: "Pouring outside? Hot chocolate on us", orders: 14, rupees: 6320 },
  { emoji: "☕", title: "Quiet Tuesday: buy 1 cold brew, get 1", orders: 9, rupees: 3150 },
  { emoji: "🥐", title: "Fresh almond croissants, 20% off", orders: 11, rupees: 4180 },
];

function RegularsVisual({ tick }: { tick: number }) {
  const offer = OFFERS[tick % OFFERS.length];
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-gradient-to-b from-[#2B211B] to-[#181210] p-4 space-y-3">
        <p className="text-center text-white/60 text-[11px] font-semibold">Customer lock-screen</p>
        <div key={offer.title} className="lp-notif-in rounded-2xl bg-white/95 p-3 flex gap-3 items-start">
          <span className="text-2xl leading-none">{offer.emoji}</span>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-[#6F655C]">Cafe Mocha · now</p>
            <p className="text-sm font-extrabold text-[#1F1A17] leading-snug">{offer.title}</p>
          </div>
        </div>
      </div>
      <div className="rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] p-4">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#6F655C]">Within 24 hours (sample)</p>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="tabular-nums text-2xl font-black text-success">+₹{offer.rupees.toLocaleString("en-IN")}</span>
          <span className="text-xs font-semibold text-[#554D47]">{offer.orders} orders traced to this offer</span>
        </p>
      </div>
    </div>
  );
}
