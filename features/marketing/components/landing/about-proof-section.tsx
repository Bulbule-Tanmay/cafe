import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const LEFT_REASONS = [
  {
    big: (
      <>
        POS <em>+</em> KDS <em>+</em> Push.
      </>
    ),
    small: "Everything connected in one login.",
  },
  {
    big: (
      <>
        Built for <em>India.</em>
      </>
    ),
    small: "50/50 GST, dynamic UPI, DPDP compliant.",
  },
];

const RIGHT_REASONS = [
  {
    big: (
      <>
        <em>Your</em> data.
      </>
    ),
    small: "0% commission lock-in. Export anytime.",
  },
  {
    big: (
      <>
        Talk to the <em>builder.</em>
      </>
    ),
    small: `Direct from ${APP_CONFIG.founder.name}, Pune.`,
  },
];

export function AboutProofSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="py-20 sm:py-28 border-y border-rule bg-white overflow-hidden"
    >
      <div className="mp-container space-y-10 sm:space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="mp-eyebrow">Why Cryemic</p>
          <h2
            id="about-title"
            className="mp-display text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[0.95] text-balance"
          >
            Why cafés choose <em>us.</em>
          </h2>
        </div>

        {/* 3-column stage flanking the Cryemic tablet barista mascot */}
        <div className="relative grid md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-6 md:gap-8 lg:gap-12 items-center">
          <div className="grid grid-cols-2 md:grid-cols-1 gap-6 md:gap-16 md:text-right order-2 md:order-1">
            {LEFT_REASONS.map((r, i) => (
              <div key={i} className="space-y-1.5">
                <p className="mp-display text-[clamp(1.25rem,3.3vw,3.1rem)] leading-[0.98]">
                  {r.big}
                </p>
                <p className="text-xs sm:text-[15px] font-medium text-ink-soft">
                  {r.small}
                </p>
              </div>
            ))}
          </div>

          <div className="relative mx-auto flex flex-col items-center justify-center order-1 md:order-2">
            <div
              aria-hidden="true"
              className="mp-hero-glow absolute -inset-16 sm:-inset-24 rounded-full pointer-events-none"
            />
            <img
              src="/mascot/showcase-cryemic.webp"
              alt="Cryemic barista mascot in sunglasses pointing at a tablet showing the Cryemic Café OS logo"
              width={720}
              height={1080}
              loading="lazy"
              decoding="async"
              className="relative h-[260px] sm:h-[380px] lg:h-[490px] w-auto object-contain block mix-blend-multiply"
            />
            <div
              aria-hidden="true"
              className="mp-floor-shadow w-[62%] h-7 rounded-full -mt-3 relative"
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-6 md:gap-16 text-left order-3">
            {RIGHT_REASONS.map((r, i) => (
              <div key={i} className="space-y-1.5">
                <p className="mp-display text-[clamp(1.25rem,3.3vw,3.1rem)] leading-[0.98]">
                  {r.big}
                </p>
                <p className="text-xs sm:text-[15px] font-medium text-ink-soft">
                  {r.small}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <Link href="/signup" className="mp-cta-pill h-12 px-7 text-base">
            Start 7-day free trial
            <ArrowRight className="mp-arrow w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
