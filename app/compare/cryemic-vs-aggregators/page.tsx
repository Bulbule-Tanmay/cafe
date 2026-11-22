import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Scale, CheckCircle2, XCircle, Zap, HelpCircle } from "lucide-react";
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
  title: "Cryemic 0% Commission POS vs Food Delivery Aggregators | Cryemic",
  description:
    "Factual unit economics comparison: Why Indian cafés lose 20%-30% margin on food aggregator platforms, and how Cryemic table QR ordering and lock-screen Web Push protect café profitability.",
  alternates: {
    canonical: "/compare/cryemic-vs-aggregators",
  },
  openGraph: {
    title: "Cryemic 0% Commission vs Food Aggregators | Cryemic",
    description:
      "Keep 100% of diner bill totals vs losing 25% on delivery aggregator commissions.",
    url: `${APP_CONFIG.baseUrl}/compare/cryemic-vs-aggregators`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const AGGREGATOR_FAQS = [
  {
    question: "What commission percentage do food delivery aggregators charge in India?",
    answer:
      "Major food delivery aggregators in India typically charge between 18% and 28% of total order value in commissions, plus delivery access fees, payment gateway cuts, and mandatory ad spend to maintain search placement.",
  },
  {
    question: "Do delivery aggregators share customer data with the restaurant?",
    answer:
      "No. Food aggregators mask customer phone numbers and retain ownership of the diner database. Restaurants cannot directly contact or re-market to their own customers. With Cryemic, customer subscriber lists belong 100% to the café.",
  },
  {
    question: "How does 0% commission dynamic UPI QR settlement work?",
    answer:
      "When diners order on Cryemic, payments settle directly between the diner's UPI app (GPay, PhonePe, Paytm) and the restaurant's bank account with zero platform commission or intermediary escrow holding.",
  },
];

export default function CryemicVsAggregatorsPage() {
  const breadcrumbItems = [
    { name: "Compare", href: "/compare" },
    { name: "Cryemic vs Aggregators", href: "/compare/cryemic-vs-aggregators" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans overflow-x-clip">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/compare/cryemic-vs-aggregators`),
          buildFaqPageSchema(AGGREGATOR_FAQS, `${APP_CONFIG.baseUrl}/compare/cryemic-vs-aggregators`),
        ]}
      />

      <header className="border-b border-[#E7DFD3] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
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
            <Link href="/compare" className="text-[#B8402A] font-bold">Compare</Link>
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

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 sm:space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Unit Economics &amp; Margin Protection
          </Badge>
          <h1 className="font-display text-2xl min-[360px]:text-3xl sm:text-4xl md:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight break-words">
            Cryemic 0% Commission POS vs. Food Delivery Aggregators
          </h1>
          <p className="text-sm text-[#6F655C]">
            Commission rates vary by platform and contract, so confirm current figures with each aggregator.
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Comparison TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Food delivery aggregators take <strong>20% to 28% of gross revenue</strong> on every dish while retaining diner contact data. Cryemic charges <strong>0% commission</strong> on food sales and provides direct table QR ordering and lock-screen Web Push marketing for a flat ₹499/month, keeping 100% of diner margin inside the restaurant.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How does 0% commission direct ordering protect independent café profitability?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Aggregator commissions are often a large share of each order. For a café with thin margins, that commission can wipe out the profit on a sale. Direct table QR ordering preserves the entire gross margin.
            </p>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Model Comparison
          </h2>

          <div className="overflow-x-auto bg-white rounded-2xl border border-[#E7DFD3] shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E7DFD3] bg-[#FAF7F2]">
                  <th className="p-4 font-bold text-[#1F1A17]">Dimension</th>
                  <th className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">Cryemic Direct Platform</th>
                  <th className="p-4 font-bold text-[#1F1A17]">Third-Party Food Aggregators</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DFD3] text-[#554D47]">
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Order Commission</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">0% (Keep 100% of sales)</td>
                  <td className="p-4 text-rose-700 font-bold">18% – 28% commission cut</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Customer Data Ownership</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">100% owned by café (DPDP RLS)</td>
                  <td className="p-4">Customer data masked and retained</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Payment Settlement</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">Instant direct to bank (Dynamic UPI)</td>
                  <td className="p-4">Weekly or bi-weekly delayed payouts</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Direct Remarketing</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">₹0 Web Push to phone lock-screens</td>
                  <td className="p-4">Must buy in-app ads to reach diners</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {AGGREGATOR_FAQS.map((faq, idx) => (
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
            Take back control of your food margins
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Flat ₹499/month for table QR ordering, GST billing, and lock-screen Web Push.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}