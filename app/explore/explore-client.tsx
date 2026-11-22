"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Coffee,
  Search,
  MapPin,
  Settings,
  Sparkles,
  QrCode,
  ArrowRight,
  Clock,
  ShieldCheck,
  Compass,
  UtensilsCrossed,
  Bell,
  Download,
} from "lucide-react";
import { PushOptInBanner } from "@/features/marketing/components/push-opt-in-banner";
import type { CafeDiscoveryItem } from "./page";

interface ExploreClientProps {
  initialCafes: CafeDiscoveryItem[];
}

export function ExploreClient({ initialCafes }: ExploreClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isStandalone, setIsStandalone] = useState(false);
  const [isOptInOpen, setIsOptInOpen] = useState(false);
  const [selectedCity] = useState("Bengaluru");
  const [selectedArea] = useState("Indiranagar");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const standaloneCheck =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    Promise.resolve().then(() => {
      setIsStandalone(Boolean(standaloneCheck));
    });
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    initialCafes.forEach((cafe) => {
      cafe.cuisine?.forEach((c) => set.add(c));
    });
    return Array.from(set);
  }, [initialCafes]);

  const filteredCafes = useMemo(() => {
    return initialCafes.filter((cafe) => {
      const matchSearch =
        cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (cafe.area && cafe.area.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (cafe.cuisine && cafe.cuisine.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())));

      const matchCategory =
        activeCategory === "all" ||
        (cafe.cuisine && cafe.cuisine.includes(activeCategory));

      return matchSearch && matchCategory;
    });
  }, [initialCafes, searchQuery, activeCategory]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col items-center">
      {/* Mobile/Desktop responsive container */}
      <div className="w-full max-w-[640px] min-h-screen flex flex-col bg-[#FAF7F2] border-x border-[#E7DFD3] shadow-xs pb-24">
        {/* Sticky App Header */}
        <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD3] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8402A] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-sm tracking-tight text-[#1F1A17]">
                  Cryemic Diner
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#B8402A]/10 text-[#B8402A]">
                  PWA
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6F655C]">
                <MapPin className="w-3 h-3 text-[#B8402A]" />
                <span>
                  {selectedCity} · {selectedArea}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/settings"
              className="w-9 h-9 rounded-xl border border-[#E7DFD3] bg-white flex items-center justify-center text-[#6F655C] hover:text-[#1F1A17] hover:border-[#1F1A17]/30 transition shadow-2xs"
              aria-label="Diner App Settings"
            >
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </header>

        {/* Hero Section with Quick Value Prop */}
        <div className="p-4 pt-5 space-y-4">
          <div className="bg-gradient-to-br from-[#1F1A17] to-[#362C25] text-white rounded-2xl p-5 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-[#B8402A]/20 rounded-bl-full pointer-events-none" />
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#E0A526] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>0% Platform Markup · Direct Table QR</span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-black leading-tight text-white">
              Savor Artisan Food &amp; Coffee
            </h1>
            <p className="text-xs text-[#E7DFD3] mt-1 max-w-sm">
              Scan any cafe table QR or explore nearby partners. Order with zero fees and receive real-time kitchen alerts.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/cafe-mocha/t1"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#9E3420] transition shadow-xs cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Try Demo Table (Cafe Mocha)</span>
              </Link>
              {!isStandalone && (
                <button
                  type="button"
                  onClick={() => setIsOptInOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#E0A526]" />
                  <span>Install App</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Install Banner (Only if running in browser) */}
          {!isStandalone && (
            <div className="bg-white border border-[#E7DFD3] rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A] shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#1F1A17] leading-tight">
                    Get Instant Kitchen Chimes
                  </p>
                  <p className="text-[11px] text-[#6F655C]">
                    Install Cryemic &amp; enable lock-screen alerts for secret treats.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOptInOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#B8402A] text-white text-xs font-bold shrink-0 hover:bg-[#9E3420] transition cursor-pointer shadow-xs"
              >
                Enable
              </button>
            </div>
          )}

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#6F655C] absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search artisan cafes, cold brews, sourdough..."
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-[#E7DFD3] text-xs text-[#1F1A17] placeholder:text-[#6F655C] focus:outline-none focus:ring-1 focus:ring-[#B8402A] shadow-2xs"
            />
          </div>

          {/* Category Chips Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition cursor-pointer ${
                activeCategory === "all"
                  ? "bg-[#B8402A] text-white font-bold"
                  : "bg-white text-[#1F1A17] border border-[#E7DFD3] hover:border-[#B8402A]/50"
              }`}
            >
              All Cafes ({initialCafes.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[#B8402A] text-white font-bold"
                    : "bg-white text-[#1F1A17] border border-[#E7DFD3] hover:border-[#B8402A]/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Discovery Cafe List */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm font-bold text-[#1F1A17] flex items-center gap-1.5">
                <span>Featured Partner Cafes</span>
                <span className="text-xs font-normal text-[#6F655C]">
                  ({filteredCafes.length})
                </span>
              </h2>
            </div>

            {filteredCafes.length === 0 ? (
              <div className="py-12 text-center bg-white rounded-2xl border border-[#E7DFD3] p-6 space-y-2">
                <Coffee className="w-8 h-8 text-[#6F655C] mx-auto opacity-50" />
                <p className="text-sm font-bold text-[#1F1A17]">No cafes match your search</p>
                <p className="text-xs text-[#6F655C]">
                  Try searching for coffee, bakery, or clear your category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveCategory("all");
                  }}
                  className="mt-2 px-3 py-1.5 rounded-lg border border-[#E7DFD3] text-xs font-semibold text-[#1F1A17] hover:bg-[#FAF7F2]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredCafes.map((cafe) => (
                <div
                  key={cafe.id}
                  className="bg-white rounded-2xl border border-[#E7DFD3] p-4 hover:border-[#B8402A]/40 transition shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A] shrink-0 font-display font-black text-lg">
                        ☕
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display font-bold text-base text-[#1F1A17] leading-tight">
                            {cafe.name}
                          </h3>
                          {cafe.open_now && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Open Now
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6F655C] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#B8402A]" />
                          <span>
                            {cafe.area ? `${cafe.area}, ${cafe.city}` : cafe.city || "Bengaluru"}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  {cafe.cuisine && cafe.cuisine.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {cafe.cuisine.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-medium bg-[#FAF7F2] text-[#6F655C] px-2 py-0.5 rounded-md border border-[#E7DFD3]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#E7DFD3] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-[#6F655C] text-[11px]">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Prep ~{cafe.takeaway_prep_min}m</span>
                      </span>
                      <span>·</span>
                      <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                        <ShieldCheck className="w-3 h-3" />
                        <span>0% Markup</span>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/${cafe.slug}/t1`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#B8402A] text-white font-bold text-xs hover:bg-[#9E3420] transition shadow-xs"
                      >
                        <span>Order at Table</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Sticky Diner Bottom Navigation */}
        <nav
          aria-label="Diner Navigation"
          className="fixed bottom-0 max-w-[640px] w-full bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E7DFD3] px-6 py-2 flex items-center justify-around z-30 shadow-sm"
        >
          <Link
            href="/explore"
            className="flex flex-col items-center gap-1 text-[#B8402A] font-bold text-[11px]"
          >
            <Compass className="w-5 h-5 stroke-[2.2]" />
            <span>Explore</span>
          </Link>

          <Link
            href="/cafe-mocha/t1"
            className="flex flex-col items-center gap-1 text-[#6F655C] hover:text-[#1F1A17] font-semibold text-[11px] transition"
          >
            <UtensilsCrossed className="w-5 h-5" />
            <span>Demo Table</span>
          </Link>

          <Link
            href="/settings"
            className="flex flex-col items-center gap-1 text-[#6F655C] hover:text-[#1F1A17] font-semibold text-[11px] transition"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </Link>
        </nav>

        {/* Modal Opt-In Banner Triggered Manually */}
        <PushOptInBanner
          slug="cafe-mocha"
          restaurantName="Cryemic Diner"
          trigger="manual"
          isOpen={isOptInOpen}
          onClose={() => setIsOptInOpen(false)}
        />
      </div>
    </div>
  );
}
