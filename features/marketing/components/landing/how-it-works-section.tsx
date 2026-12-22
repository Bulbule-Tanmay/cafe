"use client";

import { useEffect, useState } from "react";
import { ScanLine, BellRing, Megaphone, Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";
import { FauxQr } from "./visuals";

const STEPS = [
  {
    icon: ScanLine,
    title: "1. Diner scans table QR card",
    text: "Guests point their phone camera at the acrylic tent card, open your menu in the browser, customise milk and sweetness, and place their order. No app download required.",
  },
  {
    icon: BellRing,
    title: "2. One-tap soft opt-in prompt",
    text: "After ordering, a non-intrusive native browser prompt invites diners to receive secret specials and rainy-day perks. Consent is affirmative, DPDP-compliant, and 1-tap revocable.",
  },
  {
    icon: Megaphone,
    title: "3. Broadcast anytime for ₹0",
    text: "Raining heavily or mid-afternoon slump? Type an offer in 30 seconds. It pops up immediately on their lock-screen like a native app. All sales within 24 hours are attributed in ₹.",
  },
];

const STEP_MS = 6500;

export function HowItWorksSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [engaged, setEngaged] = useState(false);

  // Auto-advance until the visitor clicks or interacts with a demo.
  useEffect(() => {
    if (paused || engaged) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(id);
  }, [active, paused, engaged]);

  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
        <Reveal className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="how-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0f1a0c] text-balance"
          >
            From a first-time guest to a loyal regular — in three steps
          </h2>
          <p className="text-base sm:text-lg text-[#3b4836] leading-relaxed">
            No proprietary tablets or complex setups. Register your café, print your QR cards, and start collecting
            subscribers from your very next order.
          </p>
        </Reveal>

        <div
          className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Steps — all three stay in the DOM for SEO & screen readers */}
          <ol className="lg:col-span-6 space-y-3">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = i === active;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => {
                      setActive(i);
                      setEngaged(true);
                    }}
                    className={cn(
                      "relative w-full text-left overflow-hidden rounded-[24px] border p-5 sm:p-6 flex gap-4 transition-all duration-300 cursor-pointer",
                      isActive
                        ? "bg-white border-primary/40 shadow-[0_25px_50px_-25px_rgba(184,64,42,0.35)] -translate-y-0.5"
                        : "bg-white/60 border-[#d7e3d0] hover:border-primary/30 hover:bg-white"
                    )}
                  >
                    <span
                      className={cn(
                        "shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300",
                        isActive
                          ? "bg-gradient-to-br from-primary-light to-primary text-white shadow-lg"
                          : "bg-primary/10 text-primary"
                      )}
                    >
                      <Icon className="w-6 h-6" />
                    </span>
                    <span className="space-y-1.5">
                      <span className="block font-display text-lg sm:text-xl font-extrabold tracking-tight text-[#0f1a0c]">
                        {step.title}
                      </span>
                      <span className="block text-sm text-[#3b4836] leading-relaxed">{step.text}</span>
                    </span>
                    {isActive && !engaged && !paused && (
                      <span
                        key={active}
                        aria-hidden="true"
                        className="lp-tab-progress absolute left-0 bottom-0 h-1 bg-primary/60"
                        style={{ animationDuration: `${STEP_MS}ms` }}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Interactive mock for the active step */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[340px] rounded-[44px] bg-[#110D0B] p-[10px] shadow-[0_40px_80px_-25px_rgba(31,26,23,0.4),0_0_0_1px_rgba(255,255,255,0.1)_inset]">
              <div className="relative rounded-[36px] overflow-hidden bg-[#eef7e7] min-h-[520px] border border-black/10">
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-20 h-5 rounded-full bg-[#110D0B] z-10" />
                <div key={active} className="lp-notif-in h-full pt-10 pb-5 px-4">
                  {active === 0 && <ScanStep />}
                  {active === 1 && <OptInStep onInteract={() => setEngaged(true)} />}
                  {active === 2 && <BroadcastStep onInteract={() => setEngaged(true)} />}
                </div>
              </div>
            </div>
          </div>
        </div>
        <p className="text-center text-[11px] text-[#3b4836]">Interactive simulation — tap around, nothing is sent.</p>
      </div>
    </section>
  );
}

/* ───────────── Step 1: scan → menu ───────────── */
function ScanStep() {
  const [scanned, setScanned] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setScanned(true), 2200);
    return () => clearTimeout(id);
  }, []);

  if (!scanned) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-5 min-h-[460px]">
        <div className="relative w-44 h-44 rounded-2xl bg-white p-3 shadow-lg border border-[#d7e3d0] overflow-hidden">
          <FauxQr className="w-full h-full" />
          <span className="lp-scan-line absolute left-0 right-0 h-0.5 bg-primary shadow-[0_0_12px_2px_rgba(184,64,42,0.7)]" />
        </div>
        <p className="text-sm font-extrabold text-[#0f1a0c]">Scanning Table 5…</p>
        <p className="text-xs text-[#3b4836]">Camera app only — nothing to install</p>
      </div>
    );
  }
  return (
    <div className="space-y-3 min-h-[460px]">
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">Table 5</p>
        <p className="font-display text-xl font-extrabold text-[#0f1a0c]">Cafe Mocha</p>
      </div>
      {[
        { n: "Cold brew", d: "Oat milk · less sweet", p: 180 },
        { n: "Almond croissant", d: "Warm", p: 140 },
        { n: "Filter coffee", d: "Strong", p: 90 },
      ].map((m, i) => (
        <div
          key={m.n}
          className="lp-notif-in flex items-center justify-between rounded-2xl bg-white border border-[#d7e3d0] p-3"
          style={{ animationDelay: `${i * 120}ms` }}
        >
          <div>
            <p className="text-sm font-bold text-[#0f1a0c]">{m.n}</p>
            <p className="text-[11px] text-[#3b4836]">{m.d}</p>
          </div>
          <span className="tabular-nums text-sm font-black text-primary">₹{m.p}</span>
        </div>
      ))}
      <div className="rounded-2xl bg-primary text-white text-center text-sm font-bold py-3 shadow-lg">
        Place order · ₹410
      </div>
    </div>
  );
}

