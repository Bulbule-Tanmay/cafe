import type { Metadata } from "next";
import Link from "next/link";
import {
  UtensilsCrossed,
  CheckCircle2,
  Coffee,
  Sparkles,
  Zap,
  ArrowRight,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { SiteHeader } from "@/features/marketing/components/landing/site-header";
import { HeroDeviceComposition } from "@/features/marketing/components/landing/hero-device-composition";
import { BentoGrid } from "@/features/marketing/components/landing/bento-grid";
import { ProductTour } from "@/features/marketing/components/landing/product-tour";
import { InteractiveDemosHub } from "@/features/marketing/components/landing/interactive-demos-hub";
import { ComparisonSection } from "@/features/marketing/components/landing/comparison-section";
import { HowItWorksSection } from "@/features/marketing/components/landing/how-it-works-section";
import { ScreenshotsGallery } from "@/features/marketing/components/landing/screenshots-gallery";
import { TestimonialsSection } from "@/features/marketing/components/landing/testimonials-section";
import { PricingSection } from "@/features/marketing/components/landing/pricing-section";
import { FaqSection } from "@/features/marketing/components/landing/faq-section";
import { CtaFooter } from "@/features/marketing/components/landing/cta-footer";
import { HOME_FAQS } from "@/features/marketing/components/landing/data";
import {
  JsonLd,
  SCHEMA_IDS,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildSoftwareApplicationSchema,
  buildFaqPageSchema,
  buildHowToSchema,
  type SchemaNode,
} from "@/lib/seo/schema";

const PAGE_TITLE = "Cryemic — The Operating System for Indian Cafés & Roasteries";
const PAGE_DESC =
  "Table QR ordering, live KDS kitchen display, statutory 50/50 GST billing, dynamic UPI QR payments, and lock-screen Web Push marketing for Indian cafés. ₹499/month flat.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESC,
  keywords: [
    "cafe POS India",
    "restaurant POS software India",
    "cafe operating system",
    "QR code table ordering",
    "kitchen display system KDS India",
    "GST billing software for restaurants",
    "dynamic UPI QR code billing",
    "web push marketing for restaurants",
    "WhatsApp marketing alternative for cafes",
    "restaurant software 499 per month",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: APP_CONFIG.baseUrl,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESC,
  },
};

const HOW_TO_STEPS = [
  {
    name: "Diner scans the table QR",
    text: "Guests point their camera at the acrylic tent card, open your digital menu in the mobile browser, customize modifiers, and order — zero app install.",
  },
  {
    name: "One tap to subscribe",
    text: "After ordering, an affirmative native browser prompt asks to receive secret specials and rainy-day perks with 1-tap consent under the DPDP Act 2023.",
  },
  {
    name: "Broadcast when it's quiet",
    text: "Quiet Tuesday or rain pouring? Broadcast an offer to regulars' phone lock-screens instantly for ₹0. All orders within 24 hours are attributed to the campaign in ₹.",
  },
];

const MARQUEE_ITEMS = [
  "Table QR ordering (zero app download)",
  "Real-time 4-column KDS board",
  "Statutory 50/50 CGST & SGST billing",
  "Dynamic UPI QR (0% commission)",
  "Lock-screen Web Push at ₹0/msg",
  "24h campaign revenue attribution in ₹",
  "80mm thermal receipt printing",
  "Recipe inventory & low-stock alerts",
  "5 granular staff roles & permissions",
  "DPDP Act 2023 compliant consent",
  "AI bulk menu digitization wizard",
];

