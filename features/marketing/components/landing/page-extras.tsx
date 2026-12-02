"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

/**
 * Small, dependency-free page behaviours for the landing page:
 *  - a thin reading-progress bar under the header
 *  - a mobile sticky CTA that appears after the hero and hides near the footer CTA
 *  - a cursor "spotlight" glow on any element marked with data-spotlight
 */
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
        // Show after the hero, hide when the user is within a screen of the bottom.
        setShowCta(y > window.innerHeight * 0.9 && max - y > window.innerHeight * 0.8);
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

  // Spotlight: one delegated listener, sets --mx/--my on the hovered card.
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
          className="h-full origin-left bg-gradient-to-r from-primary via-primary-light to-accent"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>

      {showCta && !dismissed && (
        <div
          role="region"
          aria-label="Start your free trial"
          className="lp-notif-in sm:hidden fixed bottom-3 left-3 right-3 z-50 flex items-center gap-2 rounded-2xl bg-[#181210] text-white p-2 pl-4 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)]"
        >
          <p className="flex-1 text-xs font-semibold leading-tight">
            Run your café for ₹499/mo
            <span className="block text-white/60 font-medium">7-day free trial · ₹0 today</span>
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold"
          >
            Start free <ArrowRight className="w-3.5 h-3.5" />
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
