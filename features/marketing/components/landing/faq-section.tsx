"use client";

import { useState, useMemo } from "react";
import { Plus, Search, HelpCircle } from "lucide-react";
import { FAQ_CATEGORIES, HOME_FAQS, type FaqCategory } from "./data";
import { cn } from "@/lib/utils";

export function FaqSection() {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFaqs = useMemo(() => {
    return HOME_FAQS.filter((faq) => {
      const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
      const matchesQuery =
        !searchQuery.trim() ||
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 sm:py-28 bg-white"
    >
      <div className="mp-container space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <p className="mp-eyebrow">FAQ</p>
          <h2
            id="faq-heading"
            className="mp-display text-[clamp(2rem,4.8vw,3.8rem)] text-balance"
          >
            Straight answers for <em>café owners.</em>
          </h2>
          <p className="text-[15px] sm:text-[17px] text-ink-soft leading-[1.55]">
            Filter by topic or search directly for GST, UPI, KDS, Web Push, or DPDP Act 2023.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft" />
            <input
              type="text"
              placeholder="Search questions (e.g. iPhone push, 50/50 GST, KDS, UPI)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#0f1a0c29] text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none focus:border-brand-deep"
            />
          </div>

          <div className="w-full overflow-x-auto lp-hide-scroll pb-1">
            <div className="flex w-max min-w-full justify-start sm:justify-center sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition border cursor-pointer",
                  selectedCategory === "all"
                    ? "bg-ink text-white border-ink"
                    : "bg-white text-ink-soft border-rule hover:border-brand-deep hover:text-ink"
                )}
              >
                All ({HOME_FAQS.length})
              </button>
              {FAQ_CATEGORIES.map((cat) => {
                const count = HOME_FAQS.filter((f) => f.category === cat.id).length;
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={cn(
                      "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition border cursor-pointer flex items-center gap-1.5",
                      isActive
                        ? "bg-brand text-ink border-brand-text"
                        : "bg-white text-ink-soft border-rule hover:border-brand-deep hover:text-ink"
                    )}
                  >
                    <span>{cat.label}</span>
                    <span className="text-[10px] opacity-75 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto space-y-3">
          {filteredFaqs.map((faq, idx) => (
            <details
              key={faq.question}
              className="lp-faq group rounded-[20px] border border-rule bg-white transition-all"
              {...(idx === 0 && searchQuery === "" ? { open: true } : {})}
            >
              <summary className="flex items-center justify-between gap-4 p-5 sm:p-6 cursor-pointer list-none">
                <h3 className="text-sm sm:text-base font-bold text-ink leading-snug">
                  {faq.question}
                </h3>
                <span className="lp-faq-icon w-8 h-8 shrink-0 rounded-full bg-wash text-brand-deep flex items-center justify-center">
                  <Plus className="w-4 h-4 transition-transform group-open:rotate-45" />
                </span>
              </summary>
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-xs sm:text-sm text-ink-soft leading-relaxed border-t border-rule pt-3">
                {faq.answer}
              </div>
            </details>
          ))}

          {filteredFaqs.length === 0 && (
            <div className="text-center py-12 rounded-[20px] bg-wash/40 border border-rule p-8 space-y-2">
              <HelpCircle className="w-8 h-8 text-ink-soft mx-auto" />
              <p className="font-bold text-ink">
                No questions found matching “{searchQuery}”
              </p>
              <p className="text-xs text-ink-soft">
                Try another keyword or reach us directly below.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
