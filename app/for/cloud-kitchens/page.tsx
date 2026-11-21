import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Flame, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Cloud Kitchen & Takeaway Counter POS Software | Cryemic",
  description:
    "0% commission counter POS and customer remarketing platform for Indian cloud kitchens and QSR outlets. Eliminate aggregator dependency with direct takeaway ordering and lock-screen Web Push.",
  alternates: {
    canonical: "/for/cloud-kitchens",
  },
  openGraph: {
    title: "Cryemic for Indian Cloud Kitchens & Takeaway Counters",
    description:
      "Direct takeaway orders, 0% commission UPI settlement, and lock-screen Web Push alerts for cloud kitchens.",
    url: `${APP_CONFIG.baseUrl}/for/cloud-kitchens`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const CLOUD_KITCHEN_FAQS = [
  {
    question: "How can cloud kitchens build a direct customer base without aggregators?",
    answer:
      "Cloud kitchens place QR stickers on takeaway parcels inviting diners to scan for discounts and free treats on their next direct order. When guests scan, they subscribe to Web Push in 1 tap, allowing the kitchen to remarket directly for ₹0.",
  },
  {
    question: "How does takeaway order creation work on Cryemic?",
    answer:
      "Cashiers select 'Takeaway' on the POS screen, key in items, and print a thermal KOT in under 5 seconds. The ticket routes to the KDS board marked with a takeaway parcel badge.",
  },
];

export default function ForCloudKitchensPage() {
  const breadcrumbItems = [
    { name: "Solutions", href: "/for" },
    { name: "Cloud Kitchens", href: "/for/cloud-kitchens" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/for/cloud-kitchens`),
          buildFaqPageSchema(CLOUD_KITCHEN_FAQS, `${APP_CONFIG.baseUrl}/for/cloud-kitchens`),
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
                Register Kitchen
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Cloud Kitchens &amp; Takeaway Counters
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Direct Takeaway POS &amp; Remarketing for Indian Cloud Kitchens
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Purpose-Built to Reclaim Customer Margin
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Cloud Kitchen Solution TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic helps Indian cloud kitchens and QSR outlets escape 25% aggregator commission traps by providing <strong>0% commission direct takeaway POS</strong>, dynamic UPI settlement, and zero-fee Web Push remarketing to convert one-time parcel diners into direct repeat customers.
            </p>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Cloud Kitchen Highlights
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                0% Commission Direct Takeaway
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Take walk-in, phone, or parcel orders with zero percentage deductions on food sales.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Packaging QR Subscriber Flywheel
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Stick QR coupons on delivery bags to convert aggregator diners into direct push notification subscribers.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                High-Volume Kitchen Display
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Audio chimes and real-time kanban tickets keep preparation teams synchronized during peak dinner spikes.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Ingredient &amp; Packaging Inventory
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Automatically track packaging boxes, containers, and raw food ingredients on order settlement.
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
            {CLOUD_KITCHEN_FAQS.map((faq, idx) => (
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
            Build direct diner relationships for your cloud kitchen
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Flat ₹499/month. Zero commissions, zero hardware leases.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Kitchen Station (₹499/mo)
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