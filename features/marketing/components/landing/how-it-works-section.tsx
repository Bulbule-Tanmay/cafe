"use client";

import { ScanLine, BellRing, Megaphone } from "lucide-react";
import { Reveal } from "./reveal";

const STEPS = [
  {
    icon: ScanLine,
    title: "1. Diner scans table QR card",
    text: "Guests point their phone camera at the acrylic tent card, open your menu in the browser, customise milk and sweetness, and place their order. No app download required.",
  },
  {
    icon: BellRing,
    title: "2. One-tap soft opt-in prompt",
    text: "After ordering, a non-intrusive native browser prompt invites diners to receive secret specials and rainy-day perks. Consent is affirmative, DPDP-compliant, and 1-tap revocable.",
  },
  {
    icon: Megaphone,
    title: "3. Broadcast anytime for ₹0",
    text: "Raining heavily or mid-afternoon slump? Type an offer in 30 seconds. It pops up immediately on their lock-screen like a native app. All sales within 24 hours are attributed in ₹.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="how-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            From a first-time guest to a loyal regular — in three steps
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            No proprietary tablets or complex setups. Register your café, print your QR cards, and start collecting subscribers from your very next order.
          </p>
        </div>

        {/* Steps with Connected Line */}
        <div className="relative">
          {/* Connected dashed line across desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-[52px] left-[15%] right-[15%] h-0.5 border-t-2 border-dashed border-primary/30 z-0"
          />

          <ol className="relative z-10 grid md:grid-cols-3 gap-6">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="h-full">
                  <div className="h-full rounded-[28px] bg-white border border-[#E7DFD3] p-7 pt-9 text-center space-y-4 hover:-translate-y-1.5 hover:shadow-[0_25px_50px_-25px_rgba(184,64,42,0.3)] hover:border-primary/40 transition-all duration-300">
                    <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-light to-primary text-white flex items-center justify-center shadow-lg -rotate-2">
                      <Icon className="w-8 h-8" />
                      <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-[#1F1A17] text-white text-xs font-black flex items-center justify-center ring-4 ring-white">
                        {i + 1}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-extrabold tracking-tight text-[#1F1A17]">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#554D47] leading-relaxed">
                      {step.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
