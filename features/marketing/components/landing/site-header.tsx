"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  UtensilsCrossed,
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
import { cn } from "@/lib/utils";

const NAV = [
  { id: "features", label: "OS Features" },
  { id: "tour", label: "Tour" },
  { id: "demo", label: "Live Demos" },
  { id: "comparison", label: "Push vs WA" },
  { id: "gallery", label: "Screenshots" },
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
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setScrolled(y > 12);
        setProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0);
        setShowBar(y > 640 && max - y > 900);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll-spy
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

  // Mobile sheet: lock scroll + Esc to close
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

      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5 pt-3">
        <div
          className={cn(
            "relative mx-auto max-w-6xl rounded-full border transition-all duration-300",
            scrolled
              ? "bg-white/85 backdrop-blur-xl border-line shadow-[0_12px_40px_-16px_rgba(31,26,23,0.35)]"
              : "bg-white/60 backdrop-blur-md border-white/60"
          )}
        >
          <div className="flex items-center justify-between h-14 pl-3 pr-2 sm:pl-4">
            <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label={`${brand} home`}>
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-light to-primary flex items-center justify-center text-white shadow-[0_6px_16px_-6px_rgba(184,64,42,0.8)]">
                <UtensilsCrossed className="w-[18px] h-[18px]" />
              </span>
              <span className="leading-none">
                <span className="font-display text-xl font-extrabold tracking-tight text-ink block">
                  {brand}
                </span>
                <span className="hidden sm:block text-[10px] text-muted font-semibold tracking-wide mt-0.5">
                  for Indian Cafés
                </span>
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5 text-[13px] font-semibold text-muted">
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  data-active={active === n.id}
                  className="lp-nav-link px-3.5 py-2 rounded-full hover:text-ink transition-colors"
                >
                  {n.label}
                </a>
              ))}
              <div className="relative group">
                <button
                  type="button"
                  aria-haspopup="true"
                  className="px-3.5 py-2 rounded-full hover:text-ink transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  Resources
                  <ChevronDown className="w-3.5 h-3.5 transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                </button>
                <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200 absolute right-0 top-full pt-3 w-72">
                  <ul className="bg-white rounded-2xl border border-line shadow-[0_24px_60px_-20px_rgba(31,26,23,0.4)] p-2">
                    {RESOURCES.map((r) => (
                      <li key={r.href}>
                        <Link
                          href={r.href}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-bg transition-colors"
                        >
                          <span className="mt-0.5 w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <r.icon className="w-4 h-4" />
                          </span>
                          <span>
                            <span className="block text-[13px] font-bold text-ink">{r.label}</span>
                            <span className="block text-[11px] text-muted font-medium">{r.desc}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </nav>

            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className="hidden sm:inline-flex px-3.5 py-2 rounded-full text-[13px] font-semibold text-muted hover:text-ink transition-colors"
              >
                Staff login
              </Link>
              <Link
                href="/signup"
                className="lp-shine group hidden sm:inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-primary hover:bg-primary-hover text-white text-[13px] font-bold shadow-[0_8px_22px_-8px_rgba(184,64,42,0.8)] transition-colors"
              >
                Register café
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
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

          {/* scroll progress */}
          <span
            aria-hidden
            className="absolute left-6 right-6 -bottom-px h-[2px] rounded-full overflow-hidden"
          >
            <span
              className="block h-full bg-gradient-to-r from-primary to-accent origin-left"
              style={{ width: `${progress}%` }}
            />
          </span>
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
          className="absolute inset-0 bg-ink/60 backdrop-blur-sm cursor-default"
          tabIndex={open ? 0 : -1}
        />
        <div
          className={cn(
            "absolute inset-x-3 top-3 rounded-[28px] bg-bg border border-line shadow-2xl p-5 max-h-[calc(100dvh-24px)] overflow-y-auto transition-transform duration-300",
            open ? "translate-y-0" : "-translate-y-6"
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="font-display text-xl font-extrabold">{brand}</span>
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
                  "flex items-center justify-between rounded-2xl px-4 py-3.5 font-display text-2xl font-extrabold tracking-tight transition-colors",
                  active === n.id ? "bg-white text-primary" : "text-ink hover:bg-white"
                )}
              >
                <span>{n.label}</span>
                <span className="text-xs font-sans font-bold text-muted tabular-nums">0{i + 1}</span>
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {RESOURCES.slice(0, 4).map((r) => (
              <Link
                key={r.href}
                href={r.href}
                tabIndex={open ? 0 : -1}
                className="flex items-center gap-2 rounded-2xl bg-white border border-line px-3 py-2.5 text-[13px] font-bold"
              >
                <r.icon className="w-4 h-4 text-primary" />
                {r.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 grid gap-2">
            <Link
              href="/signup"
              tabIndex={open ? 0 : -1}
              className="h-13 py-3.5 rounded-full bg-primary text-white font-bold text-center flex items-center justify-center gap-2"
            >
              Register your café · ₹499/mo <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/cafe-mocha"
              tabIndex={open ? 0 : -1}
              className="py-3 rounded-full border border-[#D5CABE] bg-white font-bold text-center text-sm"
            >
              View live demo menu
            </Link>
            <Link href="/login" tabIndex={open ? 0 : -1} className="py-2 text-center text-sm font-semibold text-muted">
              Staff login
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile sticky CTA */}
      <div
        className={cn(
          "fixed bottom-3 inset-x-3 z-40 sm:hidden transition-all duration-300",
          showBar && !open ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0 pointer-events-none"
        )}
      >
        <Link
          href="/signup"
          tabIndex={showBar ? 0 : -1}
          className="lp-shine flex items-center justify-between rounded-full bg-ink text-white pl-6 pr-2 h-14 shadow-[0_18px_40px_-12px_rgba(31,26,23,0.7)]"
        >
          <span className="text-sm font-bold">
            Go live today <span className="text-accent">· ₹499/mo</span>
          </span>
          <span className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <ArrowRight className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </>
  );
}