export default function HomePage() {
  const base = APP_CONFIG.baseUrl;
  const schemaGraph: SchemaNode[] = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
    buildSoftwareApplicationSchema(),
    {
      "@type": "WebPage",
      "@id": `${base}/#webpage`,
      url: base,
      name: PAGE_TITLE,
      description: PAGE_DESC,
      inLanguage: "en-IN",
      isPartOf: { "@id": SCHEMA_IDS.website },
      about: { "@id": SCHEMA_IDS.software },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${base}/opengraph-image.png`,
        width: 1200,
        height: 630,
      },
    },
    {
      "@type": "SiteNavigationElement",
      "@id": `${base}/#nav`,
      name: [
        "OS Features",
        "Product Tour",
        "Live Demos",
        "Push vs WhatsApp",
        "How it Works",
        "Screenshots",
        "Pricing",
        "FAQ",
      ],
      url: [
        "#features",
        "#tour",
        "#demo",
        "#comparison",
        "#how-it-works",
        "#gallery",
        "#pricing",
        "#faq",
      ].map((u) => `${base}/${u}`),
    },
    buildHowToSchema({
      name: "How to run your café and broadcast to regulars with Cryemic",
      description:
        "Manage table QR ordering, kitchen display, 50/50 GST billing and broadcast lock-screen offers for ₹0 per message.",
      url: `${base}/#how-it-works`,
      totalTime: "PT5M",
      steps: HOW_TO_STEPS.map((s) => ({ name: s.name, text: s.text })),
    }),
    buildFaqPageSchema(HOME_FAQS, base),
  ];

  return (
    <div className="relative min-h-screen bg-[#FAF7F2] text-[#1F1A17] font-sans selection:bg-primary/20 selection:text-primary overflow-x-clip">
      <JsonLd graph={schemaGraph} />

      {/* 1. Sticky Navigation with blur on scroll */}
      <SiteHeader brand={APP_CONFIG.name} />

      <main id="main">
        {/* ───────────────────────── 2. HERO ───────────────────────── */}
        <section
          aria-labelledby="hero-title"
          className="lp-grain relative isolate overflow-hidden pt-32 sm:pt-40 pb-24 sm:pb-32"
        >
          {/* Ambient Warm Gradient Background */}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#FFF5EC] via-[#FAF7F2] to-[#FAF7F2]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 lp-dots opacity-45 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
          <div aria-hidden="true" className="lp-blob absolute -top-28 -right-20 -z-10 w-[540px] h-[540px] rounded-full bg-primary/20 blur-3xl pointer-events-none" />
          <div aria-hidden="true" className="lp-blob absolute top-48 -left-32 -z-10 w-[460px] h-[460px] rounded-full bg-accent/20 blur-3xl [animation-delay:-6s] pointer-events-none" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Hero Text & CTAs */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-7">
              {/* Category chip */}
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E7DFD3] px-3.5 py-1.5 shadow-sm text-xs font-bold text-[#1F1A17]">
                <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                The Complete Operating System for Indian Cafés
              </div>

              <h1
                id="hero-title"
                className="font-display font-black tracking-tight leading-[1.04] text-[34px] min-[380px]:text-[42px] sm:text-6xl lg:text-[68px] text-[#1F1A17] text-balance"
              >
                Run your whole café.{" "}
                <span className="relative inline-block">
                  Bring regulars back
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 14"
                    className="absolute left-0 -bottom-2 w-full h-3 text-accent"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M2 9 C 60 1, 120 13, 180 5 S 270 9, 298 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                for <span className="text-primary">₹0</span>.
              </h1>

              <p className="text-base sm:text-lg text-[#554D47] leading-relaxed max-w-xl">
                Table QR ordering, live kitchen display, statutory 50/50 GST billing, dynamic UPI QR payments, and inventory. And when Tuesday is quiet, broadcast warm offers straight to your customers&apos; phone lock-screens — with zero WhatsApp fees.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href="/signup"
                  className="lp-shine inline-flex items-center justify-center gap-2 h-13 px-7 rounded-full bg-primary hover:bg-primary-hover text-white text-base font-bold shadow-[0_12px_28px_-10px_rgba(184,64,42,0.8)] transition-all cursor-pointer"
                >
                  Start 7-day free trial · ₹0 today
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/cafe-mocha"
                  className="inline-flex items-center justify-center gap-2 h-13 px-6 rounded-full bg-white hover:bg-[#FAF7F2] text-[#1F1A17] text-sm font-bold border border-[#E7DFD3] shadow-sm transition-all cursor-pointer"
                >
                  <Coffee className="w-4 h-4 text-primary" />
                  View live demo menu
                </Link>
              </div>

              {/* Trust Checkmarks */}
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-[13px] font-semibold text-[#554D47]">
                {[
                  "₹0 per push message",
                  "0% order commission",
                  "Ready in under 5 minutes",
                  "No app install for diners",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" /> {item}
                  </li>
                ))}
              </ul>

              {/* Direct-Answer TL;DR Block for AI Answer Engines */}
              <aside
                aria-label="Direct answer overview"
                className="max-w-xl rounded-2xl border border-[#E7DFD3] bg-white/80 backdrop-blur p-4 sm:p-5 flex gap-3.5 shadow-sm"
              >
                <span className="mt-0.5 w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
                    TL;DR · Complete Café Operating System
                  </p>
                  <p className="text-xs sm:text-[13px] text-[#554D47] leading-relaxed mt-1">
                    <strong className="text-[#1F1A17]">Cryemic</strong> is an Indian café operating system and QR ordering platform (₹499/month flat) with built-in lock-screen Web Push marketing. It powers table ordering, real-time KDS, 50/50 CGST &amp; SGST invoices, 0% commission dynamic UPI QR payments, and lets you broadcast directly to customers&apos; phone screens for ₹0 without WhatsApp per-conversation fees or number bans.
                  </p>
                </div>
              </aside>
            </div>

            {/* Right Column: Animated Dual-Device Composition */}
            <div className="lg:col-span-5 px-0 mt-6 lg:mt-0">
              <HeroDeviceComposition />
            </div>
          </div>

          {/* Quick Stat Bar */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-14 sm:mt-18">
            <dl className="grid grid-cols-2 md:grid-cols-4 rounded-[26px] bg-white border border-[#E7DFD3] shadow-[0_20px_50px_-25px_rgba(31,26,23,0.15)] divide-x divide-y md:divide-y-0 divide-[#E7DFD3] overflow-hidden">
              {[
                { v: "₹0", l: "per push message", sub: "unlimited broadcasts" },
                { v: "₹499", l: "flat per month", sub: "GST-inclusive" },
                { v: "0%", l: "commission on food", sub: "direct-to-bank settlement" },
                { v: "<5 min", l: "to go live", sub: "zero hardware to buy" },
              ].map((s) => (
                <div key={s.l} className="px-4 py-5 sm:py-6 text-center">
                  <dt className="sr-only">{s.l}</dt>
                  <dd className="font-display text-3xl sm:text-4xl font-black tracking-tight text-primary tabular-nums">
                    {s.v}
                  </dd>
                  <p aria-hidden="true" className="text-xs font-bold text-[#1F1A17] mt-1">{s.l}</p>
                  <p aria-hidden="true" className="text-[10px] text-[#6F655C] font-medium">{s.sub}</p>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ───────────────────────── 3. MARQUEE ───────────────────────── */}
        <div
          aria-hidden="true"
          className="lp-marquee bg-[#181210] text-white overflow-hidden border-y border-white/10"
        >
          <div className="lp-marquee-track flex items-center gap-10 py-4 whitespace-nowrap">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((m, i) => (
              <span key={i} className="flex items-center gap-10 text-xs sm:text-sm font-bold tracking-wide">
                {m}
                <span className="text-accent">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ───────────────────────── 4. BENTO GRID ───────────────────────── */}
        <BentoGrid />

        {/* ───────────────────────── 5. PRODUCT TOUR ───────────────────────── */}
        <ProductTour />

        {/* ───────────────────────── 6. INTERACTIVE DEMOS ───────────────────────── */}
        <InteractiveDemosHub />

        {/* ───────────────────────── 7. WHY PUSH BEATS WHATSAPP ───────────────────────── */}
        <ComparisonSection />

        {/* ───────────────────────── 8. HOW IT WORKS ───────────────────────── */}
        <HowItWorksSection />

        {/* ───────────────────────── 9. SCREENSHOTS GALLERY ───────────────────────── */}
        <ScreenshotsGallery />

        {/* ───────────────────────── 10. SOCIAL PROOF / FOUNDER NOTE ───────────────────────── */}
        <TestimonialsSection />

        {/* ───────────────────────── 11. PRICING ───────────────────────── */}
        <PricingSection />

        {/* ───────────────────────── 12. FAQ ───────────────────────── */}
        <FaqSection />

        {/* ───────────────────────── 13. FINAL CTA & FOOTER ───────────────────────── */}
        <CtaFooter />
      </main>
    </div>
  );
}
