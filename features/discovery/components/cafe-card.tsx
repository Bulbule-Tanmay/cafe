import React from "react";
import Link from "next/link";
import { type NearbyCafe } from "../types";
import { formatDistanceKm } from "@/lib/geo";
import { MapPin, Clock, Tag, ShoppingBag, ArrowRight } from "lucide-react";

interface CafeCardProps {
  cafe: NearbyCafe;
}

export function CafeCard({ cafe }: CafeCardProps) {
  const distanceLabel = formatDistanceKm(cafe.distance_km);

  return (
    <div className="group flex flex-col bg-surface rounded-[14px] border border-line/80 overflow-hidden shadow-xs hover:shadow-md hover:border-primary/40 transition-all duration-200">
      {/* Cover Media Container */}
      <div className="relative aspect-[16/9] w-full bg-gradient-to-tr from-stone-800 to-stone-600 overflow-hidden">
        {cafe.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cafe.cover_url}
            alt={cafe.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-900/60 via-stone-800 to-stone-900 text-amber-200/40">
            <ShoppingBag className="w-12 h-12 stroke-[1.2]" />
          </div>
        )}

        {/* Top Floating Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none gap-2">
          {/* Distance Badge */}
          {distanceLabel ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/75 text-white backdrop-blur-md shadow-xs">
              <MapPin className="w-3 h-3 text-amber-400" />
              <span>{distanceLabel}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black/60 text-white/90 backdrop-blur-md">
              {cafe.city || "India"}
            </span>
          )}

          {/* Open / Closed Status */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md shadow-xs ${
              cafe.is_open
                ? "bg-emerald-600/90 text-white"
                : "bg-zinc-800/90 text-zinc-300"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                cafe.is_open ? "bg-emerald-200 animate-pulse" : "bg-zinc-400"
              }`}
            />
            <span>{cafe.is_open ? "Open Now" : "Closed"}</span>
          </span>
        </div>

        {/* Active Offer Banner */}
        {cafe.active_offer_tag && (
          <div className="absolute bottom-2.5 left-2.5 pointer-events-none">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider bg-primary text-white shadow-md">
              <Tag className="w-3 h-3" />
              <span>{cafe.active_offer_tag}</span>
            </span>
          </div>
        )}
      </div>

      {/* Cafe Information */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-base text-ink leading-tight group-hover:text-primary transition-colors">
              {cafe.name}
            </h3>
            {cafe.logo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cafe.logo_url}
                alt={`${cafe.name} logo`}
                className="w-8 h-8 rounded-full object-cover border border-line shrink-0"
              />
            )}
          </div>

          {/* Cuisine Tags */}
          {cafe.cuisine && cafe.cuisine.length > 0 && (
            <p className="text-xs text-muted line-clamp-1">
              {cafe.cuisine.join(" • ")}
            </p>
          )}

          {/* Address / Location snippet */}
          {cafe.address && (
            <p className="text-[11px] text-muted/80 line-clamp-1">
              {cafe.address}
            </p>
          )}
        </div>

        {/* Footer: Prep Time & CTA */}
        <div className="pt-2 border-t border-line/50 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-ink font-medium">
            <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>~{cafe.takeaway_prep_min} min pickup</span>
          </div>

          <Link
            href={`/${cafe.slug}?type=takeaway`}
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-[8px] bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer"
          >
            <span>Order Takeaway</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
