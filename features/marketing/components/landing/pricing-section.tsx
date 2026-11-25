"use client";

import Link from "next/link";
import { CheckCircle2, ArrowRight, ShieldCheck, Sparkles, X } from "lucide-react";
import { ELSEWHERE_COST_BREAKDOWN } from "./data";
import { ButtonLink } from "./ui";

const PRICE_FEATURES = [
  "Unlimited Web Push marketing broadcasts (₹0/message)",
  "Campaign revenue attribution (track sales directly in ₹)",
  "Unlimited table QR digital menus (4G fast, zero app install)",
  "Realtime Kitchen Display System (KDS) board with audio chimes",
  "Statutory 50/50 CGST & SGST billing + 80mm thermal receipt printing",
  "Dynamic NPCI Bharat UPI QR codes on receipts for instant settlement",
  "Recipe inventory tracking with automated stock depletion & low-stock alerts",
  "5 Granular staff roles (Owner, Manager, Cashier, Waiter, Super Admin)",
  "0% commission on all food & beverage orders",
  "DPDP Act 2023 compliant consent with automated Quiet Hours (10 PM – 8 AM)",
];

export function PricingSection() {
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="pricing-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            One honest price. Zero hidden fees.
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            No tiers, no setup fees, no per-message charges, and absolutely 0% commission on your food orders.
          </p>
        </div>

        {/* Hero Pricing Card with Animated Gradient Glow */}
        <div className="relative max-w-4xl mx-auto">
          {/* Animated gradient border wrapper */}
          <div className="p-1 rounded-[38px] lp-animated-gradient-border shadow-2xl">
            <div className="relative overflow-hidden rounded-[34px] bg-[#181210] text-white p-7 sm:p-12">
              {/* Subtle background dots */}
              <div aria-hidden className="absolute inset-0 lp-dots-light opacity-50 pointer-events-none" />

              {/* Card Header */}
              <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/10">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-accent bg-accent/15 px-3 py-1 rounded-full">
                    Cryemic All-in-One Café Operating System
                  </span>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-display text-5xl sm:text-7xl font-black tabular-nums tracking-tight text-white">
                      ₹499
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-white/70">
                      / month · GST-inclusive after 7-day trial
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-1">
                  <span className="rounded-full bg-success/20 text-emerald-300 border border-success/40 px-3.5 py-1 text-xs font-extrabold">
                    0% order commission
                  </span>
                  <span className="text-[11px] text-white/50">Cancel anytime in 1 click</span>
                </div>
              </div>

              {/* Feature Checklist */}
              <div className="relative py-8">
                <p className="text-xs font-extrabold uppercase tracking-wider text-white/60 mb-4">
                  Everything included in your flat plan:
                </p>
                <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3.5 text-xs sm:text-sm text-white/90">
                  {PRICE_FEATURES.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA Band inside card */}
              <div className="relative pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <p className="text-sm font-bold text-white">Start your 7-day free trial</p>
                  <p className="text-xs text-white/60">No payment today · First charge of ₹499 only on day 8</p>
                </div>
                <ButtonLink href="/signup" variant="primary" size="lg" arrow className="w-full sm:w-auto shadow-lg">
                  Start 7-day free trial
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>

        {/* "What You'd Pay Elsewhere" Comparison Strip */}
        <div className="max-w-4xl mx-auto rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E7DFD3]">
            <div>
              <h3 className="font-display text-xl font-extrabold text-[#1F1A17]">
                What you&apos;d pay elsewhere for the same capabilities
              </h3>
              <p className="text-xs text-[#6F655C]">
                Typical fragmented software stack for independent Indian cafés
              </p>
            </div>
            <span className="text-xs font-bold text-danger bg-danger/10 px-3 py-1 rounded-full w-fit">
              Often ₹10,000+ / mo total
            </span>
          </div>

          <div className="divide-y divide-[#E7DFD3] text-xs sm:text-sm">
            {ELSEWHERE_COST_BREAKDOWN.map((row) => (
              <div key={row.item} className="py-2.5 flex items-center justify-between">
                <span className="text-[#554D47] flex items-center gap-2">
                  <X className="w-4 h-4 text-red-500 shrink-0" />
                  {row.item}
                </span>
                <span className="font-mono text-[#1F1A17] font-semibold">{row.cost}</span>
              </div>
            ))}
            <div className="py-3 flex items-center justify-between bg-primary/5 px-3 rounded-xl mt-2 font-bold">
              <span className="text-primary flex items-center gap-2 font-display text-base">
                <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                Cryemic All-in-One Operating System
              </span>
              <span className="font-display text-lg text-primary font-black">₹499 / mo flat</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