/* ───────────── Step 2: opt-in prompt ───────────── */
function OptInStep({ onInteract }: { onInteract: () => void }) {
  const [choice, setChoice] = useState<"idle" | "allowed" | "later">("idle");
  const choose = (c: "allowed" | "later") => {
    setChoice(c);
    onInteract();
  };
  return (
    <div className="space-y-4 min-h-[460px] flex flex-col">
      <div className="rounded-2xl bg-white border border-[#d7e3d0] p-4 text-center space-y-1">
        <Check className="w-7 h-7 mx-auto text-success" />
        <p className="text-sm font-extrabold text-[#0f1a0c]">Order placed!</p>
        <p className="text-[11px] text-[#3b4836]">Your cold brew is being prepared</p>
      </div>

      {choice === "idle" ? (
        <div className="lp-notif-in rounded-2xl bg-white border border-[#d7e3d0] shadow-xl p-4 space-y-3 mt-auto">
          <p className="text-sm font-extrabold text-[#0f1a0c]">Get secret specials from Cafe Mocha?</p>
          <p className="text-xs text-[#3b4836] leading-relaxed">
            Rainy-day perks and quiet-hour offers on your lock-screen. Turn off anytime.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => choose("later")}
              className="h-10 rounded-xl border border-[#d7e3d0] text-xs font-bold text-[#3b4836] hover:bg-[#eef7e7] cursor-pointer"
            >
              Not now
            </button>
            <button
              type="button"
              onClick={() => choose("allowed")}
              className="relative h-10 rounded-xl bg-primary text-white text-xs font-bold cursor-pointer"
            >
              <span aria-hidden="true" className="lp-ring absolute inset-0 rounded-xl bg-primary/40" />
              <span className="relative">Yes, send me offers</span>
            </button>
          </div>
          <p className="text-[10px] text-[#3b4836] text-center">Tap a button — this is a demo</p>
        </div>
      ) : (
        <div className="lp-notif-in rounded-2xl bg-white border border-[#d7e3d0] p-4 text-center space-y-2 mt-auto">
          <p className="text-sm font-extrabold text-[#0f1a0c]">
            {choice === "allowed" ? "You're subscribed 🎉" : "No problem — no pressure"}
          </p>
          <p className="text-xs text-[#3b4836]">
            {choice === "allowed"
              ? "The café just gained a regular it can reach for ₹0."
              : "Diners can opt in any time later from their order page."}
          </p>
          <button
            type="button"
            onClick={() => setChoice("idle")}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Try again
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────── Step 3: broadcast ───────────── */
const PRESETS = [
  { label: "Rainy day", emoji: "🌧️", text: "Pouring outside? Hot chocolate on us" },
  { label: "Quiet Tuesday", emoji: "☕", text: "Buy 1 cold brew, get 1 free till 5 PM" },
  { label: "Fresh bake", emoji: "🥐", text: "Almond croissants just out — 20% off" },
];

function BroadcastStep({ onInteract }: { onInteract: () => void }) {
  const [preset, setPreset] = useState(0);
  const [sent, setSent] = useState(false);
  const [orders, setOrders] = useState(0);

  useEffect(() => {
    if (!sent) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = setTimeout(() => setOrders(14), 0);
      return () => clearTimeout(id);
    }
    let n = 0;
    const id = setInterval(() => {
      n += 1;
      setOrders(n);
      if (n >= 14) clearInterval(id);
    }, 140);
    return () => clearInterval(id);
  }, [sent]);

  const p = PRESETS[preset];

  return (
    <div className="space-y-3 min-h-[460px] flex flex-col">
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">New broadcast</p>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((x, i) => (
          <button
            key={x.label}
            type="button"
            onClick={() => {
              setPreset(i);
              setSent(false);
              setOrders(0);
              onInteract();
            }}
            className={cn(
              "px-3 py-1.5 rounded-full text-[11px] font-bold border cursor-pointer transition-colors",
              i === preset
                ? "bg-primary text-white border-primary"
                : "bg-white text-[#3b4836] border-[#d7e3d0] hover:border-primary/40"
            )}
          >
            {x.emoji} {x.label}
          </button>
        ))}
      </div>
      <div className="rounded-2xl bg-white border border-[#d7e3d0] p-3 text-sm font-semibold text-[#0f1a0c]">
        {p.text}
      </div>
      <button
        type="button"
        disabled={sent}
        onClick={() => {
          setSent(true);
          onInteract();
        }}
        className="h-11 rounded-xl bg-primary text-white text-sm font-bold shadow-lg disabled:opacity-60 cursor-pointer disabled:cursor-default"
      >
        {sent ? "Sent to 212 subscribers · ₹0" : "Send to all subscribers"}
      </button>

      {sent && (
        <div className="space-y-3 mt-auto">
          <div className="lp-notif-in rounded-2xl bg-[#0d140b] p-3 space-y-2">
            <p className="text-center text-white/50 text-[10px] font-semibold">Customer lock-screen</p>
            <div className="rounded-xl bg-white/95 p-2.5 flex gap-2.5 items-start">
              <span className="text-xl leading-none">{p.emoji}</span>
              <div>
                <p className="text-[10px] font-bold text-[#3b4836]">Cafe Mocha · now</p>
                <p className="text-xs font-extrabold text-[#0f1a0c] leading-snug">{p.text}</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-[#d7e3d0] p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#3b4836]">Orders in 24h (sample)</p>
            <p className="tabular-nums text-xl font-black text-success">{orders} orders traced</p>
          </div>
        </div>
      )}
    </div>
  );
}
