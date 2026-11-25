"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Mail, Phone, HelpCircle } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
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
    <section id="faq" aria-labelledby="faq-heading" className="py-20 sm:py-28 bg-[#FAF7F2] border-t border-[#E7DFD3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="faq-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            Frequently asked questions
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            Transparent, factual answers for Indian café and restaurant operators. Filter by topic or search directly.
          </p>
        </div>

        {/* Search Bar & Category Tabs */}
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-[#6F655C]" />
            <input
              type="text"
              placeholder="Search questions (e.g. iPhone push, 50/50 GST, KDS chimes, UPI, DPDP)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#E7DFD3] text-sm text-[#1F1A17] placeholder:text-[#6F655C]/70 shadow-sm focus:outline-none focus:border-primary"
            />
          </div>

          {/* Category Tabs */}
          <div className="w-full overflow-x-auto lp-hide-scroll -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            <div className="flex w-max min-w-full justify-start sm:justify-center sm:flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={cn(
                  "shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold transition border cursor-pointer",
                  selectedCategory === "all"
                    ? "bg-primary text-white border-primary shadow-sm"
                    : "bg-white text-[#554D47] border-[#E7DFD3] hover:border-primary/40"
                )}
              >
                All Topics ({HOME_FAQS.length})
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
                        ? "bg-primary text-white border-primary shadow-sm"
                        : "bg-white text-[#554D47] border-[#E7DFD3] hover:border-primary/40"
                    )}
                  >
                    <span>{cat.label}</span>
                    <span className={cn("text-[10px] px-1.5 py-0.2 rounded-full", isActive ? "bg-white/20 text-white" : "bg-[#FAF7F2] text-[#6F655C]")}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="max-w-4xl mx-auto space-y-3">
          {filteredFaqs.map((faq, idx) => (
            <details
              key={faq.question}
              className="lp-faq group rounded-2xl border border-[#E7DFD3] bg-white transition-all shadow-sm"
              {...(idx === 0 && searchQuery === "" ? { open: true } : {})}
            >
              <summary className="flex items-center justify-between gap-4 p-5 sm:p-6 cursor-pointer list-none">
                <h3 className="text-sm sm:text-base font-bold text-[#1F1A17] leading-snug">
                  {faq.question}
                </h3>
                <span className="lp-faq-icon w-8 h-8 shrink-0 rounded-full bg-[#FAF7F2] text-primary flex items-center justify-center">
                  <Plus className="w-4 h-4 transition-transform group-open:rotate-45" />
                </span>
              </summary>
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 text-xs sm:text-sm text-[#554D47] leading-relaxed border-t border-[#E7DFD3]/50 pt-3">
                {faq.answer}
              </div>
            </details>
          ))}

          {filteredFaqs.length === 0 && (
            <div className="text-center py-12 rounded-2xl bg-white border border-[#E7DFD3] p-8 space-y-2">
              <HelpCircle className="w-8 h-8 text-[#6F655C] mx-auto" />
              <p className="font-bold text-[#1F1A17]">No questions found matching &ldquo;{searchQuery}&rdquo;</p>
              <p className="text-xs text-[#6F655C]">Try a different keyword or contact the founder directly.</p>
            </div>
          )}
        </div>

        {/* Direct Contact Card */}
        <div className="max-w-md mx-auto rounded-2xl bg-white border border-[#E7DFD3] p-5 text-center space-y-3 shadow-sm">
          <p className="font-display font-extrabold text-base text-[#1F1A17]">
            Have a question specific to your café?
          </p>
          <p className="text-xs text-[#554D47]">
            Talk directly to {APP_CONFIG.founder.name}. We help cafés set up live table QR menus and GST invoicing daily.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs font-bold">
            <a
              href={`mailto:${APP_CONFIG.supportEmail}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF7F2] border border-[#E7DFD3] text-[#1F1A17] hover:border-primary/50"
            >
              <Mail className="w-3.5 h-3.5 text-primary" /> {APP_CONFIG.supportEmail}
            </a>
            <a
              href={`tel:${APP_CONFIG.supportPhoneHref}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF7F2] border border-[#E7DFD3] text-[#1F1A17] hover:border-primary/50"
            >
              <Phone className="w-3.5 h-3.5 text-primary" /> {APP_CONFIG.supportPhone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
