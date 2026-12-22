"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Menu,
  X,
  ChevronDown,
  BookOpen,
  Calculator,
  Coffee,
  Scale,
  Library,
} from "lucide-react";
import { CryemicLogo } from "@/components/ui/cryemic-logo";
import { cn } from "@/lib/utils";

const NAV = [
  { id: "problems", label: "Problems" },
  { id: "process", label: "Process" },
  { id: "tour", label: "Tour" },
  { id: "demo", label: "Demos" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const;

const RESOURCES = [
  { href: "/blog", label: "Blog", desc: "Playbooks for café owners", icon: BookOpen },
  { href: "/tools", label: "Free tools", desc: "GST & WhatsApp-vs-Push calculators", icon: Calculator },
  { href: "/compare", label: "Comparisons", desc: "Cryemic vs the alternatives", icon: Scale },
  { href: "/glossary", label: "Glossary", desc: "Restaurant-tech terms, explained", icon: Library },
  { href: "/cafe-mocha", label: "Live demo menu", desc: "What your diners will see", icon: Coffee },
];

export function SiteHeader({ brand }: { brand: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrolled(window.scrollY > 18));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const targets = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-ink focus:text-white focus:px-4 focus:py-2 focus:rounded-full text-sm font-bold"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed top-0 inset-x-0 z-50 transition-all duration-200",
          scrolled
            ? "bg-white/92 backdrop-blur-md border-b border-rule"
            : "bg-transparent"
        )}
      >
        <div className="mp-container h-[72px] md:h-[84px] flex items-center justify-between gap-3">
          {/* Brand mark */}
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-[12px] text-ink shrink-0 focus-visible:outline-2 focus-visible:outline-brand-deep focus-visible:outline-offset-[3px]"
            aria-label={`${brand} home`}
          >
            <CryemicLogo size={40} className="w-9 h-9 sm:w-10 sm:h-10" />
            <span className="font-display font-extrabold [font-stretch:88%] text-[1.22rem] sm:text-[1.32rem] leading-none tracking-[-0.02em] text-ink whitespace-nowrap">
              {brand}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 text-[13.5px] font-semibold text-ink-soft"
          >
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                data-active={active === n.id}
                className="lp-nav-link px-3.5 py-2 rounded-full hover:text-ink hover:bg-wash/70 transition-colors whitespace-nowrap"
              >
                {n.label}
              </a>
            ))}
            <div className="relative group">
              <button
                type="button"
                aria-haspopup="true"
                className="px-3.5 py-2 rounded-full hover:text-ink hover:bg-wash/70 transition-colors inline-flex items-center gap-1 cursor-pointer"
              >
                Resources
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
              </button>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 absolute right-0 top-full pt-3 w-72">
                <ul className="bg-white rounded-[20px] border border-rule shadow-[0_24px_60px_-24px_#0f1a0c40] p-2">
                  {RESOURCES.map((r) => (
                    <li key={r.href}>
                      <Link
                        href={r.href}
                        className="flex items-start gap-3 p-2.5 rounded-[12px] hover:bg-wash transition-colors"
                      >
                        <span className="mt-0.5 w-8 h-8 rounded-[10px] bg-wash text-brand-deep flex items-center justify-center shrink-0">
                          <r.icon className="w-4 h-4" />
                        </span>
                        <span>
                          <span className="block text-[13px] font-bold text-ink">{r.label}</span>
                          <span className="block text-[11px] text-ink-soft font-medium">{r.desc}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3.5 py-2 rounded-full text-[13.5px] font-semibold text-ink-soft hover:text-ink hover:bg-wash/70 transition-colors whitespace-nowrap"
            >
              Staff login
            </Link>
            <Link
              href="/signup"
              className="mp-cta-pill min-h-[42px] sm:min-h-[44px] px-4 sm:px-5 text-[0.92rem] sm:text-[1rem] whitespace-nowrap"
            >
              <span className="hidden min-[390px]:inline">Start free</span>
              <span className="min-[390px]:hidden">Try</span>
              <ArrowRight className="mp-arrow w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="lg:hidden w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sheet */}
      <div
        className={cn(
          "fixed inset-0 z-[60] lg:hidden transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        aria-hidden={!open}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-ink/55 backdrop-blur-sm cursor-default"
          tabIndex={open ? 0 : -1}
        />
        <div
          className={cn(
            "absolute inset-x-3 top-3 rounded-[28px] bg-white border border-rule shadow-2xl p-5 max-h-[calc(100dvh-24px)] overflow-y-auto transition-transform duration-300",
            open ? "translate-y-0" : "-translate-y-6"
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="inline-flex items-center gap-2">
              <CryemicLogo size={34} />
              <span className="font-display text-xl font-extrabold [font-stretch:88%] text-ink">
                {brand}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              tabIndex={open ? 0 : -1}
              className="w-10 h-10 rounded-full bg-ink text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="grid gap-1">
            {NAV.map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-[16px] px-4 py-3 font-display text-2xl font-extrabold [font-stretch:88%] tracking-[-0.02em] transition-colors",
                  active === n.id ? "bg-wash text-brand-deep" : "text-ink hover:bg-wash/60"
                )}
              >
                <span>{n.label}</span>
                <span className="text-xs font-sans font-bold text-ink-soft tabular-nums">
                  0{i + 1}
                </span>
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {RESOURCES.slice(0, 4).map((r) => (
              <Link
                key={r.href}
                href={r.href}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-[14px] bg-wash/60 border border-[#2b9a0024] px-3 py-2.5 text-[13px] font-bold text-ink"
              >
                <r.icon className="w-4 h-4 text-brand-deep shrink-0" />
                {r.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 grid gap-2">
            <Link
              href="/signup"
              tabIndex={open ? 0 : -1}
              className="mp-cta-pill h-12 text-base"
            >
              Start 7-day free trial · ₹0 today <ArrowRight className="mp-arrow w-4 h-4" />
            </Link>
            <Link
              href="/cafe-mocha"
              tabIndex={open ? 0 : -1}
              className="py-3 rounded-full border border-[#0f1a0c29] bg-white font-bold text-center text-sm text-ink"
            >
              View live demo menu
            </Link>
            <Link
              href="/login"
              tabIndex={open ? 0 : -1}
              className="py-2 text-center text-sm font-semibold text-ink-soft"
            >
              Staff login
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
