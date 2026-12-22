import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { SiteHeader } from "@/features/marketing/components/landing/site-header";
import { HeroMascot } from "@/features/marketing/components/landing/hero-mascot";
import { HeroDeviceComposition } from "@/features/marketing/components/landing/hero-device-composition";
import { AnimatedStats } from "@/features/marketing/components/landing/animated-stats";
import { ProblemsSection } from "@/features/marketing/components/landing/problems-section";
import { ProcessRailSection } from "@/features/marketing/components/landing/process-rail-section";
import { ProductTour } from "@/features/marketing/components/landing/product-tour";
import { InteractiveDemosHub } from "@/features/marketing/components/landing/interactive-demos-hub";
import { ComparisonSection } from "@/features/marketing/components/landing/comparison-section";
import { AboutProofSection } from "@/features/marketing/components/landing/about-proof-section";
import { ScreenshotsGallery } from "@/features/marketing/components/landing/screenshots-gallery";
import { TestimonialsSection } from "@/features/marketing/components/landing/testimonials-section";
import { PricingSection } from "@/features/marketing/components/landing/pricing-section";
import { FaqSection } from "@/features/marketing/components/landing/faq-section";
import { CtaFooter } from "@/features/marketing/components/landing/cta-footer";
import { PageExtras } from "@/features/marketing/components/landing/page-extras";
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
  "Table QR ordering (zero app install)",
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
        "Problems",
        "Process",
        "Product Tour",
        "Live Demos",
        "Push vs WhatsApp",
        "Why Cryemic",
        "Screenshots",
        "Pricing",
        "FAQ",
      ],
      url: [
        "#problems",
        "#process",
        "#tour",
        "#demo",
        "#comparison",
        "#about",
        "#gallery",
        "#pricing",
        "#faq",
      ].map((u) => `${base}/${u}`),
    },
    buildHowToSchema({
      name: "How to run your café and broadcast to regulars with Cryemic",
      description:
        "Manage table QR ordering, kitchen display, 50/50 GST billing and broadcast lock-screen offers for ₹0 per message.",
      url: `${base}/#process`,
      totalTime: "PT5M",
      steps: HOW_TO_STEPS.map((s) => ({ name: s.name, text: s.text })),
    }),
    buildFaqPageSchema(HOME_FAQS, base),
  ];

  return (
    <div className="relative min-h-screen bg-bg text-ink font-sans selection:bg-brand/30 selection:text-ink overflow-x-clip">
      <JsonLd graph={schemaGraph} />
      <PageExtras />

      <SiteHeader brand={APP_CONFIG.name} />

      <main id="main">
        {/* 1. HERO — Full-viewport flanked headline + animated Cryemic barista mascot */}
        <HeroMascot />

        {/* 1b. TRUST BAR + QUICK STATS + DEVICE OVERVIEW */}
        <section className="py-12 sm:py-16 border-b border-rule bg-white">
          <div className="mp-container space-y-10">
            <AnimatedStats />

            <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center pt-4">
              <div className="lg:col-span-6 space-y-5">
                <p className="mp-eyebrow">One flat ₹499/mo operating system</p>
                <p className="text-[17px] sm:text-[21px] font-medium text-ink leading-[1.45]">
                  Table QR ordering, live kitchen display, statutory 50/50 GST billing, dynamic UPI QR, and lock-screen Web Push marketing for{" "}
                  <strong className="text-brand-deep">₹0 per message.</strong>
                </p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] font-semibold text-ink-soft">
                  {[
                    "₹0 per push message",
                    "0% order commission",
                    "Ready in under 5 minutes",
                    "No app install for diners",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-brand-text shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
                <aside
                  aria-label="Direct answer overview"
                  className="max-w-xl rounded-r-[12px] border-l-2 border-brand bg-wash/75 p-4 sm:p-5 text-xs sm:text-[13px] leading-relaxed text-ink-soft"
                >
                  <strong className="text-brand-deep uppercase tracking-[0.06em] text-[10.5px] block mb-1">
                    TL;DR · Complete Café OS
                  </strong>
                  <strong className="text-ink">Cryemic</strong> replaces separate POS, QR menu, KDS, GST billing, and WhatsApp marketing tools with one ₹499/month platform—0% commission on direct UPI payments and unlimited Web Push broadcasts.
                </aside>
              </div>
              <div className="lg:col-span-6">
                <HeroDeviceComposition />
              </div>
            </div>
          </div>
        </section>

        {/* 2. CAPABILITY MARQUEE */}
        <div
          aria-hidden="true"
          className="lp-marquee bg-ink text-white overflow-hidden border-y border-ink"
        >
          <div className="lp-marquee-track flex items-center gap-10 py-3.5 whitespace-nowrap">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((m, i) => (
              <span
                key={i}
                className="flex items-center gap-10 text-xs sm:text-[13px] font-bold tracking-wide"
              >
                {m}
                <span className="text-brand">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* 3. PROBLEMS — MobPie sticky 5fr/7fr staggered 01-04 cards */}
        <ProblemsSection />

        {/* 4. PROCESS — MobPie 01-04 scroll-driven timeline rail */}
        <ProcessRailSection />

        {/* 5. PRODUCT TOUR — alternating 7fr/4fr & 4fr/7fr real screenshots */}
        <ProductTour />

        {/* 6. INTERACTIVE DEMOS — test kitchen */}
        <InteractiveDemosHub />

        {/* 7. COMPARISON — Push vs WhatsApp */}
        <ComparisonSection />

        {/* 8. ABOUT / WHY CRYEMIC — 3-col proof stage */}
        <AboutProofSection />

        {/* 9. GALLERY — #0d140b lightbox viewer */}
        <ScreenshotsGallery />

        {/* 10. PRICING — Interactive thermal receipt with serrated tear-off edge */}
        <PricingSection />

        {/* 11. FOUNDING PROGRAM / HONESTY NOTE */}
        <TestimonialsSection />

        {/* 12. FAQ */}
        <FaqSection />

        {/* 13. CONTACT PANEL & FOOTER */}
        <CtaFooter />
      </main>
    </div>
  );
}
