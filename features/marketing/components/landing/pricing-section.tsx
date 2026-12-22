"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Mail } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";

interface ReceiptItem {
  id: string;
  num: string;
  group: "ORDER & SERVE" | "BILL & TRACK" | "GROW REGULARLY";
  title: string;
  scope: string;
  summary: string;
  elsewhereCost: number;
  elsewhereLabel: string;
  whatItIs: string;
  impact: string;
  defaultPicked: boolean;
}

const RECEIPT_ITEMS: ReceiptItem[] = [
  {
    id: "qr",
    num: "01",
    group: "ORDER & SERVE",
    title: "Tabletop QR Ordering",
    scope: "MENU · MODIFIERS · ZERO APP INSTALL",
    summary: "Fast mobile menu with milk, sweetness, and add-on customization on any 4G phone.",
    elsewhereCost: 1500,
    elsewhereLabel: "₹1,500/mo",
    whatItIs: "Table-specific printable QR codes that open your live café menu in Safari or Chrome—no app download or guest login.",
    impact: "Cuts counter queues during peak hours and keeps menu prices updated in one click without reprinting.",
    defaultPicked: true,
  },
  {
    id: "kds",
    num: "02",
    group: "ORDER & SERVE",
    title: "Live Kitchen Display (KDS)",
    scope: "REALTIME · 4 STAGES · AUDIO CHIME",
    summary: "Replace smudged paper KOTs with a color-coded screen and two-tone web audio alerts.",
    elsewhereCost: 1000,
    elsewhereLabel: "₹1,000/mo",
    whatItIs: "Realtime board synced across counter and kitchen: Pending → Preparing → Ready → Paid on any existing tablet or laptop.",
    impact: "Eliminates missed orders and shouting across the bar during busy weekend shifts.",
    defaultPicked: true,
  },
  {
    id: "pos",
    num: "03",
    group: "BILL & TRACK",
    title: "POS, 50/50 GST & Dynamic UPI",
    scope: "CGST/SGST · 80MM THERMAL · 0% COMMISSION",
    summary: "Statutory tax invoices with exact-amount Bharat UPI QR direct to your bank.",
    elsewhereCost: 2000,
    elsewhereLabel: "₹2,000/mo",
    whatItIs: "Walk-in POS billing with automatic 2.5% CGST + 2.5% SGST calculation, rupee round-off, sequential fiscal-year numbering, and 80mm thermal receipts.",
    impact: "Money settles straight to your bank at 0% commission—no checking payment screenshots on staff phones.",
    defaultPicked: true,
  },
  {
    id: "inventory",
    num: "04",
    group: "BILL & TRACK",
    title: "Recipe Inventory & Staff Roles",
    scope: "STOCK DEDUCTION · 5 ROLES · REPORTS",
    summary: "Automatic ingredient depletion, low-stock alerts, wastage logs, and role permissions.",
    elsewhereCost: 1000,
    elsewhereLabel: "₹1,000/mo",
    whatItIs: "Link menu items to raw ingredients, track daily sales/CSV exports, and restrict staff access across Owner, Manager, Cashier, and Waiter roles.",
    impact: "Stops silent stock leakage and shows what you actually earned after expenses.",
    defaultPicked: false,
  },
  {
    id: "push",
    num: "05",
    group: "GROW REGULARLY",
    title: "Lock-Screen Web Push Marketing",
    scope: "UNLIMITED · ₹0/MSG · 24H ATTRIBUTION",
    summary: "Broadcast rainy-day or quiet-Tuesday offers straight to regulars’ lock screens.",
    elsewhereCost: 7500,
    elsewhereLabel: "₹7,500/mo",
    whatItIs: "DPDP Act 2023 compliant W3C Web Push engine with 1-tap consent, automated Quiet Hours (10 PM–8 AM IST), and 24-hour rupee revenue tracking.",
    impact: "Replaces pricey WhatsApp Business broadcasts (₹0.75–₹0.90/msg) with zero template delays and zero ban risk.",
    defaultPicked: true,
  },
];

const GROUPS: ReceiptItem["group"][] = [
  "ORDER & SERVE",
  "BILL & TRACK",
  "GROW REGULARLY",
];

