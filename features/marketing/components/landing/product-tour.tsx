"use client";

import { useState } from "react";
import Image from "next/image";
import { PRODUCT_TOUR_STEPS } from "./data";
import { cn } from "@/lib/utils";
import { Sparkles, CheckCircle2, ChevronRight, Laptop, Tablet, Smartphone } from "lucide-react";

export function ProductTour() {
  const [activeStepId, setActiveStepId] = useState(PRODUCT_TOUR_STEPS[0].id);

  const currentStep =
    PRODUCT_TOUR_STEPS.find((s) => s.id === activeStepId) || PRODUCT_TOUR_STEPS[0];

  return (
    <section id="tour" aria-labelledby="tour-heading" className="py-20 sm:py-28 bg-[#F4EFEA] border-y border-[#E7DFD3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="tour-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            How Cryemic flows from diner table to kitchen counter
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            Every step is designed for fast, frictionless operation on Indian café counters without complex training.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="w-full overflow-x-auto lp-hide-scroll -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
          <div className="flex w-max min-w-full justify-start sm:justify-center sm:flex-wrap items-center gap-2 sm:gap-2.5">
            {PRODUCT_TOUR_STEPS.map((step) => {
              const isActive = step.id === activeStepId;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveStepId(step.id)}
                  className={cn(
                    "shrink-0 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2",
                    isActive
                      ? "bg-primary text-white shadow-[0_8px_20px_-6px_rgba(184,64,42,0.6)]"
                      : "bg-white text-[#554D47] border border-[#E7DFD3] hover:border-primary/40"
                  )}
                >
                  <span>{step.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Step Presentation */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Explanations & Annotated Callouts */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                {currentStep.role}
              </span>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1A17]">
                {currentStep.title}
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                {currentStep.description}
              </p>
            </div>

            {/* Callouts list */}
            <div className="space-y-3">
              {currentStep.callouts.map((c, i) => (
                <div
                  key={c.title}
                  className="rounded-2xl bg-white border border-[#E7DFD3] p-4 shadow-sm space-y-1 hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#1F1A17] flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-md bg-primary/10 text-primary text-xs font-black flex items-center justify-center">
                        {i + 1}
                      </span>
                      {c.title}
                    </h4>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary px-2 py-0.5 rounded bg-primary/10">
                      {c.badge}
                    </span>
                  </div>
                  <p className="text-xs text-[#554D47] pl-6 leading-relaxed">
                    {c.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Device Frame with Real Product Screenshot */}
          <div className="lg:col-span-7 flex justify-center">
            {currentStep.aspect === "mobile" ? (
              /* Phone Frame */
              <div className="relative w-full max-w-[340px] rounded-[44px] bg-[#110D0B] p-[10px] shadow-[0_40px_80px_-25px_rgba(31,26,23,0.4),0_0_0_1px_rgba(255,255,255,0.1)_inset]">
                <div className="relative rounded-[36px] overflow-hidden bg-[#FAF7F2] aspect-[390/844] max-h-[620px] w-full border border-black/10">
                  <Image
                    src={currentStep.imageSrc}
                    alt={currentStep.title}
                    fill
                    sizes="(max-width: 768px) 340px, 400px"
                    className="object-cover object-top"
                    priority
                  />
                </div>
              </div>
            ) : (
              /* Tablet / Desktop Frame */
              <div className="relative w-full rounded-[28px] sm:rounded-[32px] bg-[#1F1A17] p-2.5 sm:p-4 shadow-[0_40px_80px_-25px_rgba(31,26,23,0.4),0_0_0_1px_rgba(255,255,255,0.1)_inset]">
                <div className="flex items-center gap-2 mb-2 px-2 text-white/40">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                  <span className="text-[11px] font-mono text-white/60 ml-2">cryemic.in · {currentStep.id}</span>
                </div>
                <div className="relative rounded-[20px] sm:rounded-[24px] overflow-hidden bg-[#FAF7F2] aspect-[1200/760] w-full border border-black/10">
                  <Image
                    src={currentStep.imageSrc}
                    alt={currentStep.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 700px"
                    className="object-cover object-top"
                    priority
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
