import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Calculator, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { WhatsAppPushCalculatorClient } from "@/features/tools/components/whatsapp-push-calculator-client";
import {
  JsonLd,
  buildOrganizationSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "WhatsApp vs Web Push Cost Calculator for Indian Cafés | Cryemic",
  description:
    "Calculate monthly marketing savings switching from Meta WhatsApp Business API (₹0.75-₹0.90/msg) to Cryemic lock-screen Web Push (₹0/msg) for your café regulars.",
  alternates: {
    canonical: "/tools/whatsapp-vs-push-calculator",
  },
  openGraph: {
    title: "WhatsApp vs. Web Push Marketing ROI Calculator | Cryemic",
    description:
      "See how much your Indian café or bakery saves each month by replacing paid WhatsApp marketing broadcasts with zero-fee Web Push notifications.",
    url: `${APP_CONFIG.baseUrl}/tools/whatsapp-vs-push-calculator`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const CALCULATOR_FAQS = [
  {
    question: "How is WhatsApp Business marketing cost calculated in India?",
    answer:
      "Meta charges between ₹0.75 and ₹0.90 per marketing conversation in India as of 2026, plus third-party Business Solution Provider (BSP) markup. A café sending 4 broadcasts a month to 5,000 customers incurs 20,000 messages, costing ₹15,000 to ₹18,000 every single month.",
  },
  {
    question: "Why is Web Push ₹0 per message?",
    answer:
      "Web Push operates on open W3C browser push protocols managed directly between your server and the diner's browser (Safari, Chrome). There are no cellular carrier tolls or Meta surcharges. Cryemic includes unlimited broadcasts in the flat ₹499/mo plan.",
  },
  {
    question: "Do diners receive push notifications when their phone is locked?",
    answer:
      "Yes. On both Android and iOS 16.4+ (Apple Safari Home Screen Web Apps), Web Push alerts appear directly on the phone lock-screen and in the notification shade, complete with headline, offer description, and one-tap menu link.",
  },
];

export default function WhatsAppPushCalculatorPage() {
  const breadcrumbItems = [
    { name: "Tools", href: "/tools" },
    { name: "WhatsApp vs Push Calculator", href: "/tools/whatsapp-vs-push-calculator" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/tools/whatsapp-vs-push-calculator`),
          buildFaqPageSchema(CALCULATOR_FAQS, `${APP_CONFIG.baseUrl}/tools/whatsapp-vs-push-calculator`),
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
            <Calculator className="w-3.5 h-3.5" />
            <span>Interactive ROI Model · Verified 2026 Meta Rates</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
            WhatsApp Marketing vs. Web Push Cost Calculator
          </h1>

          <p className="text-sm text-[#554D47] leading-relaxed">
            Meta charges ₹0.75 to ₹0.90 per marketing message in India. Estimate your café&apos;s annual savings when switching from WhatsApp Business API broadcasts to Cryemic&apos;s ₹0/message Web Push channel.
          </p>
        </section>

        {/* Client Interactive Calculator */}
        <WhatsAppPushCalculatorClient />

        {/* Educational Breakdown */}
        <section className="bg-white p-8 rounded-3xl border border-[#E7DFD3] shadow-xs space-y-4 text-xs text-[#554D47] leading-relaxed">
          <h2 className="font-display text-xl font-bold text-[#1F1A17]">
            Understanding WhatsApp Marketing Unit Economics in India
          </h2>
          <p>
            When an Indian café sends marketing broadcasts through the official WhatsApp Business Platform, charges are billed per message sent using a marketing template (Meta replaced conversation-based pricing with per-message pricing on July 1, 2025). The calculator uses an approximate figure; Meta revises India rates from time to time, so confirm the current rate on Meta&apos;s rate card. Third-party software providers (BSPs) may add their own markup per message.
          </p>
          <p>
            For a growing café with 5,000 opt-in customer numbers broadcasting twice a week (8 campaigns monthly), the bill totals 40,000 message deliveries, equivalent to <strong>₹32,000 to ₹38,000 per month</strong> in marketing fees alone.
          </p>
          <p>
            With Cryemic, diners subscribe to Web Push when scanning the table QR menu. Messages are broadcast over standard W3C browser push protocols for <strong>₹0 per message</strong>, backed by our predictable flat ₹499/month software subscription.
          </p>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {CALCULATOR_FAQS.map((faq, idx) => (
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
        <section className="text-center space-y-4 bg-white p-8 rounded-3xl border border-[#E7DFD3] shadow-xs">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Stop paying per message. Start owning your regulars.
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Unlimited Web Push campaigns, QR table ordering, and GST billing for ₹499/month flat.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Your Café Station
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