function formatINRSimple(n: number) {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function PricingSection() {
  const [picked, setPicked] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(RECEIPT_ITEMS.map((item) => [item.id, item.defaultPicked]))
  );
  const [expandedId, setExpandedId] = useState<string | null>("push");

  const pickedItems = RECEIPT_ITEMS.filter((i) => picked[i.id]);
  const elsewhereTotal = pickedItems.reduce((sum, i) => sum + i.elsewhereCost, 0);
  const cryemicPrice = 499;
  const monthlySavings = Math.max(0, elsewhereTotal - cryemicPrice);

  const togglePick = (id: string) => {
    setPicked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="py-20 sm:py-28 bg-wash/55 border-y border-rule"
    >
      <div className="mp-container space-y-12">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="mp-eyebrow">Simple pricing · All-in-one</p>
          <h2
            id="pricing-heading"
            className="mp-display text-[clamp(2rem,5vw,3.8rem)] text-balance"
          >
            Whatever you need, it’s <em>₹499 flat.</em>
          </h2>
          <p className="text-[15px] sm:text-[17px] leading-[1.55] text-ink-soft max-w-2xl mx-auto">
            Tick the software tools you want to replace below to compare against a typical Indian café stack. Click any row for details.
          </p>
        </div>

        {/* Interactive Thermal Receipt Card */}
        <div className="max-w-[920px] mx-auto">
          <div className="mp-receipt overflow-hidden">
            {/* Receipt Header */}
            <div className="px-5 sm:px-9 pt-7 pb-5 border-b border-dashed border-rule flex flex-col sm:flex-row sm:items-end justify-between gap-3 font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-soft">
              <div>
                <p className="font-bold text-ink text-xs">CRYEMIC POS · INDIA</p>
                <p className="mt-0.5">All-in-one café OS receipt</p>
              </div>
              <div className="sm:text-right">
                <p className="text-brand-deep font-bold">Currency: INR · 0% commission</p>
                <p className="mt-0.5">Check items · click row for details</p>
              </div>
            </div>

            {/* Column labels */}
            <div className="px-5 sm:px-9 py-2.5 border-b border-rule grid grid-cols-[1fr_auto] font-mono text-[11px] uppercase tracking-[0.1em] text-ink-soft">
              <span>Included module</span>
              <span>Typical cost elsewhere</span>
            </div>

            {/* Grouped Rows */}
            <div className="divide-y divide-rule">
              {GROUPS.map((group) => {
                const items = RECEIPT_ITEMS.filter((i) => i.group === group);
                return (
                  <div key={group}>
                    <div className="px-5 sm:px-9 pt-5 pb-2">
                      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-brand-text">
                        {group}
                      </p>
                    </div>
                    <div className="divide-y divide-rule/70">
                      {items.map((item) => {
                        const isPicked = Boolean(picked[item.id]);
                        const isExpanded = expandedId === item.id;
                        return (
                          <div
                            key={item.id}
                            className={cn(
                              "px-5 sm:px-9 py-4 transition-colors",
                              isPicked ? "bg-wash/55" : "bg-white hover:bg-wash/25"
                            )}
                          >
                            <div className="grid grid-cols-[28px_1fr_auto] items-start gap-3 sm:gap-4">
                              {/* Checkbox */}
                              <button
                                type="button"
                                aria-pressed={isPicked}
                                aria-label={`Compare replacing ${item.title}`}
                                onClick={() => togglePick(item.id)}
                                className={cn(
                                  "mt-1 w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center transition-colors cursor-pointer shrink-0",
                                  isPicked
                                    ? "bg-brand border-brand-text text-ink"
                                    : "bg-white border-[#0f1a0c38] hover:border-brand-deep"
                                )}
                              >
                                {isPicked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                              </button>

                              {/* Title + Scope + Accordion Trigger */}
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() =>
                                  setExpandedId(isExpanded ? null : item.id)
                                }
                                className="text-left min-w-0 cursor-pointer group"
                              >
                                <div className="flex items-start gap-2">
                                  <span className="font-display font-extrabold [font-stretch:88%] text-sm text-brand-text tabular-nums mt-0.5 shrink-0">
                                    {item.num}
                                  </span>
                                  <h3
                                    className={cn(
                                      "font-display font-extrabold [font-stretch:88%] text-[1.1rem] sm:text-[1.45rem] leading-[1.12] tracking-[-0.025em] transition-colors",
                                      isExpanded || isPicked ? "text-brand-deep" : "text-ink group-hover:text-brand-deep"
                                    )}
                                  >
                                    {item.title}
                                    <ChevronDown
                                      className={cn(
                                        "w-4 h-4 text-ink-soft transition-transform shrink-0 inline-block ml-1.5 align-middle",
                                        isExpanded && "rotate-180 text-brand-deep"
                                      )}
                                    />
                                  </h3>
                                </div>
                                <p className="text-[11px] font-mono uppercase tracking-[0.06em] text-ink-soft mt-1">
                                  {item.scope}
                                </p>
                                <p className="text-[13.5px] text-ink-soft leading-relaxed mt-1.5">
                                  {item.summary}
                                </p>
                              </button>

                              {/* Right-aligned cost */}
                              <div className="text-right shrink-0 pl-2">
                                <p className="font-display font-extrabold [font-stretch:88%] text-sm sm:text-base text-ink tabular-nums line-through decoration-danger/60">
                                  {item.elsewhereLabel}
                                </p>
                                <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-brand-text mt-0.5">
                                  Included
                                </p>
                              </div>
                            </div>

                            {/* Expanded Brief Callouts (2-col wash boxes with lime left border) */}
                            {isExpanded && (
                              <div className="mt-4 ml-0 sm:ml-[44px] grid md:grid-cols-2 gap-3">
                                <div className="rounded-r-[10px] border-l-2 border-brand bg-wash p-3.5 text-xs sm:text-[13px] leading-relaxed">
                                  <p className="font-bold text-brand-deep uppercase tracking-[0.06em] text-[10.5px] mb-1">
                                    What it is
                                  </p>
                                  <p className="text-ink-soft">{item.whatItIs}</p>
                                </div>
                                <div className="rounded-r-[10px] border-l-2 border-brand bg-wash p-3.5 text-xs sm:text-[13px] leading-relaxed">
                                  <p className="font-bold text-brand-deep uppercase tracking-[0.06em] text-[10.5px] mb-1">
                                    Café impact
                                  </p>
                                  <p className="text-ink-soft">{item.impact}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Receipt Totals Footer */}
            <div className="px-5 sm:px-9 py-6 border-t-2 border-dashed border-rule bg-wash/40 space-y-5">
              <div className="grid sm:grid-cols-3 gap-4 items-end font-mono text-[11.5px] uppercase tracking-[0.08em]">
                <div>
                  <p className="text-ink-soft">Selected modules</p>
                  <p className="font-display font-extrabold text-xl text-ink tabular-nums mt-0.5 not-italic tracking-normal normal-case">
                    {pickedItems.length} of {RECEIPT_ITEMS.length} · Est. elsewhere {formatINRSimple(elsewhereTotal)}/mo
                  </p>
                </div>
                <div className="sm:text-center">
                  <p className="text-ink-soft">You save monthly</p>
                  <p className="font-display font-extrabold text-2xl text-brand-deep tabular-nums mt-0.5 tracking-normal normal-case">
                    {formatINRSimple(monthlySavings)}/mo
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-brand-text font-bold">Cryemic flat total</p>
                  <p className="mp-display text-[clamp(1.65rem,3vw,2.15rem)] text-brand-text tabular-nums mt-0.5 normal-case">
                    ₹499<span className="text-sm font-sans font-semibold text-ink-soft"> / mo</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-rule">
                <div className="text-center sm:text-left">
                  <p className="text-sm font-bold text-ink">
                    7-day free trial · ₹0 charged today
                  </p>
                  <p className="text-xs text-ink-soft">
                    GST-inclusive · First charge on day 8 · Cancel anytime in 1 click
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
                  <Link
                    href="/signup"
                    className="mp-cta-pill h-12 px-7 text-base w-full sm:w-auto"
                  >
                    Start 7-day free trial
                    <ArrowRight className="mp-arrow w-4 h-4" />
                  </Link>
                  <a
                    href={`mailto:${APP_CONFIG.supportEmail}?subject=Cryemic%20Onboarding%20Question`}
                    className="inline-flex items-center justify-center gap-1.5 h-12 px-5 rounded-full border border-[#0f1a0c29] bg-white hover:bg-wash text-sm font-bold text-ink transition-colors w-full sm:w-auto"
                  >
                    <Mail className="w-4 h-4 text-brand-deep" /> Email us
                  </a>
                </div>
              </div>

              {/* CSS Barcode Footer */}
              <div className="pt-4 space-y-2 text-center" aria-hidden="true">
                <div className="mp-barcode max-w-xs mx-auto" />
                <p className="font-mono text-[10.88px] uppercase tracking-[0.09em] text-ink-soft">
                  CRYEMIC-IN · 2026 · 0% COMMISSION · THANK YOU
                </p>
              </div>
            </div>
          </div>
          {/* Serrated tear-off bottom edge */}
          <div className="mp-receipt-edge" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
