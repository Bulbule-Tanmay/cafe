"use client";

import React, { useState, useEffect, useTransition, useMemo } from "react";
import { type NearbyCafe, type DiscoverySortOption } from "../types";
import { CafeCard } from "./cafe-card";
import { FilterBar } from "./filter-bar";
import { LocationModal } from "./location-modal";
import { WaitlistCard } from "./waitlist-card";
import { searchNearbyCafesAction } from "../actions";
import { MapPin, Sparkles, ShoppingBag, Coffee, ArrowRight } from "lucide-react";
import Link from "next/link";

interface ExploreFeedProps {
  initialCafes: NearbyCafe[];
  initialCity: string;
  initialCoordinates?: { lat: number; lng: number } | null;
  serverVercelCity?: string | null;
}

export function ExploreFeed({
  initialCafes,
  initialCity,
  initialCoordinates,
  serverVercelCity,
}: ExploreFeedProps) {
  const [cafes, setCafes] = useState<NearbyCafe[]>(initialCafes);
  const [currentCity, setCurrentCity] = useState<string>(
    serverVercelCity || initialCity || "Pune"
  );
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(initialCoordinates || null);

  // Filter state
  const [search, setSearch] = useState("");
  const [openOnly, setOpenOnly] = useState(false);
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState("");
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [sort, setSort] = useState<DiscoverySortOption>("nearest");

  // Modal & GPS state
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Try retrieving cached GPS preference on client mount without overriding manual choice
  useEffect(() => {
    try {
      const savedCity = localStorage.getItem("cryemic_explore_city");
      if (savedCity && !serverVercelCity) {
        Promise.resolve().then(() => {
          setCurrentCity(savedCity);
        });
      }
    } catch {
      // ignore localStorage block
    }
  }, [serverVercelCity]);

  // Request GPS handler
  const handleGpsRequested = async () => {
    if (!navigator.geolocation) {
      setGpsError("Geolocation is not supported by your browser. Please select a city.");
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        setGpsLoading(false);
        setLocationModalOpen(false);

        // Fetch cafes near GPS coords
        startTransition(async () => {
          const res = await searchNearbyCafesAction({
            lat: coords.lat,
            lng: coords.lng,
            radiusKm,
            search,
            vegOnly,
            cuisine: selectedCuisine || undefined,
            sort,
          });
          if (res.success && res.data) {
            setCafes(res.data.cafes);
            if (res.data.selectedCity) {
              setCurrentCity(res.data.selectedCity);
            }
          }
        });
      },
      (err) => {
        setGpsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError("Location permission denied. You can pick your city below.");
        } else {
          setGpsError("Could not retrieve precise location. Please select your city manually.");
        }
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Change city manually
  const handleSelectCity = (
    cityName: string,
    coords?: { lat: number; lng: number }
  ) => {
    setCurrentCity(cityName);
    if (coords) {
      setUserLocation(coords);
    } else {
      setUserLocation(null);
    }
    try {
      localStorage.setItem("cryemic_explore_city", cityName);
    } catch {
      // ignore
    }

    startTransition(async () => {
      const res = await searchNearbyCafesAction({
        city: cityName,
        lat: coords?.lat,
        lng: coords?.lng,
        radiusKm,
        search,
        vegOnly,
        cuisine: selectedCuisine || undefined,
        sort,
      });
      if (res.success && res.data) {
        setCafes(res.data.cafes);
      }
    });
  };

  // Trigger search / filters reload
  const reloadWithFilters = () => {
    startTransition(async () => {
      const res = await searchNearbyCafesAction({
        city: userLocation ? undefined : currentCity,
        lat: userLocation?.lat,
        lng: userLocation?.lng,
        radiusKm,
        search: search.trim() || undefined,
        vegOnly,
        cuisine: selectedCuisine || undefined,
        sort,
      });
      if (res.success && res.data) {
        setCafes(res.data.cafes);
      }
    });
  };

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      reloadWithFilters();
    }, 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, vegOnly, selectedCuisine, radiusKm, sort]);

  // Client-side open filter
  const displayedCafes = useMemo(() => {
    if (!openOnly) return cafes;
    return cafes.filter((c) => c.is_open);
  }, [cafes, openOnly]);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link
              href="/explore"
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-[10px] bg-primary text-white flex items-center justify-center font-display font-bold shadow-xs">
                <Coffee className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-black text-lg text-ink tracking-tight group-hover:text-primary transition-colors leading-none">
                  Cryemic<span className="text-primary text-sm font-sans font-bold ml-1">Explore</span>
                </span>
                <span className="text-[10px] text-muted font-medium">
                  Takeaway & Pickup
                </span>
              </div>
            </Link>
          </div>

          {/* Location Picker Pill & Diner Links */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/my-orders"
              className="text-xs font-bold text-ink hover:text-primary transition flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-line bg-surface hover:bg-bg"
              title="View my takeaway orders and receipts"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-muted" />
              <span className="hidden sm:inline">My Orders</span>
            </Link>

            <Link
              href="/my-rewards"
              className="text-xs font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 rounded-lg transition flex items-center gap-1 border border-amber-200"
              title="View round-up reward balance"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-700" />
              <span className="hidden sm:inline">Rewards</span>
            </Link>

            <button
              onClick={() => {
                setGpsError(null);
                setLocationModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 hover:bg-primary/15 text-primary text-xs sm:text-sm font-semibold border border-primary/20 transition-all cursor-pointer shadow-2xs"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[100px] sm:max-w-[180px]">
                {currentCity}
              </span>
              <span className="text-[11px] text-primary/70 font-normal">
                • Change
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Explore Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Hero Banner / Takeaway Explainer */}
        <div className="relative rounded-[16px] bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 text-white p-5 sm:p-7 overflow-hidden shadow-sm">
          <div className="relative z-10 max-w-2xl space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
              <Sparkles className="w-3 h-3" />
              <span>0% Commission • Support Local Cafes</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight font-display">
              Order Ahead & Pickup in {currentCity}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/80 leading-relaxed max-w-xl">
              Skip the line! Order fresh brews, sourdough toasts, and artisanal desserts directly from your neighborhood cafes.
            </p>
          </div>

          <div className="absolute right-4 bottom-2 sm:bottom-4 opacity-15 pointer-events-none">
            <ShoppingBag className="w-28 h-28 sm:w-36 sm:h-36 text-amber-300" />
          </div>
        </div>

        {/* Filter Bar */}
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          openOnly={openOnly}
          onOpenOnlyChange={setOpenOnly}
          vegOnly={vegOnly}
          onVegOnlyChange={setVegOnly}
          selectedCuisine={selectedCuisine}
          onCuisineChange={setSelectedCuisine}
          radiusKm={radiusKm}
          onRadiusChange={setRadiusKm}
          sort={sort}
          onSortChange={setSort}
        />

        {/* Results Header */}
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs sm:text-sm text-ink font-semibold">
            {isPending ? (
              <span className="text-muted">Searching nearby cafes...</span>
            ) : (
              <span>
                {displayedCafes.length}{" "}
                {displayedCafes.length === 1 ? "cafe" : "cafes"} available for takeaway
              </span>
            )}
          </p>
        </div>

        {/* Cafes Grid / Skeletons */}
        {isPending ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-surface rounded-[14px] border border-line p-3 space-y-3 animate-pulse"
              >
                <div className="aspect-[16/9] w-full bg-line/60 rounded-[10px]" />
                <div className="space-y-2">
                  <div className="h-4 bg-line/60 rounded-md w-3/4" />
                  <div className="h-3 bg-line/40 rounded-md w-1/2" />
                </div>
                <div className="h-8 bg-line/30 rounded-md w-full pt-2" />
              </div>
            ))}
          </div>
        ) : displayedCafes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {displayedCafes.map((cafe) => (
              <CafeCard key={cafe.id} cafe={cafe} />
            ))}
          </div>
        ) : (
          <WaitlistCard
            city={currentCity}
            onCityPickerOpen={() => setLocationModalOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-surface py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>© {new Date().getFullYear()} Cryemic. Handcrafted for independent Indian cafes.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-ink transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-ink transition-colors">
              Terms
            </Link>
            <Link
              href="/signup"
              className="text-primary font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>List Your Cafe (Free Trial)</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </footer>

      {/* Location Modal */}
      <LocationModal
        isOpen={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        currentCity={currentCity}
        onSelectCity={handleSelectCity}
        onGpsRequested={handleGpsRequested}
        gpsLoading={gpsLoading}
        gpsError={gpsError}
      />
    </div>
  );
}
