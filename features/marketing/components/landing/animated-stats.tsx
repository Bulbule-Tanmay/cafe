"use client";

import { useEffect, useRef, useState } from "react";

type Stat = {
  to: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sub: string;
};

const STATS: Stat[] = [
  { to: 0, prefix: "₹", label: "per push message", sub: "unlimited broadcasts" },
  { to: 499, prefix: "₹", label: "flat per month", sub: "GST-inclusive" },
  { to: 0, suffix: "%", label: "commission on food", sub: "direct-to-bank UPI" },
  { to: 5, prefix: "<", suffix: " min", label: "to go live", sub: "zero hardware to buy" },
];

function useCountUp(to: number, active: boolean, duration = 1200) {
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
      setProgress(1 - Math.pow(1 - t, 4));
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
    <div className="px-4 py-6 sm:py-7 text-center">
      <dt className="sr-only">{stat.label}</dt>
      <dd className="mp-num-grad text-4xl sm:text-5xl tracking-[-0.03em]">
        {stat.prefix}
        {value}
        {stat.suffix}
      </dd>
      <p aria-hidden="true" className="text-[13px] font-bold text-ink mt-2">
        {stat.label}
      </p>
      <p aria-hidden="true" className="text-[11px] text-ink-soft font-medium mt-0.5">
        {stat.sub}
      </p>
    </div>
  );
}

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
      className="grid grid-cols-2 md:grid-cols-4 rounded-[24px] bg-white border border-rule shadow-[0_1px_2px_#0f1a0c0a,0_18px_40px_-30px_#0f1a0c47] divide-x divide-y md:divide-y-0 divide-rule overflow-hidden"
    >
      {STATS.map((s) => (
        <StatCell key={s.label} stat={s} active={active} />
      ))}
    </dl>
  );
}
