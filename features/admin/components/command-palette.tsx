"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, Store, FileText, User, ArrowRight, Loader2, X } from "lucide-react";
import type { GlobalSearchResult } from "../types";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  searchAction: (query: string) => Promise<GlobalSearchResult>;
}

export function CommandPalette({ isOpen, onClose, searchAction }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<GlobalSearchResult>({ cafes: [], invoices: [], users: [] });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      Promise.resolve().then(() => {
        setQuery("");
        setResults({ cafes: [], invoices: [], users: [] });
        setSelectedIndex(0);
      });
    }
  }, [isOpen]);

  // Debounced live search
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      Promise.resolve().then(() => {
        setResults({ cafes: [], invoices: [], users: [] });
        setLoading(false);
      });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await searchAction(query);
        setResults(res);
        setSelectedIndex(0);
      } catch (err) {
        console.error("Global search error:", err);
      } finally {
        setLoading(false);
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [query, searchAction]);

  // Flattened results for keyboard navigation
  const flatItems = useMemo(
    () => [
      ...results.cafes.map((c) => ({
        type: "cafe" as const,
        id: c.id,
        title: c.name,
        subtitle: `${c.city || "No city"} · /${c.slug}`,
        badge: c.plan_status,
        href: `/admin/restaurants/${c.id}`,
      })),
      ...results.invoices.map((inv) => ({
        type: "invoice" as const,
        id: inv.id,
        title: inv.invoice_number,
        subtitle: `${inv.restaurant_name} · ₹${inv.amount_inr}`,
        badge: "invoice",
        href: `/admin/subscriptions`,
      })),
      ...results.users.map((u) => ({
        type: "user" as const,
        id: u.id,
        title: u.email,
        subtitle: `${u.role} · ${u.restaurant_name || "Platform"}`,
        badge: u.role,
        href: `/admin/restaurants`,
      })),
    ],
    [results]
  );

  // Keyboard navigation: Escape, ArrowDown, ArrowUp, Enter
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (flatItems.length ? (prev + 1) % flatItems.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          flatItems.length ? (prev - 1 + flatItems.length) % flatItems.length : 0
        );
      } else if (e.key === "Enter" && flatItems[selectedIndex]) {
        e.preventDefault();
        const selected = flatItems[selectedIndex];
        onClose();
        router.push(selected.href);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatItems, selectedIndex, onClose, router]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="w-full max-w-xl bg-surface border border-line rounded-[14px] shadow-2xl overflow-hidden flex flex-col">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-surface">
          <Search className="w-5 h-5 text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cafes, owners, invoices... (Press Esc to close)"
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          {loading && <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />}
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-muted hover:text-ink rounded-[4px] hover:bg-bg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-line/40">
          {query.trim().length < 2 && (
            <div className="p-6 text-center text-xs text-muted">
              Type at least 2 characters to search across all cafes, invoices, and users.
            </div>
          )}

          {query.trim().length >= 2 && flatItems.length === 0 && !loading && (
            <div className="p-6 text-center text-xs text-muted">
              No matching records found for &ldquo;{query}&rdquo;.
            </div>
          )}

          {flatItems.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={`${item.type}-${item.id}`}
                type="button"
                onClick={() => {
                  onClose();
                  router.push(item.href);
                }}
                onMouseEnter={() => setSelectedIndex(idx)}
                className={`w-full text-left px-3 py-2.5 rounded-[8px] flex items-center justify-between gap-3 text-xs transition-colors ${
                  isSelected ? "bg-primary text-white" : "hover:bg-bg text-ink"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-bg text-muted border border-line"
                    }`}
                  >
                    {item.type === "cafe" && <Store className="w-3.5 h-3.5" />}
                    {item.type === "invoice" && <FileText className="w-3.5 h-3.5" />}
                    {item.type === "user" && <User className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <p className={`font-semibold truncate ${isSelected ? "text-white" : "text-ink"}`}>
                      {item.title}
                    </p>
                    <p
                      className={`text-[11px] truncate ${
                        isSelected ? "text-white/80" : "text-muted"
                      }`}
                    >
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span
                    className={`px-1.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-surface text-muted border border-line"
                    }`}
                  >
                    {item.badge}
                  </span>
                  <ArrowRight
                    className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-muted"}`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2 border-t border-line bg-[#FAF7F2] text-[11px] text-muted flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1 py-0.5 bg-surface border border-line rounded text-[10px]">↑↓</kbd> navigate
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-surface border border-line rounded text-[10px]">↵</kbd> select
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-surface border border-line rounded text-[10px]">esc</kbd> close
            </span>
          </div>
          <span className="font-medium text-primary">Cryemic Admin</span>
        </div>
      </div>
    </div>
  );
}
