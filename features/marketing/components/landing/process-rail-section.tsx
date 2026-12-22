"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    num: "01",
    title: "Guest scans the table QR",
    text: "Point a camera at the acrylic tent card. Menu opens in Safari or Chrome on 4G—customize milk, sweetness, and add-ons with zero app install.",
  },
  {
    num: "02",
    title: "Kitchen sees it instantly",
    text: "Orders land on your 4-column live KDS board with a two-tone web audio chime. Move tickets from Pending → Preparing → Ready → Paid.",
  },
  {
    num: "03",
    title: "GST bill & dynamic UPI",
    text: "Automatic 2.5% CGST + 2.5% SGST split with rupee round-off, 80mm thermal printing, and exact-amount Bharat UPI QR direct to your bank.",
  },
  {
    num: "04",
    title: "Bring regulars back for ₹0",
    text: "After ordering, diners opt in with one tap under DPDP Act 2023 rules. Broadcast quiet-hour offers to phone lock-screens anytime for free.",
  },
];

export function ProcessRailSection() {
  const ref = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.85 - rect.top) / (vh * 0.6 + rect.height * 0.45);
      setProgress(Math.max(0.15, Math.min(1, raw)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={ref}
      id="process"
      aria-labelledby="process-title"
      className="py-20 sm:py-28 border-b border-rule"
    >
      <div className="mp-container space-y-14 sm:space-y-16">
        <div className="max-w-3xl space-y-4">
          <p className="mp-eyebrow">How Cryemic works</p>
          <h2
            id="process-title"
            className="mp-display text-[clamp(2rem,5.2vw,4.25rem)] text-balance"
          >
            Built to run your <em>whole counter.</em>
          </h2>
        </div>

        {/* Horizontal 4-step rail on desktop, vertical left-rail on mobile */}
        <ol className="relative grid lg:grid-cols-4 gap-8 lg:gap-7">
          {STEPS.map((step, i) => {
            const threshold = i / (STEPS.length - 1);
            const on = Math.max(0, Math.min(1, (progress - threshold * 0.72) / 0.28));
            const lineScale = Math.max(0, Math.min(1, (progress - i * 0.22) / 0.24));

            return (
              <li
                key={step.num}
                style={{ ["--on" as string]: on }}
                className="relative pl-11 lg:pl-0 lg:pt-12"
              >
                {/* Connector line */}
                {i < STEPS.length - 1 && (
                  <>
                    {/* Desktop horizontal */}
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute top-[8px] left-[26px] right-[-28px] h-[2px] bg-[#0f1a0c1f]"
                    >
                      <i
                        className="block h-full bg-brand origin-left transition-transform duration-300"
                        style={{ transform: `scaleX(${lineScale})` }}
                      />
                    </span>
                    {/* Mobile vertical */}
                    <span
                      aria-hidden="true"
                      className="lg:hidden absolute left-[8px] top-[24px] bottom-[-32px] w-[2px] bg-[#0f1a0c1f]"
                    >
                      <i
                        className="block w-full h-full bg-brand origin-top transition-transform duration-300"
                        style={{ transform: `scaleY(${lineScale})` }}
                      />
                    </span>
                  </>
                )}

                {/* Node circle */}
                <span
                  aria-hidden="true"
                  className="mp-step-node absolute left-0 top-1 lg:top-0 lg:left-0"
                />

                <div className="mp-step-copy space-y-2.5">
                  <span className="font-display font-extrabold [font-stretch:88%] text-sm text-brand-text tabular-nums block">
                    {step.num}
                  </span>
                  <h3 className="mp-display text-[1.35rem] sm:text-[1.6rem] leading-[1.08]">
                    {step.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.58] text-ink-soft">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
