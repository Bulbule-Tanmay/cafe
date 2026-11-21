import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, MapPin, Coffee, CloudRain, Zap, HelpCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import {
  JsonLd,
  buildOrganizationSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Café POS & Table QR Ordering in Bengaluru (Indiranagar & Koramangala) | Cryemic",
  description:
    "Tailored café technology for Bengaluru's specialty coffee roasteries. Rainy day Web Push alerts for sudden afternoon showers, high-turnover table QR ordering, and Karnataka SGST compliance.",
  alternates: {
    canonical: "/cities/bengaluru",
  },
  openGraph: {
    title: "Cryemic for Bengaluru Specialty Cafés & Roasters",
    description:
      "Built in Indiranagar for Bengaluru's specialty coffee roasteries and artisan cafés.",
    url: `${APP_CONFIG.baseUrl}/cities/bengaluru`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const BENGALURU_FAQS = [
  {
    question: "Why is Web Push particularly effective in Bengaluru cafés?",
    answer:
      "Bengaluru has the highest concentration of tech professionals and iOS mobile users in India (estimated >35% in tech hubs like Indiranagar and Koramangala). Diners readily save café menus to their Safari Home Screen and respond enthusiastically to lock-screen rainy afternoon coffee deals.",
  },
  {
    question: "How does Karnataka SGST apply to café dining bills?",
    answer:
      "Under Karnataka State GST rules, restaurant dining carries 2.5% SGST paired with 2.5% CGST (total 5% without ITC). Cryemic formats receipts specifically for Karnataka Commercial Taxes compliance.",
  },
  {
    question: "Can I see a live demonstration of a Bengaluru café menu?",
    answer:
      "Yes. Our sample demo restaurant, Cafe Mocha (Indiranagar, Bengaluru), is live at /cafe-mocha with realistic artisanal coffee, sourdough sandwiches, and pastry pricing.",
  },
];

export default function BengaluruCityPage() {
  const breadcrumbItems = [
    { name: "Cities", href: "/cities" },
    { name: "Bengaluru", href: "/cities/bengaluru" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/cities/bengaluru`),
          buildFaqPageSchema(BENGALURU_FAQS, `${APP_CONFIG.baseUrl}/cities/bengaluru`),
        ]}
      />

      <header className="border-b border-[#E7DFD3] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8402A] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#1F1A17]">
              {APP_CONFIG.name}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6F655C]">
            <Link href="/" className="hover:text-[#1F1A17]">Home</Link>
            <Link href="/pricing" className="hover:text-[#1F1A17]">Pricing</Link>
            <Link href="/features" className="hover:text-[#1F1A17]">Features</Link>
            <Link href="/tools" className="hover:text-[#1F1A17]">Tools</Link>
            <Link href="/glossary" className="hover:text-[#1F1A17]">Glossary</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">Staff Login</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <MapPin className="w-3.5 h-3.5" />
            <span>Bengaluru Coffee Roaster &amp; F&amp;B Operating Guide</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Specialty Café POS &amp; Table QR Ordering in Bengaluru
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Engineered in Indiranagar, Bengaluru
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Bengaluru Local Market Summary</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Bengaluru is India&apos;s specialty coffee capital, with dense café clusters across Indiranagar 100 Feet Road, Koramangala 4th Block, Church Street, and HSR Layout. Cryemic addresses two distinct Bengaluru operational dynamics: <strong>sudden afternoon monsoon showers</strong> that empty outdoor patios, and a tech-literate customer base that demands <strong>seamless mobile QR ordering</strong> without downloading bloated apps.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How do Bengaluru coffee shops turn sudden afternoon rain into packed tables?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> During Bengaluru&apos;s frequent 3 PM showers, footfall temporarily stalls. With Cryemic, café managers broadcast an automated &quot;Pouring Outside? Hot Chocolate &amp; Brownie Deal&quot; alert directly to nearby subscribers&apos; phone lock-screens for ₹0 per message.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              Because nearby tech workers and students receive the alert directly on their lock-screens without checking promotional email folders or wading through WhatsApp clutter, response times average under 18 minutes.
            </p>
          </div>
        </section>

        {/* Local Nuances */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Tailored for Bengaluru Countertops
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                iOS Safari PWA Optimization
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Over 35% of patrons in Indiranagar and Koramangala use iPhones. Cryemic natively guides diners to add menus to their Home Screen for native push notifications.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Karnataka SGST (2.5%) Compliance
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Automated 5% GST split (2.5% CGST + 2.5% Karnataka SGST) with sequential fiscal year numbering compliant with state tax guidelines.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                0% Commission Direct UPI
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Bengaluru is India&apos;s highest UPI adoption market. Dynamic QR receipts let diners scan and pay in 3 seconds directly into your bank.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Local Indiranagar Support
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Our core engineering and onboarding team is based right here on 100 Feet Road, Indiranagar, providing direct WhatsApp and in-person café assistance.
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {BENGALURU_FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-[#E7DFD3] space-y-2 shadow-xs">
                <h3 className="text-sm font-bold text-[#1F1A17] flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-[#B8402A] shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs text-[#554D47] leading-relaxed pl-6">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white p-8 rounded-3xl border border-[#E7DFD3] text-center space-y-4 shadow-xs">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Test the live Bengaluru diner experience
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Browse our Indiranagar demo café, Cafe Mocha, with live menu dishes and dynamic UPI payment simulation.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/cafe-mocha" target="_blank">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                View Cafe Mocha Menu (/cafe-mocha)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Register Your Bengaluru Café
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made with love in Bengaluru, India.
        </div>
      </footer>
    </div>
  );
}