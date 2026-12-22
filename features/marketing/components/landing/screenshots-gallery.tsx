"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface GalleryItem {
  id: string;
  title: string;
  tag: string;
  description: string;
  src: string;
  device: "mobile" | "desktop";
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "diner-qr",
    title: "Interactive Table QR Menu",
    tag: "Mobile Diner View",
    description: "Veg-only filter, instant search, Call Waiter, FSSAI veg/non-veg marks, and 1-tap ordering in Safari/Chrome.",
    src: "/marketing/screen-diner-menu-v2.webp",
    device: "mobile",
  },
  {
    id: "kds-board",
    title: "Kitchen Display System (KDS)",
    tag: "Kitchen Staff",
    description: "Real-time 4-column tickets (Pending, Preparing, Ready, Paid) with audio chimes on any tablet or screen.",
    src: "/marketing/screen-kds-board-v2.webp",
    device: "desktop",
  },
  {
    id: "pos-billing",
    title: "Counter POS & Settlement",
    tag: "Cashier & Staff",
    description: "Active orders, table management, 50/50 CGST & SGST computation, and cash/UPI settlement.",
    src: "/marketing/screen-pos-billing-v2.webp",
    device: "desktop",
  },
  {
    id: "gst-receipt",
    title: "Statutory 80mm GST Receipt",
    tag: "Digital & Thermal",
    description: "Sequential tax invoice with CGST/SGST breakdown, round-off, barcode, and round-up rewards credit.",
    src: "/marketing/screen-gst-receipt-v2.webp",
    device: "mobile",
  },
  {
    id: "owner-reports",
    title: "Owner Reports & Analytics",
    tag: "Sales & GST Ledger",
    description: "Live turnover, completed orders, UPI vs Cash collection split, 50/50 GST ledger, and CSV export.",
    src: "/marketing/screen-owner-reports-v2.webp",
    device: "desktop",
  },
  {
    id: "marketing-hub",
    title: "Marketing & Promotions Hub",
    tag: "Web Push & Coupons",
    description: "Track push subscribers, 100% delivery rate, 24h attributed revenue in ₹, coupons, and sent broadcasts.",
    src: "/marketing/screen-marketing-hub-v2.webp",
    device: "desktop",
  },
  {
    id: "campaign-composer",
    title: "Push Campaign Composer",
    tag: "One-Tap Broadcasts",
    description: "Pick templates, target audiences, preview Android & iOS lock-screens live, and auto-respect IST quiet hours.",
    src: "/marketing/screen-campaign-composer-v2.webp",
    device: "desktop",
  },
  {
    id: "offers-tent",
    title: "Printable Offers QR Tent",
    tag: "In-Store Growth",
    description: "Print cardstock table tents and counter stickers that convert everyday walk-ins into push subscribers.",
    src: "/marketing/screen-offers-tent-v2.webp",
    device: "desktop",
  },
  {
    id: "tables-qr",
    title: "Tables & QR Standee Manager",
    tag: "Floor Setup",
    description: "Manage table seating capacity, generate table-specific QR codes, and export A4 print sheets.",
    src: "/marketing/screen-tables-qr-v2.webp",
    device: "desktop",
  },
];

export function ScreenshotsGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  const close = () => {
    setActiveIndex(null);
    setZoomed(false);
  };
  const prev = () => {
    if (activeIndex === null) return;
    setZoomed(false);
    setActiveIndex((activeIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length);
  };
  const next = () => {
    if (activeIndex === null) return;
    setZoomed(false);
    setActiveIndex((activeIndex + 1) % GALLERY_ITEMS.length);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="py-20 sm:py-28 bg-white">
      <div className="mp-container space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-rule pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="mp-eyebrow">Production interface</p>
            <h2
              id="gallery-heading"
              className="mp-display text-[clamp(2rem,4.6vw,3.75rem)] text-balance"
            >
              Real screens from <em>live countertops.</em>
            </h2>
          </div>
          <p className="text-sm sm:text-[15px] text-ink-soft max-w-sm">
            Click any frame to open the fullscreen viewer with zoom and keyboard navigation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setZoomed(false);
              }}
              className="text-left group mp-shot-frame hover:-translate-y-1 hover:border-[#2b9a0073] transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div className="relative w-full rounded-[10px] lg:rounded-[13px] overflow-hidden bg-wash/60 shadow-[inset_0_0_0_1px_#0f1a0c1a] aspect-[4/3]">
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  unoptimized
                  className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                />
                <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 border border-rule text-ink flex items-center justify-center shadow-sm group-hover:bg-brand transition-colors">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>

              <div className="p-3.5 sm:p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-brand-text">
                    {item.tag}
                  </span>
                  <span className="font-mono text-[11px] text-ink-soft tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="mp-display text-[1.15rem] sm:text-[1.28rem] leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs text-ink-soft line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* #0d140b Fullscreen Lightbox Viewer */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="mp-viewer-in fixed inset-0 z-[70] flex flex-col bg-[#0d140b] text-white"
          onClick={close}
        >
          {/* Top toolbar */}
          <div
            className="flex items-center justify-between gap-3 px-4 sm:px-6 h-16 border-b border-white/15 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-brand">
                {activeItem.tag}
              </p>
              <h3 className="font-display font-extrabold [font-stretch:88%] text-base sm:text-lg truncate">
                {activeItem.title}
              </h3>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-xs text-white/75 tabular-nums mr-1">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(GALLERY_ITEMS.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? "Zoom out" : "Zoom in"}
                className="h-9 px-3 rounded-full bg-[#ffffff14] hover:bg-[#ffffff29] border border-[#ffffff4d] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
                <span className="hidden sm:inline">{zoomed ? "Zoom out" : "Zoom in"}</span>
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Close viewer"
                className="w-9 h-9 rounded-full bg-[#ffffff14] hover:bg-[#ffffff29] border border-[#ffffff4d] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Stage */}
          <div
            className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={cn(
                "relative transition-transform duration-200",
                activeItem.device === "mobile"
                  ? "w-[320px] sm:w-[360px] aspect-[390/844]"
                  : "w-full max-w-5xl aspect-[1200/760]",
                zoomed && "scale-125 origin-center"
              )}
            >
              <Image
                src={activeItem.src}
                alt={activeItem.title}
                fill
                sizes="100vw"
                unoptimized
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Bottom nav bar */}
          <div
            className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 border-t border-white/15 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={prev}
              className="h-10 px-4 rounded-full bg-[#ffffff14] hover:bg-[#ffffff29] border border-[#ffffff4d] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <p className="hidden md:block text-xs text-white/75 text-center truncate max-w-xl">
              {activeItem.description}
            </p>
            <button
              type="button"
              onClick={next}
              className="h-10 px-4 rounded-full bg-[#ffffff14] hover:bg-[#ffffff29] border border-[#ffffff4d] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
