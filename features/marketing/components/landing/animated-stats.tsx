"use client";

import { useEffect, useRef, useState } from "react";

type Stat = {
  /** Final numeric value shown. */
  to: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sub: string;
};

const STATS: Stat[] = [
  { to: 0, prefix: "₹", label: "per push message", sub: "unlimited broadcasts" },
  { to: 499, prefix: "₹", label: "flat per month", sub: "GST-inclusive" },
  { to: 0, suffix: "%", label: "commission on food", sub: "direct-to-bank settlement" },
  { to: 5, prefix: "<", suffix: " min", label: "to go live", sub: "zero hardware to buy" },
];

function useCountUp(to: number, active: boolean, duration = 1400) {
  // Progress 0→1. Starts at 1 so the server render and no-JS view show final values.
  const [progress, setProgress] = useState(1);
  const played = useRef(false);

  useEffect(() => {
    if (!active || played.current) return;
    played.current = true;
    if (to === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(1 - Math.pow(1 - t, 4)); // easeOutQuart
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, to, duration]);

  return Math.round(to * progress);
}

function StatCell({ stat, active }: { stat: Stat; active: boolean }) {
  const value = useCountUp(stat.to, active);
  return (
    <div className="px-4 py-5 sm:py-6 text-center group">
      <dt className="sr-only">{stat.label}</dt>
      <dd className="font-display text-3xl sm:text-4xl font-black tracking-tight text-primary tabular-nums transition-transform duration-300 group-hover:scale-110">
        {stat.prefix}
        {value}
        {stat.suffix}
      </dd>
      <p aria-hidden="true" className="text-xs font-bold text-[#1F1A17] mt-1">
        {stat.label}
      </p>
      <p aria-hidden="true" className="text-[10px] text-[#6F655C] font-medium">
        {stat.sub}
      </p>
    </div>
  );
}

/** Quick-stat bar whose numbers count up the first time it scrolls into view. */
export function AnimatedStats() {
  const ref = useRef<HTMLDListElement | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <dl
      ref={ref}
      className="grid grid-cols-2 md:grid-cols-4 rounded-[26px] bg-white border border-[#E7DFD3] shadow-[0_20px_50px_-25px_rgba(31,26,23,0.15)] divide-x divide-y md:divide-y-0 divide-[#E7DFD3] overflow-hidden"
    >
      {STATS.map((s) => (
        <StatCell key={s.label} stat={s} active={active} />
      ))}
    </dl>
  );
}
