"use client";

import React from "react";
import { FoodMark } from "@/components/ui/food-mark";
import { Search, Clock, ArrowUpDown, X } from "lucide-react";
import { type DiscoverySortOption } from "../types";

export const CUISINE_TAGS = [
  "All",
  "Cafe",
  "Coffee",
  "Bakery",
  "Fast Food",
  "Italian",
  "Desserts",
  "Beverages",
  "Pizza",
  "Burgers",
  "South Indian",
  "Tea",
];

interface FilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  openOnly: boolean;
  onOpenOnlyChange: (val: boolean) => void;
  vegOnly: boolean;
  onVegOnlyChange: (val: boolean) => void;
  selectedCuisine: string;
  onCuisineChange: (val: string) => void;
  radiusKm: number;
  onRadiusChange: (val: number) => void;
  sort: DiscoverySortOption;
  onSortChange: (val: DiscoverySortOption) => void;
}

export function FilterBar({
  search,
  onSearchChange,
  openOnly,
  onOpenOnlyChange,
  vegOnly,
  onVegOnlyChange,
  selectedCuisine,
  onCuisineChange,
  radiusKm,
  onRadiusChange,
  sort,
  onSortChange,
}: FilterBarProps) {
  return (
    <div className="space-y-3">
      {/* Top Search & Sort Row */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search cafe by name, coffee, croissant, pizza..."
            className="w-full pl-9.5 pr-8 py-2 rounded-[10px] bg-surface border border-line text-xs sm:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-primary shadow-2xs transition-colors"
          />
          {search && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort & Distance Radius */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <div className="relative shrink-0">
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value as DiscoverySortOption)}
              className="appearance-none pl-8 pr-7 py-2 rounded-[10px] bg-surface border border-line text-xs font-semibold text-ink focus:outline-none focus:border-primary cursor-pointer shadow-2xs"
            >
              <option value="nearest">Nearest First</option>
              <option value="prep_time">Fastest Prep Time</option>
              <option value="name">Alphabetical</option>
            </select>
            <ArrowUpDown className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          </div>

          <div className="relative shrink-0">
            <select
              value={radiusKm}
              onChange={(e) => onRadiusChange(Number(e.target.value))}
              className="appearance-none px-3 py-2 rounded-[10px] bg-surface border border-line text-xs font-semibold text-ink focus:outline-none focus:border-primary cursor-pointer shadow-2xs"
            >
              <option value={2}>Within 2 km</option>
              <option value={5}>Within 5 km</option>
              <option value={15}>Within 15 km</option>
              <option value={50}>Any Distance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Toggles & Horizontal Cuisine Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {/* Open Now Toggle */}
        <button
          onClick={() => onOpenOnlyChange(!openOnly)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-colors border ${
            openOnly
              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
              : "bg-surface hover:bg-bg text-ink border-line"
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-emerald-600" />
          <span>Open Now</span>
        </button>

        {/* Pure Veg Toggle */}
        <button
          onClick={() => onVegOnlyChange(!vegOnly)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer transition-colors border ${
            vegOnly
              ? "bg-emerald-50 text-emerald-800 border-emerald-300"
              : "bg-surface hover:bg-bg text-ink border-line"
          }`}
        >
          <FoodMark isVeg={true} size="sm" />
          <span>Pure Veg</span>
        </button>

        <div className="h-4 w-px bg-line/80 shrink-0 mx-0.5" />

        {/* Cuisine Chips */}
        {CUISINE_TAGS.map((tag) => {
          const isSelected =
            tag === "All" ? selectedCuisine === "" : selectedCuisine === tag;
          return (
            <button
              key={tag}
              onClick={() => onCuisineChange(tag === "All" ? "" : tag)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium shrink-0 cursor-pointer transition-colors border ${
                isSelected
                  ? "bg-primary text-white border-primary font-semibold"
                  : "bg-surface hover:bg-bg text-ink border-line"
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>
    </div>
  );
}
