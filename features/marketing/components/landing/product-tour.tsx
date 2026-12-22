"use client";

import Image from "next/image";
import { PRODUCT_TOUR_STEPS } from "./data";
import { cn } from "@/lib/utils";

/** Alternating 7fr / 4fr & 4fr / 7fr product showcase. */
export function ProductTour() {
  return (
    <section
      id="tour"
      aria-labelledby="tour-heading"
      className="py-20 sm:py-28 border-b border-rule bg-white"
    >
      <div className="mp-container space-y-16 sm:space-y-24">
        <div className="max-w-3xl space-y-4">
          <p className="mp-eyebrow">Product tour</p>
          <h2
            id="tour-heading"
            className="mp-display text-[clamp(2rem,5vw,4.25rem)] text-balance"
          >
            Every counter works <em>differently.</em>
          </h2>
          <p className="text-[15px] sm:text-[18px] leading-[1.55] text-ink-soft max-w-2xl">
            From a diner’s phone to the kitchen screen, thermal GST receipt, and lock-screen broadcast—see the exact screens included in your plan.
          </p>
        </div>

        <div className="space-y-20 sm:space-y-28">
          {PRODUCT_TOUR_STEPS.map((step, i) => {
            const flip = i % 2 === 1;
            const num = String(i + 1).padStart(2, "0");

            return (
              <article
                key={step.id}
                className="grid lg:grid-cols-11 gap-8 lg:gap-12 items-center"
              >
                {/* Media Frame */}
                <div
                  className={cn(
                    "lg:col-span-7 flex justify-center",
                    flip && "lg:order-2"
                  )}
                >
                  {step.aspect === "mobile" ? (
                    <div className="mp-shot-frame w-full max-w-[330px] bg-wash/40">
                      <div className="relative rounded-[12px] lg:rounded-[14px] overflow-hidden aspect-[390/844] max-h-[560px] w-full shadow-[inset_0_0_0_1px_#0f1a0c1a] bg-white">
                        <Image
                          src={step.imageSrc}
                          alt={step.title}
                          fill
                          sizes="(max-width: 768px) 330px, 360px"
                          unoptimized
                          className="object-cover object-top"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mp-shot-frame w-full">
                      <div className="relative rounded-[10px] lg:rounded-[13px] overflow-hidden aspect-[1200/760] w-full shadow-[inset_0_0_0_1px_#0f1a0c1a] bg-white">
                        <Image
                          src={step.imageSrc}
                          alt={step.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 760px"
                          unoptimized
                          className="object-cover object-top"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Copy Column */}
                <div
                  className={cn(
                    "lg:col-span-4 space-y-5",
                    flip && "lg:order-1"
                  )}
                >
                  <span className="mp-num-grad text-2xl lg:text-[4.25rem] block">
                    {num}
                  </span>
                  <div className="space-y-2">
                    <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-brand-deep">
                      {step.role}
                    </p>
                    <h3 className="mp-display text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.02]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-[14.5px] sm:text-[15.5px] leading-[1.6] text-ink-soft">
                    {step.description}
                  </p>
                  <ul className="space-y-2.5 pt-2 border-t border-rule">
                    {step.callouts.map((c) => (
                      <li key={c.title} className="flex items-start gap-2.5 text-xs sm:text-[13px]">
                        <span className="mt-1 w-2 h-2 rounded-full bg-brand shrink-0" />
                        <span>
                          <strong className="text-ink">{c.title}</strong>{" "}
                          <span className="text-ink-soft">— {c.description}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
