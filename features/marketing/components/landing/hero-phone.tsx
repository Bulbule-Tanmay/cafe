"use client";

import { useEffect, useState } from "react";
import { Bell, Wifi, BatteryFull, Signal } from "lucide-react";
import { cn } from "@/lib/utils";

const OFFERS = [
  {
    emoji: "🌧️",
    title: "Pouring outside? Hot chocolate on us",
    body: "Free Belgian brownie with any manual brew or latte. Tap to claim before 7 PM!",
    time: "now",
  },
  {
    emoji: "☕",
    title: "Quiet Tuesday, loud flavours",
    body: "Buy 1 cold brew, get 1 free until 5 PM. Show this alert at the counter.",
    time: "2m ago",
  },
  {
    emoji: "🥐",
    title: "Fresh croissants just came out",
    body: "Warm, flaky and 20% off for the next hour. Order from your table or the counter.",
    time: "9m ago",
  },
];

export function HeroPhone() {
  const [idx, setIdx] = useState(0);
  const [time, setTime] = useState("9:41");
  const [date, setDate] = useState("");

  useEffect(() => {
    const t = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
      setDate(d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }));
    };
    t();
    const clock = setInterval(t, 30000);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cycle = reduce ? undefined : setInterval(() => setIdx((i) => (i + 1) % OFFERS.length), 3800);
    return () => {
      clearInterval(clock);
      if (cycle) clearInterval(cycle);
    };
  }, []);

  const stack = [0, 1, 2].map((k) => OFFERS[(idx - k + OFFERS.length * 3) % OFFERS.length]);

  return (
    <div className="relative w-full max-w-[290px] min-[380px]:max-w-[330px] mx-auto select-none" aria-hidden="true">
      {/* glow */}
      <div className="absolute -inset-10 rounded-full bg-gradient-to-tr from-primary/40 via-accent/30 to-transparent blur-3xl" />

      <div className="lp-float relative" style={{ ["--lp-rot" as string]: "-2deg" }}>
        <div className="relative rounded-[40px] sm:rounded-[46px] bg-[#0d0c0b] p-[8px] sm:p-[10px] shadow-[0_50px_100px_-30px_rgba(31,26,23,0.75),0_0_0_1px_rgba(255,255,255,0.08)_inset]">
          <div className="relative rounded-[34px] sm:rounded-[38px] overflow-hidden bg-gradient-to-b from-[#3a2018] via-[#2a1712] to-[#150c09] min-h-[480px] sm:min-h-[560px] px-3.5 sm:px-4 pt-4 pb-6">
            {/* wallpaper */}
            <div className="absolute -top-16 -right-10 w-64 h-64 rounded-full bg-primary/50 blur-3xl" />
            <div className="absolute bottom-0 -left-10 w-56 h-56 rounded-full bg-accent/30 blur-3xl" />

            {/* status bar */}
            <div className="relative flex items-center justify-between text-white/80 text-[11px] font-semibold px-2">
              <span className="tabular-nums">{time}</span>
              <span className="absolute left-1/2 -translate-x-1/2 -top-0.5 w-20 sm:w-24 h-5 sm:h-6 rounded-full bg-black" />
              <span className="flex items-center gap-1">
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
                <BatteryFull className="w-3.5 h-3.5" />
              </span>
            </div>

            {/* clock */}
            <div className="relative text-center mt-5 sm:mt-9 mb-5 sm:mb-7 text-white">
              <p className="text-[12px] font-medium text-white/70 min-h-[18px]">{date || " "}</p>
              <p className="font-display text-[60px] sm:text-[76px] leading-none font-light tracking-tight tabular-nums">
                {time}
              </p>
            </div>

            {/* notification stack */}
            <div className="relative h-[210px] sm:h-[250px]">
              {stack
                .map((n, depth) => ({ n, depth }))
                .reverse()
                .map(({ n, depth }) => (
                  <div
                    key={`${idx}-${depth}`}
                    className={cn(
                      "absolute inset-x-0 rounded-[20px] sm:rounded-[22px] bg-white/92 backdrop-blur-xl p-3 sm:p-3.5 text-ink shadow-xl transition-all duration-500 ease-out border border-white/40",
                      depth === 0 && "lp-notif-in z-30"
                    )}
                    style={{
                      top: depth * 12,
                      transform: depth === 0 ? undefined : `scale(${1 - depth * 0.05})`,
                      opacity: depth === 0 ? 1 : 0.85 - depth * 0.3,
                      zIndex: 30 - depth,
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-[18px] h-[18px] rounded-[5px] bg-primary flex items-center justify-center text-white">
                          <Bell className="w-2.5 h-2.5" />
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider">Café Mocha · demo</span>
                      </div>
                      <span className="text-[10px] text-muted font-semibold">{n.time}</span>
                    </div>
                    <p className="text-[12px] sm:text-[13px] font-bold leading-snug">
                      {n.emoji} {n.title}
                    </p>
                    <p className="text-[11px] sm:text-[12px] text-[#554D47] leading-snug mt-1 line-clamp-2 sm:line-clamp-none">{n.body}</p>
                  </div>
                ))}
            </div>

            <div className="absolute bottom-3 inset-x-0 flex justify-center">
              <span className="w-28 sm:w-32 h-1.5 rounded-full bg-white/50" />
            </div>
          </div>
        </div>

        {/* floating chips — contained safely inside viewport on mobile */}
        <div className="absolute z-40 left-0 sm:-left-12 top-16 sm:top-24 -rotate-6 rounded-2xl bg-white border border-line shadow-xl px-3 py-2 sm:px-3.5 sm:py-2.5">
          <p className="text-[9px] sm:text-[10px] font-bold text-muted uppercase tracking-wider">Per message</p>
          <p className="font-display text-xl sm:text-2xl font-black text-primary leading-none mt-0.5">₹0</p>
        </div>
        <div className="absolute z-40 right-0 sm:-right-10 bottom-16 sm:bottom-24 rotate-3 rounded-2xl bg-ink text-white shadow-xl px-3 py-2 sm:px-3.5 sm:py-2.5">
          <p className="text-[9px] sm:text-[10px] font-bold text-white/60 uppercase tracking-wider">Order commission</p>
          <p className="font-display text-xl sm:text-2xl font-black text-accent leading-none mt-0.5">0%</p>
        </div>
        <div className="hidden sm:flex absolute z-40 sm:-left-10 bottom-8 rounded-full bg-white border border-line shadow-xl pl-2.5 pr-4 py-2 items-center gap-2">
          <span className="relative flex w-7 h-7 items-center justify-center">
            <span className="lp-ring absolute inset-0 rounded-full bg-success/40" />
            <span className="relative w-7 h-7 rounded-full bg-success text-white flex items-center justify-center text-[13px] font-black">
              ✓
            </span>
          </span>
          <span className="text-[11px] font-bold leading-tight">
            No app
            <br />
            install
          </span>
        </div>
      </div>
    </div>
  );
}
