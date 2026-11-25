"use client";

import { useState } from "react";
import Image from "next/image";
import { X, ZoomIn, Smartphone, Laptop } from "lucide-react";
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
    title: "Diner QR Table Menu",
    tag: "Mobile Diner View",
    description: "Browse menu categories, FSSAI veg/non-veg tags, and customize milk & sweetness in mobile Safari/Chrome.",
    src: "/marketing/screen-diner-menu.png",
    device: "mobile",
  },
  {
    id: "kds-board",
    title: "Kitchen Display System (KDS)",
    tag: "Kitchen Staff",
    description: "Real-time 4-column tickets (Pending, Preparing, Ready, Paid) with audio chimes on any tablet or screen.",
    src: "/marketing/screen-kds-board.png",
    device: "desktop",
  },
  {
    id: "pos-billing",
    title: "Counter POS & Settlement",
    tag: "Cashier & Staff",
    description: "Active orders, table management, 50/50 CGST & SGST computation, and cash/UPI settlement.",
    src: "/marketing/screen-pos-billing.png",
    device: "desktop",
  },
  {
    id: "gst-receipt",
    title: "Statutory 80mm GST Receipt",
    tag: "Digital & Thermal",
    description: "Sequential tax invoice with CGST/SGST breakdown, round-off, and round-up rewards credit.",
    src: "/marketing/screen-gst-receipt.png",
    device: "mobile",
  },
  {
    id: "owner-analytics",
    title: "Owner Analytics & Overview",
    tag: "Owner Dashboard",
    description: "Live revenue, order counts, push notification subscriber growth, and system health status.",
    src: "/marketing/screen-owner-dashboard.png",
    device: "desktop",
  },
  {
    id: "push-offers",
    title: "Diner Push Offers & Opt-in",
    tag: "Diner PWA View",
    description: "Soft opt-in tent card flow where diners subscribe to receive lock-screen broadcasts for ₹0.",
    src: "/marketing/screen-push-offers.png",
    device: "mobile",
  },
  {
    id: "settings-rewards",
    title: "Settings & Round-Up Rewards",
    tag: "Manager Controls",
    description: "Configure operating hours, UPI ID, GSTIN, receipt footers, and round-up change rewards.",
    src: "/marketing/screen-settings-rewards.png",
    device: "desktop",
  },
];

export function ScreenshotsGallery() {
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  return (
    <section id="screenshots" aria-labelledby="gallery-heading" className="py-20 sm:py-28 bg-[#FAF7F2]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full inline-block">
            Production Interface
          </span>
          <h2
            id="gallery-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            Real screens from live countertops
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            Click any device below to inspect the actual user interfaces your diners and staff will use every day.
          </p>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveItem(item)}
              className="text-left group rounded-[28px] bg-white border border-[#E7DFD3] p-4 sm:p-5 shadow-[0_10px_30px_-15px_rgba(31,26,23,0.08)] hover:-translate-y-1.5 hover:shadow-[0_25px_50px_-20px_rgba(184,64,42,0.25)] hover:border-primary/40 transition-all duration-300 cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-2 mb-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
                    {item.tag}
                  </span>
                  <ZoomIn className="w-4 h-4 text-[#6F655C] group-hover:text-primary transition-colors" />
                </div>
                <h3 className="font-display font-extrabold text-base sm:text-lg text-[#1F1A17]">
                  {item.title}
                </h3>
                <p className="text-xs text-[#554D47] line-clamp-2">
                  {item.description}
                </p>
              </div>

              {/* Preview Thumbnail Container */}
              <div className="relative w-full rounded-2xl overflow-hidden bg-[#FAF7F2] border border-[#E7DFD3] aspect-[4/3] flex items-center justify-center p-2">
                <div className="relative w-full h-full rounded-xl overflow-hidden">
                  <Image
                    src={item.src}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[90vh] rounded-[32px] bg-white p-4 sm:p-6 overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E7DFD3]">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">
                  {activeItem.tag}
                </span>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-[#1F1A17]">
                  {activeItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close dialog"
                className="w-9 h-9 rounded-full bg-[#FAF7F2] hover:bg-[#E7DFD3] text-[#1F1A17] flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Image Viewport */}
            <div className="relative flex-1 min-h-[300px] sm:min-h-[500px] overflow-auto rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center p-2">
              <div
                className={cn(
                  "relative",
                  activeItem.device === "mobile"
                    ? "w-[340px] aspect-[390/844]"
                    : "w-full max-w-3xl aspect-[1200/760]"
                )}
              >
                <Image
                  src={activeItem.src}
                  alt={activeItem.title}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            <p className="text-xs text-[#554D47] mt-3 text-center">
              {activeItem.description}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
