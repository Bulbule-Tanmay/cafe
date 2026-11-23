"use client";

import React, { useState } from "react";
import { FEATURED_CITIES, type FeaturedCity } from "@/lib/geo";
import {
  Navigation,
  Search,
  X,
  Shield,
  Loader2,
  Check,
} from "lucide-react";

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCity: string;
  onSelectCity: (cityName: string, coords?: { lat: number; lng: number }) => void;
  onGpsRequested: () => Promise<void>;
  gpsLoading: boolean;
  gpsError: string | null;
}

export function LocationModal({
  isOpen,
  onClose,
  currentCity,
  onSelectCity,
  onGpsRequested,
  gpsLoading,
  gpsError,
}: LocationModalProps) {
  const [searchTerm, setSearchTerm] = useState("");

  if (!isOpen) return null;

  const filteredCities = FEATURED_CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSelectCity(searchTerm.trim());
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-dialog-title"
    >
      <div className="relative w-full max-w-lg bg-surface rounded-[16px] border border-line shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-line flex items-center justify-between">
          <div>
            <h2 id="location-dialog-title" className="text-base sm:text-lg font-bold text-ink">
              Choose Your Location
            </h2>
            <p className="text-xs text-muted">
              Discover takeaway cafes near your home, office, or college
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-full hover:bg-bg text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto">
          {/* GPS Pre-permission Explainer Card */}
          <div className="p-4 rounded-[12px] bg-primary/5 border border-primary/20 space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-full bg-primary/10 text-primary shrink-0 mt-0.5">
                <Navigation className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-semibold text-ink">
                  Use Your Current Location
                </h3>
                <p className="text-xs text-muted leading-relaxed">
                  Calculates walking and driving distance (e.g. 500 m) and accurate pickup prep estimates from nearby cafes.
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-muted/90 pt-0.5">
                  <Shield className="w-3 h-3 text-emerald-600" />
                  <span>Privacy guarantee: Your GPS coordinates are never stored server-side.</span>
                </div>
              </div>
            </div>

            <button
              onClick={onGpsRequested}
              disabled={gpsLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[8px] bg-primary text-white font-semibold text-xs sm:text-sm hover:bg-primary-hover active:scale-[0.99] transition-all cursor-pointer shadow-xs"
            >
              {gpsLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Accessing device location...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  <span>Allow GPS Location</span>
                </>
              )}
            </button>

            {gpsError && (
              <p className="text-xs text-danger font-medium text-center">
                {gpsError}
              </p>
            )}
          </div>

          {/* Search Input */}
          <form onSubmit={handleManualSubmit} className="space-y-1">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search city, area or pincode (e.g. Kothrud, Pune)"
                className="w-full pl-9 pr-4 py-2.5 rounded-[10px] bg-bg border border-line text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-primary transition-colors"
              />
              {searchTerm && (
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-[6px] bg-primary text-white text-xs font-semibold hover:bg-primary-hover cursor-pointer"
                >
                  Set
                </button>
              )}
            </div>
          </form>

          {/* Featured Cities Grid */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-ink uppercase tracking-wider block">
              Popular Cities
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredCities.map((city: FeaturedCity) => {
                const isSelected =
                  currentCity.toLowerCase() === city.name.toLowerCase() ||
                  currentCity.toLowerCase() === city.slug;
                return (
                  <button
                    key={city.slug}
                    onClick={() => {
                      onSelectCity(city.name, { lat: city.lat, lng: city.lng });
                      onClose();
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-[10px] text-xs font-medium border text-left cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-primary/10 border-primary text-primary font-semibold"
                        : "bg-surface hover:bg-bg border-line text-ink"
                    }`}
                  >
                    <span className="truncate">{city.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
