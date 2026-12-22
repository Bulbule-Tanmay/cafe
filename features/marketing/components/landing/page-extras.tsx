"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

/** Reading-progress line, mobile sticky CTA, and card spotlight listener. */
export function PageExtras() {
  const [progress, setProgress] = useState(0);
  const [showCta, setShowCta] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        const y = window.scrollY;
        setProgress(max > 0 ? Math.min(1, y / max) : 0);
        setShowCta(y > window.innerHeight * 0.85 && max - y > window.innerHeight * 0.75);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-spotlight]");
      if (!target) return;
      const r = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${e.clientX - r.left}px`);
      target.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-[60] h-[3px] pointer-events-none"
      >
        <div
          className="h-full origin-left bg-gradient-to-r from-brand via-brand-text to-brand-deep"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {showCta && !dismissed && (
        <div
          role="region"
          aria-label="Start your free trial"
          className="lp-notif-in sm:hidden fixed bottom-3 left-3 right-3 z-50 flex items-center gap-2 rounded-full bg-ink text-white p-1.5 pl-5 shadow-[0_20px_40px_-10px_#0f1a0c90]"
        >
          <p className="flex-1 text-xs font-semibold leading-tight">
            Flat ₹499/mo · 0% cut
            <span className="block text-white/65 font-medium text-[11px]">7-day free trial</span>
          </p>
          <Link
            href="/signup"
            className="mp-cta-pill h-10 px-4 text-xs"
          >
            Start free <ArrowRight className="mp-arrow w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setDismissed(true)}
            className="w-8 h-8 flex items-center justify-center text-white/60 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
