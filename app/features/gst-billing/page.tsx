import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Receipt, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Statutory Indian GST Billing Software for Cafés & Restaurants | Cryemic",
  description:
    "Compliant 50/50 CGST & SGST restaurant billing software in India. Sequential fiscal-year invoice numbering, discount adjustments, rupee round-off, and 80mm thermal receipt printing.",
  alternates: {
    canonical: "/features/gst-billing",
  },
  openGraph: {
    title: "Statutory Indian Restaurant GST Billing | Cryemic",
    description:
      "Automate 2.5% CGST and 2.5% SGST splits, fiscal-year invoice numbers, and 80mm thermal receipts.",
    url: `${APP_CONFIG.baseUrl}/features/gst-billing`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const GST_FEATURE_FAQS = [
  {
    question: "How does Cryemic split CGST and SGST on restaurant receipts?",
    answer:
      "For standard 5% restaurant GST in India, Cryemic splits the tax equally into 2.5% Central GST (CGST) and 2.5% State GST (SGST) on the taxable subtotal after discounts. Both portions are itemized transparently on thermal and digital bills.",
  },
  {
    question: "How does sequential fiscal-year invoice numbering work?",
    answer:
      "Indian tax law mandates unique, sequential tax invoice numbers per financial year (April 1 to March 31). Cryemic uses atomic database counters (e.g. CR/2627/0001) that automatically reset on April 1 IST, preventing duplicates and audit gaps.",
  },
  {
    question: "Can I export GSTR-1 and GSTR-3B tax reports?",
    answer:
      "Yes. The reports dashboard generates instant CSV and tabular summaries of taxable turnover, CGST collected, SGST collected, and invoice numbers, formatted for your chartered accountant (CA) with formula-injection protection.",
  },
];

export default function GstBillingFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "Indian GST Billing", href: "/features/gst-billing" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/gst-billing`),
          buildFaqPageSchema(GST_FEATURE_FAQS, `${APP_CONFIG.baseUrl}/features/gst-billing`),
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
            <Link href="/features" className="text-[#B8402A] font-bold">Features</Link>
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
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Statutory Indian Taxation
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Indian GST Invoicing &amp; Billing for Restaurants
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Compliant with Ministry of Finance GST Regulations
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Feature TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic automates <strong>50/50 CGST &amp; SGST calculations</strong> (2.5% + 2.5% for 5% dining tax), sequential Indian Financial Year invoice numbering (April 1 to March 31), discount deductions, rupee round-off, and 80mm thermal receipt printing for seamless tax filing.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How does Indian restaurant GST law apply to food dining and takeaway bills?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Standalone restaurants in India are subject to 5% GST without Input Tax Credit (ITC). By law, this tax must be split equally as 2.5% CGST and 2.5% SGST on the taxable amount after discounts, with sequential annual invoice numbering.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              Many legacy POS systems mishandle tax by calculating GST on gross amounts before discounts or rounding paise improperly, creating audit notices during GST annual reconciliation. Cryemic uses deterministic server-side integer paise math to ensure exact compliance.
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Statutory Invoicing Architecture
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Atomic Fiscal Year Numbering
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Bill counters strictly reset at midnight IST on April 1. Concurrency-safe Postgres locks prevent duplicate invoice numbers during peak bill settlement.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Pre-GST Discount Deduction
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Trade discounts (flat ₹ or %) are deducted from gross items first. Tax is assessed only on the resulting net taxable amount.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Rupee Round-Off Accounting
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Fractional paise totals round to the nearest integer rupee. The exact adjustment is logged separately in ledger records.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                80mm Thermal &amp; Digital Receipts
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Prints crisp thermal receipts via browser or sends instant, tamper-evident digital bill links directly over WhatsApp.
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
            {GST_FEATURE_FAQS.map((faq, idx) => (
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
            Automate your café tax invoicing for ₹499/month
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Includes full POS terminal, KDS live screen, and Web Push marketing.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café Station
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/tools/gst-calculator">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Try Free GST Calculator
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