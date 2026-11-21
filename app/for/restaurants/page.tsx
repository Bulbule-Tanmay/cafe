import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Utensils, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Casual Dining & Bistro POS with Table QR Ordering | Cryemic",
  description:
    "Complete restaurant management system for Indian casual dining outlets and bistros. Table QR ordering, kitchen display screens, 50/50 CGST & SGST billing, and lock-screen Web Push marketing.",
  alternates: {
    canonical: "/for/restaurants",
  },
  openGraph: {
    title: "Cryemic for Casual Dining Restaurants & Bistros in India",
    description:
      "Dine-in table QR ordering, real-time KDS, statutory GST billing, and direct-to-bank UPI settlement.",
    url: `${APP_CONFIG.baseUrl}/for/restaurants`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const RESTAURANTS_FAQS = [
  {
    question: "Can guests order multiple rounds of food from their table QR?",
    answer:
      "Yes. Diners can scan the QR code to order appetizers, order main courses later, and add beverages or desserts at any point during their meal. All items combine onto a single unified table bill.",
  },
  {
    question: "How does waiter assistance work with QR ordering?",
    answer:
      "Diners can tap 'Call Waiter' or 'Request Bill' directly on their mobile menu screen. The counter POS and KDS board alert servers with audio chimes and table location badges.",
  },
];

export default function ForRestaurantsPage() {
  const breadcrumbItems = [
    { name: "Solutions", href: "/for" },
    { name: "Casual Dining & Bistros", href: "/for/restaurants" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/for/restaurants`),
          buildFaqPageSchema(RESTAURANTS_FAQS, `${APP_CONFIG.baseUrl}/for/restaurants`),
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
                Register Restaurant
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Casual Dining &amp; Bistros
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Complete Dine-In Operations &amp; QR Ordering for Indian Restaurants
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Built for Fast Turnover &amp; Accurate Billing
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Restaurant Solution TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic powers casual dining restaurants with <strong>frictionless tabletop QR ordering</strong>, multi-course ticket tracking on kitchen display screens (KDS), statutory 50/50 CGST &amp; SGST invoicing, and zero-fee Web Push remarketing to turn occasional diners into regular guests.
            </p>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Dine-In Management Highlights
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Multi-Course Table Ordering
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Guests add starters, drinks, and main courses throughout their meal. All rounds merge seamlessly onto the table bill.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Real-Time Kitchen Display (KDS)
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Two-tone audio chimes and clear stage progression (Pending, Preparing, Ready, Served) eliminate lost paper tickets.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Statutory 50/50 GST Invoicing
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Automated 2.5% CGST and 2.5% SGST calculation, rupee round-off, sequential FY invoice numbers, and 80mm thermal receipts.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Dynamic UPI QR on Receipts
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Customers scan and settle in seconds via GPay, PhonePe, or Paytm with 0% platform commission cuts.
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
            {RESTAURANTS_FAQS.map((faq, idx) => (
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
            Modernize your restaurant dining room
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Full table QR ordering, KDS, GST billing, and Web Push for ₹499/month flat.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Restaurant (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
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