"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageSquarePlus, Coffee, ShieldCheck, Mail, Phone, UserRound, MapPin, ArrowUpRight, Sparkles } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { VERIFIED_TESTIMONIALS, SAMPLE_PREVIEWS, type Testimonial } from "@/content/testimonials";
import { cn } from "@/lib/utils";

export function TestimonialsSection() {
  const [showSampleLayout, setShowSampleLayout] = useState(false);

  const testimonialsToDisplay = showSampleLayout
    ? SAMPLE_PREVIEWS
    : VERIFIED_TESTIMONIALS;

  return (
    <section id="social-proof" aria-labelledby="proof-heading" className="py-20 sm:py-28 bg-[#F4EFEA] border-y border-[#E7DFD3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full inline-block">
            Founding Café Program
          </span>
          <h2
            id="proof-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            Direct partnership. No fabricated reviews.
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            We refuse to invent quotes or fake logos. We are onboarding our first cohort of independent Indian cafés this season with direct engineering support.
          </p>
        </div>

        {/* Founder Guarantee & Honesty Note */}
        <article className="relative overflow-hidden rounded-[32px] bg-white border border-[#E7DFD3] p-8 sm:p-12 shadow-[0_20px_50px_-20px_rgba(31,26,23,0.08)]">
          <span aria-hidden="true" className="absolute -top-6 right-6 font-display text-[180px] leading-none font-black text-primary/[0.05] select-none pointer-events-none">
            “
          </span>

          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E7DFD3]">
            <div className="flex items-center gap-4">
              <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-light to-primary text-white flex items-center justify-center font-display font-black text-2xl rotate-2 shadow-md">
                T
              </span>
              <div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#1F1A17]">
                  A direct commitment from {APP_CONFIG.founder.name}, Founder
                </h3>
                <p className="text-xs sm:text-sm text-[#6F655C] font-medium">
                  Independent café software · Engineered in Pune, India
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-success bg-success/10 border border-success/30 px-3 py-1.5 rounded-full w-fit">
              <ShieldCheck className="w-4 h-4 text-success" />
              100% Verified Honesty Policy
            </span>
          </div>

          <div className="relative mt-6 space-y-4 text-sm sm:text-base text-[#554D47] leading-relaxed max-w-3xl">
            <p>
              Cryemic was built to give Indian cafés what big quick-service chains build proprietary multi-lakh apps for: a direct, owned communication channel directly on diners&apos; lock-screens for <strong className="text-[#1F1A17]">₹0 per message</strong>, combined with table QR ordering, live KDS, and 50/50 GST billing.
            </p>
            <p>
              Under Indian consumer protection rules and our own principles, we do not populate our website with fake ratings or borrowed logos. When you join our founding cohort, you work directly with our engineering team for on-site setup, menu digitisation, and operational onboarding.
            </p>
          </div>

          <div className="relative mt-8 flex flex-wrap gap-2.5 text-xs sm:text-sm font-bold">
            <a
              href={`mailto:${APP_CONFIG.supportEmail}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-4 py-2 hover:border-primary/50 transition-colors text-[#1F1A17]"
            >
              <Mail className="w-4 h-4 text-primary" /> {APP_CONFIG.supportEmail}
            </a>
            <a
              href={`tel:${APP_CONFIG.supportPhoneHref}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-4 py-2 hover:border-primary/50 transition-colors text-[#1F1A17]"
            >
              <Phone className="w-4 h-4 text-primary" /> {APP_CONFIG.supportPhone}
            </a>
            <a
              href={APP_CONFIG.founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF7F2] border border-[#E7DFD3] px-4 py-2 hover:border-primary/50 transition-colors text-[#1F1A17]"
            >
              <UserRound className="w-4 h-4 text-primary" /> Founder LinkedIn
            </a>
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[#6F655C]">
              <MapPin className="w-4 h-4" /> Pune, Maharashtra
            </span>
          </div>
        </article>

        {/* Founding Cohort Card */}
        <div className="relative w-full overflow-hidden rounded-[28px] border-2 border-dashed border-[#D5CABE] bg-white/70 p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-white border border-[#E7DFD3] flex items-center justify-center text-primary shadow-sm rotate-3">
            <Coffee className="w-6 h-6" />
          </div>

          <div className="max-w-xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
              <MessageSquarePlus className="w-3.5 h-3.5" /> Founding Café Cohort 2026
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#1F1A17] tracking-tight">
              Real stories from real countertops — your café could be first
            </h3>
            <p className="text-sm text-[#554D47] leading-relaxed">
              We are now accepting founding partner cafés across Pune, Bengaluru, Mumbai, and Delhi-NCR. Founding cafés receive lifetime priority engineering support, direct WhatsApp group access to the creator, and custom menu digitization assistance.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-md transition-colors"
            >
              Start 7-day free trial · ₹0 today
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => setShowSampleLayout(!showSampleLayout)}
              className="text-xs font-bold text-[#6F655C] hover:text-[#1F1A17] underline cursor-pointer"
            >
              {showSampleLayout ? "Hide sample layout mode" : "Preview sample testimonial card layout"}
            </button>
          </div>
        </div>

        {/* Sample Layout Demonstration (Clearly labeled behind toggle) */}
        {showSampleLayout && (
          <div className="space-y-4 p-6 rounded-3xl bg-white border border-[#E7DFD3] animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7DFD3]">
              <span className="text-xs font-extrabold uppercase tracking-wider text-accent bg-accent/15 px-3 py-1 rounded-full">
                Sample Layout Mode (Illustrative Mockup)
              </span>
              <span className="text-xs text-[#6F655C]">
                Shows card styling when real cohort reviews are published
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {testimonialsToDisplay.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] p-6 space-y-4 flex flex-col justify-between"
                >
                  <p className="text-sm text-[#1F1A17] italic leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-[#E7DFD3]">
                    <div>
                      <p className="font-display font-extrabold text-sm text-[#1F1A17]">{t.name}</p>
                      <p className="text-xs text-[#6F655C]">{t.role} · {t.cafe}</p>
                      <p className="text-[11px] text-muted">{t.city}</p>
                    </div>

                    {t.metric && (
                      <div className="text-right">
                        <span className="text-sm font-black text-primary font-display">{t.metric}</span>
                        <p className="text-[10px] text-[#6F655C]">{t.metricLabel}</p>
                      </div>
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
