"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Mail, Phone, UserRound, MapPin, ArrowUpRight, Coffee } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { VERIFIED_TESTIMONIALS, SAMPLE_PREVIEWS } from "@/content/testimonials";

export function TestimonialsSection() {
  const [showSampleLayout, setShowSampleLayout] = useState(false);
  const items = showSampleLayout ? SAMPLE_PREVIEWS : VERIFIED_TESTIMONIALS;

  return (
    <section
      id="social-proof"
      aria-labelledby="proof-heading"
      className="py-20 sm:py-28 bg-white border-t border-rule"
    >
      <div className="mp-container space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <p className="mp-eyebrow">Founding café program</p>
          <h2
            id="proof-heading"
            className="mp-display text-[clamp(2rem,4.8vw,3.8rem)] text-balance"
          >
            Direct partnership. <em>No fake reviews.</em>
          </h2>
          <p className="text-[15px] sm:text-[17px] text-ink-soft leading-[1.55]">
            We refuse to invent quotes or borrowed logos. We’re onboarding our first cohort of independent Indian cafés with direct engineering support.
          </p>
        </div>

        <article className="max-w-4xl mx-auto rounded-[28px] bg-wash/60 border border-[#2b9a0029] p-7 sm:p-11 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-rule">
            <div className="flex items-center gap-4">
              <span className="w-13 h-13 rounded-[16px] bg-brand text-ink flex items-center justify-center font-display font-extrabold text-2xl shrink-0">
                T
              </span>
              <div>
                <h3 className="mp-display text-xl sm:text-2xl">
                  From {APP_CONFIG.founder.name}, Founder
                </h3>
                <p className="text-xs sm:text-sm text-ink-soft font-medium mt-0.5">
                  Independent café software · Engineered in Pune, India
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-deep bg-white border border-[#2b9a0033] px-3 py-1.5 rounded-full w-fit">
              <ShieldCheck className="w-4 h-4 text-brand-text" />
              Verified Honesty Policy
            </span>
          </div>

          <div className="space-y-3.5 text-sm sm:text-[15.5px] text-ink-soft leading-relaxed max-w-3xl">
            <p>
              Cryemic was built to give independent Indian cafés what big chains spend lakhs on: a direct, owned channel on diners’ lock-screens for{" "}
              <strong className="text-ink">₹0 per message</strong>, paired with table QR ordering, live KDS, and statutory 50/50 GST billing.
            </p>
            <p>
              When you join our founding cohort across Pune, Bengaluru, Mumbai, or Delhi-NCR, you work directly with us on setup, menu digitisation, and onboarding.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 text-xs sm:text-[13px] font-semibold">
            <a
              href={`mailto:${APP_CONFIG.supportEmail}`}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-rule px-4 py-2 hover:border-brand-deep transition-colors text-ink"
            >
              <Mail className="w-4 h-4 text-brand-deep" /> {APP_CONFIG.supportEmail}
            </a>
            <a
              href={`tel:${APP_CONFIG.supportPhoneHref}`}
              className="inline-flex items-center gap-2 rounded-full bg-white border border-rule px-4 py-2 hover:border-brand-deep transition-colors text-ink"
            >
              <Phone className="w-4 h-4 text-brand-deep" /> {APP_CONFIG.supportPhone}
            </a>
            <a
              href={APP_CONFIG.founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white border border-rule px-4 py-2 hover:border-brand-deep transition-colors text-ink"
            >
              <UserRound className="w-4 h-4 text-brand-deep" /> Founder LinkedIn
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-ink-soft">
              <MapPin className="w-4 h-4" /> Pune, Maharashtra
            </span>
          </div>

          <div className="pt-4 border-t border-rule flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-ink">
              <Coffee className="w-4 h-4 text-brand-deep shrink-0" />
              Your café could be the first verified story here.
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowSampleLayout((s) => !s)}
                className="text-xs font-bold text-ink-soft hover:text-ink underline cursor-pointer"
              >
                {showSampleLayout ? "Hide sample layout" : "Preview sample cards"}
              </button>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-brand-deep hover:underline"
              >
                Join cohort <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </article>

        {showSampleLayout && (
          <div className="max-w-4xl mx-auto rounded-[24px] border border-dashed border-[#2b9a0055] bg-white p-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand-text">
              Sample layout preview (illustrative mockup only)
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              {items.map((t) => (
                <div
                  key={t.id}
                  className="rounded-[18px] bg-wash/50 border border-rule p-5 flex flex-col justify-between gap-4"
                >
                  <p className="text-sm text-ink leading-relaxed">“{t.quote}”</p>
                  <div className="flex items-center justify-between pt-3 border-t border-rule text-xs">
                    <div>
                      <p className="font-bold text-ink">{t.name}</p>
                      <p className="text-ink-soft">{t.cafe} · {t.city}</p>
                    </div>
                    {t.metric && (
                      <span className="mp-display text-sm text-brand-deep">{t.metric}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
