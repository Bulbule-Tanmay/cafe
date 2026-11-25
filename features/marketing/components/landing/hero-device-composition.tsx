"use client";

import { useEffect, useState } from "react";
import { Bell, Wifi, BatteryFull, Signal, Clock, UtensilsCrossed, ChefHat, CheckCircle2 } from "lucide-react";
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
    const cycleId = reduceMotion ? undefined : setInterval(() => {
      setIdx((i) => (i + 1) % NOTIFICATIONS.length);
    }, 4200);

    return () => {
      clearInterval(clockId);
      if (cycleId) clearInterval(cycleId);
    };
  }, []);

  const stack = [0, 1, 2].map((k) => NOTIFICATIONS[(idx - k + NOTIFICATIONS.length * 3) % NOTIFICATIONS.length]);

  return (
    <div className="relative w-full max-w-[540px] lg:max-w-none mx-auto select-none" aria-hidden="true">
      {/* Background atmospheric glow */}
      <div className="absolute -inset-10 rounded-full bg-gradient-to-tr from-primary/30 via-accent/20 to-transparent blur-3xl pointer-events-none" />

      {/* Main dual-device composition: Tablet (KDS) behind, Phone (Push) in front */}
      <div className="relative flex items-center justify-center min-h-[460px] sm:min-h-[540px] lg:min-h-[580px]">
        {/* Tablet Mockup (Kitchen Display System) */}
        <div
          className="absolute right-0 sm:right-4 lg:right-0 top-4 sm:top-6 w-[280px] sm:w-[380px] lg:w-[440px] rounded-[24px] sm:rounded-[32px] bg-[#1F1A17] p-2.5 sm:p-3.5 shadow-[0_30px_70px_-20px_rgba(31,26,23,0.5),0_0_0_1px_rgba(255,255,255,0.1)_inset] transition-transform duration-500 hover:scale-[1.02]"
          style={{ transform: "rotate(2deg)" }}
        >
          {/* Tablet Screen */}
          <div className="relative rounded-[18px] sm:rounded-[24px] overflow-hidden bg-[#FAF7F2] border border-[#E7DFD3] text-[#1F1A17] p-3 sm:p-4">
            {/* Tablet Top bar */}
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#E7DFD3]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-md bg-primary text-white flex items-center justify-center">
                  <ChefHat className="w-3 h-3" />
                </span>
                <span className="text-[11px] sm:text-xs font-black tracking-tight text-[#1F1A17]">Kitchen Live KDS</span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-success/15 text-success text-[9px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" /> Live Realtime
                </span>
              </div>
              <span className="text-[10px] text-[#6F655C] font-semibold tabular-nums">4 Active Orders</span>
            </div>

            {/* KDS mini columns */}
            <div className="grid grid-cols-3 gap-2 text-[10px]">
              {/* Preparing Col */}
              <div className="rounded-xl bg-white border border-[#E7DFD3] p-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold uppercase tracking-wider text-[9px] text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                    Preparing (2)
                  </span>
                </div>
                <div className="p-1.5 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3]/80 space-y-1">
                  <div className="flex justify-between font-bold text-[#1F1A17] text-[10px]">
                    <span>T4 · #104</span>
                    <span className="text-primary tabular-nums">4m</span>
                  </div>
                  <p className="text-[9px] text-[#6F655C] leading-tight">2× Flat White (Oat, Less Sweet)</p>
                  <p className="text-[9px] text-[#6F655C] leading-tight">1× Sourdough Toastie</p>
                </div>
                <div className="p-1.5 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3]/80 space-y-1">
                  <div className="flex justify-between font-bold text-[#1F1A17] text-[10px]">
                    <span>T7 · #105</span>
                    <span className="text-primary tabular-nums">2m</span>
                  </div>
                  <p className="text-[9px] text-[#6F655C] leading-tight">1× Cold Brew Tonic</p>
                </div>
              </div>

              {/* Ready Col */}
              <div className="rounded-xl bg-white border border-[#E7DFD3] p-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold uppercase tracking-wider text-[9px] text-success bg-success/10 px-1.5 py-0.5 rounded">
                    Ready (1)
                  </span>
                </div>
                <div className="p-1.5 rounded-lg bg-success/5 border border-success/20 space-y-1">
                  <div className="flex justify-between font-bold text-[#1F1A17] text-[10px]">
                    <span>T2 · #102</span>
                    <CheckCircle2 className="w-3 h-3 text-success" />
                  </div>
                  <p className="text-[9px] text-[#6F655C] leading-tight">1× Sea Salt Brownie</p>
                  <p className="text-[9px] text-[#6F655C] leading-tight">1× Iced Americano</p>
                </div>
              </div>

              {/* Bill / Settle Col */}
              <div className="rounded-xl bg-white border border-[#E7DFD3] p-2 space-y-2 hidden sm:block">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold uppercase tracking-wider text-[9px] text-[#1F1A17] bg-[#E7DFD3] px-1.5 py-0.5 rounded">
                    Billed
                  </span>
                </div>
                <div className="p-1.5 rounded-lg bg-[#FAF7F2] border border-[#E7DFD3]/80 space-y-1">
                  <div className="flex justify-between font-bold text-[#1F1A17] text-[10px]">
                    <span>T1 · UPI</span>
                    <span className="text-success font-black tabular-nums">₹441</span>
                  </div>
                  <p className="text-[9px] text-[#6F655C]">50/50 GST Split Paid</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Foreground Phone Mockup (Lock-Screen Web Push Notifications) */}
        <div
          className="relative z-20 -left-6 sm:-left-12 lg:-left-10 top-0 sm:top-2 w-[270px] min-[380px]:w-[290px] sm:w-[310px] rounded-[38px] sm:rounded-[44px] bg-[#110D0B] p-[8px] sm:p-[10px] shadow-[0_45px_90px_-25px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.12)_inset]"
          style={{ transform: "rotate(-3deg)" }}
        >
          {/* Phone Display */}
          <div className="relative rounded-[32px] sm:rounded-[36px] overflow-hidden bg-gradient-to-b from-[#2E1812] via-[#21110C] to-[#120906] min-h-[460px] sm:min-h-[510px] px-3.5 sm:px-4 pt-3.5 pb-6 text-white">
            {/* Ambient inner glow */}
            <div className="absolute -top-12 -right-10 w-52 h-52 rounded-full bg-primary/45 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 -left-10 w-44 h-44 rounded-full bg-accent/25 blur-3xl pointer-events-none" />

            {/* Status bar */}
            <div className="relative flex items-center justify-between text-white/80 text-[11px] font-semibold px-2">
              <span className="tabular-nums">{time}</span>
              {/* Dynamic Island */}
              <span className="absolute left-1/2 -translate-x-1/2 -top-0.5 w-20 sm:w-24 h-5 rounded-full bg-black flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1F1A17] mr-2" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#181210]" />
              </span>
              <span className="flex items-center gap-1">
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
                <BatteryFull className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* Lock screen Clock */}
            <div className="relative text-center mt-6 sm:mt-8 mb-5 sm:mb-6">
              <p className="text-[11px] sm:text-[12px] font-medium text-white/70 min-h-[18px]">{date}</p>
              <p className="font-display text-[54px] sm:text-[64px] leading-none font-light tracking-tight tabular-nums mt-0.5">
                {time}
              </p>
            </div>

            {/* Notification Stack */}
            <div className="relative h-[210px] sm:h-[230px]">
              {stack
                .map((n, depth) => ({ n, depth }))
                .reverse()
                .map(({ n, depth }) => (
                  <div
                    key={`${idx}-${depth}`}
                    className={cn(
                      "absolute inset-x-0 rounded-[18px] sm:rounded-[20px] bg-white/95 backdrop-blur-xl p-3 sm:p-3.5 text-[#1F1A17] shadow-xl transition-all duration-500 ease-out border border-white/50",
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
                        <span className="w-4 h-4 rounded-[4px] bg-primary flex items-center justify-center text-white shrink-0">
                          <Bell className="w-2.5 h-2.5" />
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1F1A17] truncate">
                          {n.cafe} · Web Push
                        </span>
                      </div>
                      <span className="text-[9px] text-[#6F655C] font-semibold shrink-0">{n.time}</span>
                    </div>
                    <p className="text-[11px] sm:text-[12px] font-bold leading-snug text-[#1F1A17]">
                      {n.emoji} {n.title}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-[#554D47] leading-snug mt-1 line-clamp-2">
                      {n.body}
                    </p>
                  </div>
                ))}
            </div>

            {/* Home indicator bar */}
            <div className="absolute bottom-2.5 inset-x-0 flex justify-center">
              <span className="w-24 sm:w-28 h-1 rounded-full bg-white/50" />
            </div>
          </div>
        </div>

        {/* Floating Trust Chips placed cleanly around composition */}
        <div className="absolute z-40 -top-2 left-2 sm:-left-6 rounded-2xl bg-white border border-[#E7DFD3] shadow-xl px-3 py-2 -rotate-3">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-[#6F655C]">Web Push</p>
          <p className="font-display text-lg sm:text-xl font-black text-primary leading-none mt-0.5">₹0 / message</p>
        </div>

        <div className="absolute z-40 -bottom-2 right-2 sm:right-6 rounded-2xl bg-[#181210] border border-white/15 text-white shadow-xl px-3.5 py-2 rotate-2">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-accent">Order Commission</p>
          <p className="font-display text-lg sm:text-xl font-black text-white leading-none mt-0.5">0% flat</p>
        </div>

        <div className="hidden sm:flex absolute z-30 bottom-14 -left-8 rounded-full bg-white border border-[#E7DFD3] shadow-lg px-3 py-1.5 items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-success text-white flex items-center justify-center text-[10px] font-black">
            ✓
          </span>
          <span className="text-[11px] font-bold text-[#1F1A17]">No app install</span>
        </div>
      </div>
    </div>
  );
}
