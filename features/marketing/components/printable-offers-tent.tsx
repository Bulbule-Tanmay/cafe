"use client";

import { Printer, ArrowLeft, Sparkles, Tag, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PrintableOffersTentProps {
  restaurantName: string;
  restaurantSlug: string;
  offersUrl: string;
  qrDataUrl: string;
}

export function PrintableOffersTent({
  restaurantName,
  restaurantSlug,
  offersUrl,
  qrDataUrl,
}: PrintableOffersTentProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-neutral-100 p-4 sm:p-8 print:p-0 print:bg-white text-neutral-900">
      {/* Top Action Bar (Hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <Link href={`/${restaurantSlug}/dashboard/marketing`}>
          <Button variant="outline" size="sm" className="flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketing</span>
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <p className="text-xs text-neutral-600 hidden sm:block">
            Print on A4 cardstock paper or adhesive sticker vinyl.
          </p>
          <Button onClick={handlePrint} className="flex items-center gap-1.5">
            <Printer className="w-4 h-4" />
            <span>Print Sheet</span>
          </Button>
        </div>
      </div>

      {/* A4 Sheet Container */}
      <div className="max-w-4xl mx-auto bg-white border border-neutral-300 print:border-none shadow-xl print:shadow-none p-8 print:p-6 rounded-2xl print:rounded-none space-y-8">
        {/* Instructions banner on page (hidden when printing) */}
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl print:hidden flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary shrink-0" />
            <span>
              <strong>Table Tent &amp; Counter Sticker Sheet:</strong> Place these QR codes on counter stands, table tent cards, or napkin holders to turn everyday café visitors into permanent push subscribers.
            </span>
          </div>
        </div>

        {/* Grid of Two Tents / Stickers on one A4 sheet */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:grid-cols-2">
          {/* Card 1: Foldable Table Tent Style */}
          <div className="border-2 border-dashed border-neutral-300 rounded-3xl p-6 text-center flex flex-col items-center justify-between space-y-4 bg-[#FAF7F2]">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-primary px-2 py-0.5 rounded-full bg-primary/10">
                Exclusive Regulars Club
              </span>
              <h2 className="font-display text-2xl font-black text-neutral-900 tracking-tight pt-1">
                {restaurantName}
              </h2>
              <p className="text-xs font-semibold text-neutral-600">
                Scan to unlock secret offers &amp; weekend deals
              </p>
            </div>

            {/* QR Code Container */}
            <div className="p-3 bg-white border-2 border-neutral-900 rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`Scan for ${restaurantName} offers`}
                className="w-44 h-44 object-contain"
              />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800">
                <Tag className="w-3.5 h-3.5 text-primary" />
                <span>Camera scan &bull; 1-tap browser offers</span>
              </div>
              <p className="text-[10px] text-neutral-500 max-w-[220px] mx-auto leading-tight">
                No app download &bull; No WhatsApp spam &bull; Promos only
              </p>
              <p className="text-[9px] font-mono text-neutral-400 truncate max-w-[240px]">
                {offersUrl}
              </p>
            </div>
          </div>

          {/* Card 2: Counter Stand / Sticker Style */}
          <div className="border-2 border-dashed border-neutral-300 rounded-3xl p-6 text-center flex flex-col items-center justify-between space-y-4 bg-white">
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-700">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Today&apos;s Secret Deals</span>
              </div>
              <h2 className="font-display text-2xl font-black text-neutral-900 tracking-tight">
                {restaurantName}
              </h2>
              <p className="text-xs text-neutral-600 font-medium">
                Tap allow on your phone to claim discounts
              </p>
            </div>

            {/* QR Code Container */}
            <div className="p-3 bg-[#FAF7F2] border-2 border-neutral-900 rounded-2xl shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`Scan for ${restaurantName} offers`}
                className="w-44 h-44 object-contain"
              />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-800">
                <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                <span>Direct notification channel to our kitchen</span>
              </div>
              <p className="text-[10px] text-neutral-500 max-w-[220px] mx-auto leading-tight">
                Get 1+1 alerts, chef specials, and festival offers first
              </p>
              <p className="text-[9px] font-mono text-neutral-400 truncate max-w-[240px]">
                {offersUrl}
              </p>
            </div>
          </div>
        </div>

        {/* Footer cut / fold guide */}
        <div className="pt-4 border-t border-dashed border-neutral-300 text-center text-[10px] text-neutral-400">
          <span>&uarr; Cut along dashed line to separate counter stand from table tent card &uarr;</span>
        </div>
      </div>
    </div>
  );
}
