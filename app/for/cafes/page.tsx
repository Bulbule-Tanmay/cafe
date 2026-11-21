import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Coffee, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "POS, QR Ordering & Web Push for Specialty Cafés | Cryemic",
  description:
    "Tailored operating system for Indian specialty coffee shops and roasters. Table QR ordering with milk modifiers, barista KDS screen, rainy day Web Push alerts, and 50/50 GST billing.",
  alternates: {
    canonical: "/for/cafes",
  },
  openGraph: {
    title: "Cryemic for Specialty Indian Cafés & Coffee Roasters",
    description:
      "Frictionless QR menus with custom espresso modifiers and lock-screen Web Push offers.",
    url: `${APP_CONFIG.baseUrl}/for/cafes`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const CAFES_FAQS = [
  {
    question: "How does Cryemic handle coffee modifiers like alternative milks and syrups?",
    answer:
      "Cryemic supports structured modifier groups with price add-ons (e.g., Oat Milk +₹45, Extra Espresso Shot +₹35, Hazelnut Syrup +₹30). Diners customize their beverages seamlessly on the mobile QR menu.",
  },
  {
    question: "How can cafés trigger rainy day coffee promotions?",
    answer:
      "When monsoons or sudden downpours hit, café managers can compose and broadcast a warm drink offer (e.g., 'Free cinnamon cookie with any manual brew') in under 30 seconds directly to subscribers' phone lock-screens for ₹0.",
  },
  {
    question: "Can baristas manage drink queues on a separate screen from the food kitchen?",
    answer:
      "Yes. The KDS board can be filtered by category or station, allowing the barista counter to focus exclusively on espresso tickets while the kitchen manages warm snacks.",
  },
];

export default function ForCafesPage() {
  const breadcrumbItems = [
    { name: "Solutions", href: "/for" },
    { name: "Specialty Cafés", href: "/for/cafes" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/for/cafes`),
          buildFaqPageSchema(CAFES_FAQS, `${APP_CONFIG.baseUrl}/for/cafes`),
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
            <Link href="/for" className="text-[#B8402A] font-bold">Solutions</Link>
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
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            For Coffee Roasters &amp; Independent Cafés
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            The Growth Operating System for Independent Indian Cafés
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Built in Bengaluru for Coffee Creators
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Café Solution TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic helps specialty coffee shops streamline busy morning rushes with tabletop QR ordering, manage complex beverage modifiers (oat/almond milk, temperature, roast profiles), and broadcast <strong>rainy day and quiet hour offers directly to diners&apos; phone lock-screens for ₹0</strong>.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How do specialty cafés solve morning rush bottlenecks with Cryemic?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Customers scan tabletop or counter tent QRs to place their custom brew orders immediately, bypassing queue lines. Baristas receive orders with exact modifier notes on a digital KDS screen with audio chimes.
            </p>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Café Operating Capabilities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Custom Milk &amp; Bean Modifiers
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Seamlessly configure oat, almond, soy, extra shots, single-origin roasts, and temperature options with automatic price updates.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Rainy Day Broadcasts
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Send lock-screen notifications for hot brew deals when rain hits your city for ₹0 per message.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                50/50 CGST &amp; SGST Invoicing
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Automated 5% restaurant GST billing, round-off, and fiscal-year sequential tax invoice printing on 80mm thermal paper.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Dynamic Bharat UPI QR Codes
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Exact-amount QR codes on guest checks. Diners pay in 3 seconds via GPay or PhonePe with 0% commission.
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
            {CAFES_FAQS.map((faq, idx) => (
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
            Launch your café station in under 5 minutes
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Test the diner experience on our Indiranagar demo café, Cafe Mocha.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/cafe-mocha" target="_blank">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                View Demo Menu (/cafe-mocha)
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}