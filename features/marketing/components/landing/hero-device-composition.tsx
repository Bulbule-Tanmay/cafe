"use client";

import { useEffect, useState } from "react";
import { Bell, Wifi, BatteryFull, Signal, ChefHat, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const NOTIFICATIONS = [
  {
    emoji: "🌧️",
    cafe: "Cafe Mocha",
    title: "Pouring in Indiranagar? Hot chocolate on us",
    body: "Free warm cinnamon bun with any pour-over before 6 PM. Tap to claim at table or counter.",
    time: "now",
  },
  {
    emoji: "☕",
    cafe: "Cafe Mocha",
    title: "Quiet Tuesday afternoon",
    body: "Buy 1 artisanal cold brew, get 1 free until 5 PM. Show this notification on order.",
    time: "2m ago",
  },
  {
    emoji: "🥐",
    cafe: "Cafe Mocha",
    title: "Fresh almond croissants just baked",
    body: "Flaky and warm! 20% off for the next 45 minutes on table QR orders.",
    time: "8m ago",
  },
];

export function HeroDeviceComposition() {
  const [idx, setIdx] = useState(0);
  const [time, setTime] = useState("10:24");
  const [date, setDate] = useState("Tuesday, 26 November");

  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
      setDate(d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }));
    };
    const clockId = setInterval(updateTime, 30000);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cycleId = reduceMotion
      ? undefined
      : setInterval(() => {
          setIdx((i) => (i + 1) % NOTIFICATIONS.length);
        }, 4200);

    return () => {
      clearInterval(clockId);
      if (cycleId) clearInterval(cycleId);
    };
  }, []);

  const stack = [0, 1, 2].map(
    (k) => NOTIFICATIONS[(idx - k + NOTIFICATIONS.length * 3) % NOTIFICATIONS.length]
  );

  return (
    <div className="relative w-full max-w-[540px] lg:max-w-none mx-auto select-none" aria-hidden="true">
      {/* 7-stop ambient lime glow + floor shadow */}
      <div className="mp-hero-glow absolute -inset-12 sm:-inset-16 rounded-full pointer-events-none" />
      <div className="mp-floor-shadow absolute bottom-0 left-1/2 -translate-x-1/2 w-[85%] h-12 rounded-full pointer-events-none" />

      <div className="relative flex items-center justify-center min-h-[440px] sm:min-h-[520px] lg:min-h-[560px]">
        {/* Rear Tablet Mockup (Kitchen Display System) */}
        <div
          className="absolute right-0 sm:right-2 lg:right-0 top-4 sm:top-8 w-[260px] sm:w-[360px] lg:w-[410px] rounded-[24px] sm:rounded-[30px] bg-ink p-2.5 sm:p-3 shadow-[0_32px_70px_-24px_#0f1a0c70,0_0_0_1px_rgba(255,255,255,0.08)_inset] transition-transform duration-500 hover:scale-[1.02]"
          style={{ transform: "rotate(2deg)" }}
        >
          <div className="rounded-[18px] sm:rounded-[22px] overflow-hidden bg-white border border-rule text-ink p-3 sm:p-4">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-rule">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-brand text-ink flex items-center justify-center">
                  <ChefHat className="w-3 h-3" />
                </span>
                <span className="text-[11px] sm:text-xs font-extrabold tracking-tight text-ink">
                  Kitchen Live KDS
                </span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-wash text-brand-deep text-[9px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" /> Live
                </span>
              </div>
              <span className="text-[10px] text-ink-soft font-semibold tabular-nums">4 Active</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[10px]">
              <div className="rounded-xl bg-wash/60 border border-[#2b9a0024] p-2 space-y-2">
                <span className="inline-block font-extrabold uppercase tracking-wider text-[9px] text-brand-deep bg-brand/20 px-1.5 py-0.5 rounded">
                  Prep (2)
                </span>
                <div className="p-1.5 rounded-lg bg-white border border-rule space-y-1">
                  <div className="flex justify-between font-bold text-ink text-[10px]">
                    <span>T4 · #104</span>
                    <span className="text-brand-text tabular-nums">4m</span>
                  </div>
                  <p className="text-[9px] text-ink-soft leading-tight">2× Flat White (Oat)</p>
                  <p className="text-[9px] text-ink-soft leading-tight">1× Sourdough Toast</p>
                </div>
                <div className="p-1.5 rounded-lg bg-white border border-rule space-y-1">
                  <div className="flex justify-between font-bold text-ink text-[10px]">
                    <span>T7 · #105</span>
                    <span className="text-brand-text tabular-nums">2m</span>
                  </div>
                  <p className="text-[9px] text-ink-soft leading-tight">1× Cold Brew Tonic</p>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-rule p-2 space-y-2">
                <span className="inline-block font-extrabold uppercase tracking-wider text-[9px] text-ink bg-wash px-1.5 py-0.5 rounded">
                  Ready (1)
                </span>
                <div className="p-1.5 rounded-lg bg-wash border border-[#2b9a0038] space-y-1">
                  <div className="flex justify-between font-bold text-ink text-[10px]">
                    <span>T2 · #102</span>
                    <CheckCircle2 className="w-3 h-3 text-brand-text" />
                  </div>
                  <p className="text-[9px] text-ink-soft leading-tight">1× Sea Salt Brownie</p>
                  <p className="text-[9px] text-ink-soft leading-tight">1× Iced Americano</p>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-rule p-2 space-y-2 hidden sm:block">
                <span className="inline-block font-extrabold uppercase tracking-wider text-[9px] text-ink-soft bg-[#f4f7f2] px-1.5 py-0.5 rounded">
                  Billed
                </span>
                <div className="p-1.5 rounded-lg bg-[#f4f7f2] border border-rule space-y-1">
                  <div className="flex justify-between font-bold text-ink text-[10px]">
                    <span>T1 · UPI</span>
                    <span className="text-brand-deep font-black tabular-nums">₹441</span>
                  </div>
                  <p className="text-[9px] text-ink-soft">50/50 GST Paid</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Foreground Phone Mockup (Lock-Screen Web Push) */}
        <div
          className="relative z-20 -left-5 sm:-left-10 lg:-left-10 top-2 w-[258px] min-[380px]:w-[280px] sm:w-[300px] rounded-[38px] sm:rounded-[44px] bg-[#0d140b] p-[8px] sm:p-[10px] shadow-[0_42px_90px_-28px_#0f1a0ca8,0_0_0_1px_rgba(255,255,255,0.1)_inset]"
          style={{ transform: "rotate(-2.5deg)" }}
        >
          <div className="relative rounded-[32px] sm:rounded-[36px] overflow-hidden bg-gradient-to-b from-[#172811] via-[#0f1a0c] to-[#0a1008] min-h-[440px] sm:min-h-[490px] px-3.5 sm:px-4 pt-3.5 pb-6 text-white">
            <div className="absolute -top-12 -right-10 w-52 h-52 rounded-full bg-brand/30 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 -left-10 w-44 h-44 rounded-full bg-brand/15 blur-3xl pointer-events-none" />

            <div className="relative flex items-center justify-between text-white/80 text-[11px] font-semibold px-2">
              <span className="tabular-nums">{time}</span>
              <span className="absolute left-1/2 -translate-x-1/2 -top-0.5 w-20 sm:w-24 h-5 rounded-full bg-black flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1a2417] mr-2" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#0f1a0c]" />
              </span>
              <span className="flex items-center gap-1">
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
                <BatteryFull className="w-3.5 h-3.5" />
              </span>
            </div>

            <div className="relative text-center mt-6 sm:mt-8 mb-5 sm:mb-6">
              <p className="text-[11px] sm:text-[12px] font-medium text-white/70 min-h-[18px]">
                {date}
              </p>
              <p className="font-display [font-stretch:88%] text-[54px] sm:text-[64px] leading-none font-extrabold tracking-[-0.04em] tabular-nums mt-0.5">
                {time}
              </p>
            </div>

            <div className="relative h-[205px] sm:h-[225px]">
              {stack
                .map((n, depth) => ({ n, depth }))
                .reverse()
                .map(({ n, depth }) => (
                  <div
                    key={`${idx}-${depth}`}
                    className={cn(
                      "absolute inset-x-0 rounded-[18px] sm:rounded-[20px] bg-white/95 backdrop-blur-xl p-3 sm:p-3.5 text-ink shadow-xl transition-all duration-500 ease-out border border-[#2b9a0024]",
                      depth === 0 && "lp-notif-in z-30"
                    )}
                    style={{
                      top: depth * 11,
                      transform: depth === 0 ? undefined : `scale(${1 - depth * 0.05})`,
                      opacity: depth === 0 ? 1 : 0.85 - depth * 0.35,
                      zIndex: 30 - depth,
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-4 h-4 rounded-[4px] bg-brand flex items-center justify-center text-ink shrink-0">
                          <Bell className="w-2.5 h-2.5" />
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-ink truncate">
                          {n.cafe} · Web Push
                        </span>
                      </div>
                      <span className="text-[9px] text-ink-soft font-semibold shrink-0">
                        {n.time}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-[12px] font-bold leading-snug text-ink">
                      {n.emoji} {n.title}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-ink-soft leading-snug mt-1 line-clamp-2">
                      {n.body}
                    </p>
                  </div>
                ))}
            </div>

            <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
              <span className="w-24 sm:w-28 h-1 rounded-full bg-white/40" />
            </div>
          </div>
        </div>

        {/* Floating metric chips */}
        <div className="absolute z-40 top-0 left-0 sm:-left-4 rounded-[18px] bg-white border border-rule shadow-[0_18px_40px_-24px_#0f1a0c50] px-3.5 py-2.5 -rotate-2">
          <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-ink-soft">
            Web Push
          </p>
          <p className="mp-display text-lg sm:text-xl text-brand-text leading-none mt-1 tabular-nums">
            ₹0 / message
          </p>
        </div>

        <div className="absolute z-40 bottom-1 right-0 sm:right-4 rounded-[18px] bg-ink text-white shadow-[0_18px_40px_-20px_#0f1a0c80] px-3.5 py-2.5 rotate-2">
          <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-brand">
            Order Commission
          </p>
          <p className="font-display font-extrabold [font-stretch:88%] text-lg sm:text-xl leading-none mt-1 tabular-nums">
            0% flat
          </p>
        </div>

        <div className="hidden sm:flex absolute z-30 bottom-14 -left-6 rounded-full bg-white border border-[#2b9a0033] shadow-[0_14px_30px_-18px_#167a0060] px-3 py-1.5 items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-brand text-ink flex items-center justify-center text-[11px] font-black">
            ✓
          </span>
          <span className="text-[11px] font-bold text-ink">No app install for diners</span>
        </div>
      </div>
    </div>
  );
}
