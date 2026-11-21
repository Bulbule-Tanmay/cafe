import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Percent, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { GstCalculatorClient } from "@/features/tools/components/gst-calculator-client";
import {
  JsonLd,
  buildOrganizationSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Indian Restaurant GST Bill Calculator (5% & 18% Split) | Cryemic",
  description:
    "Free online restaurant GST calculator for India. Computes 50/50 CGST & SGST splits, discounts, round-off, and final payable customer bill totals according to statutory tax rules.",
  alternates: {
    canonical: "/tools/gst-calculator",
  },
  openGraph: {
    title: "Indian Restaurant GST Calculator | Cryemic",
    description:
      "Accurately calculate 2.5% CGST and 2.5% SGST on café food bills with round-off and discounts.",
    url: `${APP_CONFIG.baseUrl}/tools/gst-calculator`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const GST_FAQS = [
  {
    question: "What is the standard GST rate for standalone restaurants in India?",
    answer:
      "Under Notification No. 11/2017-Central Tax Rate (amended), standalone restaurants (both air-conditioned and non-air-conditioned) levy 5% GST without Input Tax Credit (ITC). This is split equally as 2.5% Central GST (CGST) and 2.5% State GST (SGST).",
  },
  {
    question: "When does an 18% GST rate apply to restaurant dining?",
    answer:
      "Restaurants located inside hotel premises where the declared room tariff is ₹7,500 or more per day levy 18% GST (9% CGST + 9% SGST) with full Input Tax Credit eligibility.",
  },
  {
    question: "How is discount applied before GST on restaurant invoices?",
    answer:
      "Statutory Indian tax regulations require commercial trade discounts to be deducted from the gross item subtotal BEFORE calculating CGST and SGST. Cryemic strictly calculates tax on the discounted taxable value.",
  },
  {
    question: "How does mathematical round-off work on restaurant bills?",
    answer:
      "If the final calculated grand total contains paise, standard Indian commercial accounting rounds to the nearest integer rupee (>= 50 paise rounds up; < 50 paise rounds down). Cryemic records the exact fractional difference in the round_off ledger column.",
  },
];

export default function GstCalculatorPage() {
  const breadcrumbItems = [
    { name: "Tools", href: "/tools" },
    { name: "GST Bill Calculator", href: "/tools/gst-calculator" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/tools/gst-calculator`),
          buildFaqPageSchema(GST_FAQS, `${APP_CONFIG.baseUrl}/tools/gst-calculator`),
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
            <Link href="/tools" className="text-[#B8402A] font-bold">Tools</Link>
            <Link href="/glossary" className="hover:text-[#1F1A17]">Glossary</Link>
            <Link href="/contact" className="hover:text-[#1F1A17]">Contact</Link>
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
            <Percent className="w-3.5 h-3.5" />
            <span>Statutory Indian F&amp;B Tax Model (50/50 CGST &amp; SGST)</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
            Indian Restaurant GST &amp; Bill Breakdown Calculator
          </h1>

          <p className="text-sm text-[#554D47] leading-relaxed">
            Compute the exact CGST, SGST, discount adjustments, and rupee round-off for Indian food orders. Fully aligned with Ministry of Finance GST rules.
          </p>
        </section>

        {/* Client Calculator Component */}
        <GstCalculatorClient />

        {/* Explanatory Tax Rules */}
        <section className="bg-white p-8 rounded-3xl border border-[#E7DFD3] shadow-xs space-y-4 text-xs text-[#554D47] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[#1F1A17]">
            How Indian Restaurant GST Works
          </h2>
          <p>
            For the majority of Indian cafés, bistros, and bakeries, food and beverages are taxed at a flat <strong>5% rate without ITC</strong>. This tax is split into two equal components:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>CGST (Central GST):</strong> 2.5% credited to the Central Government of India.</li>
            <li><strong>SGST (State GST):</strong> 2.5% credited to the respective State / UT Government.</li>
          </ul>
          <p>
            Cryemic&apos;s built-in billing module executes these statutory calculations automatically at POS checkout, ensures round-off to the nearest integer rupee, and generates compliant sequential fiscal year tax invoices.
          </p>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {GST_FAQS.map((faq, idx) => (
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
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}