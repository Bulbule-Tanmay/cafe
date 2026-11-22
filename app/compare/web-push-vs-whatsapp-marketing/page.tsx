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
  title: "Web Push vs WhatsApp Marketing for Cafés in India (2026 Breakdown) | Cryemic",
  description:
    "Factual cost and delivery comparison: Web Push notifications vs WhatsApp Business API for Indian cafés. ₹0/msg vs ₹0.75-₹0.90/msg, ban risks, iOS Safari support, and ROI.",
  alternates: {
    canonical: "/compare/web-push-vs-whatsapp-marketing",
  },
  openGraph: {
    title: "Web Push vs WhatsApp Marketing for Indian Cafés | Cryemic",
    description:
      "Compare costs, ban risks, template approvals, and conversion between Web Push and WhatsApp Business in India.",
    url: `${APP_CONFIG.baseUrl}/compare/web-push-vs-whatsapp-marketing`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const COMPARE_FAQS = [
  {
    question: "Why do Indian cafés get banned on WhatsApp Business?",
    answer:
      "Meta monitors phone number quality ratings based on customer block and report rates. If diners flag promotional broadcasts as spam, Meta automatically downgrades the number tier and bans the account permanently, losing all customer contacts.",
  },
  {
    question: "Can Web Push notifications be banned like WhatsApp?",
    answer:
      "No. Web Push is an open W3C web standard operating over HTTPS directly between the café's server and the user's browser. There is no central aggregator or private corporate gatekeeper that can suspend your domain or phone number.",
  },
  {
    question: "How much does sending 10,000 marketing messages cost on WhatsApp vs Push?",
    answer:
      "In India (2026 Meta rates), 10,000 WhatsApp marketing conversations cost between ₹7,500 and ₹9,000 including typical BSP platform fees. With Cryemic, 10,000 Web Push notifications cost ₹0, as unlimited broadcasts are covered by the ₹499/month flat subscription.",
  },
];

export default function WebPushVsWhatsAppPage() {
  const breadcrumbItems = [
    { name: "Compare", href: "/compare" },
    { name: "Web Push vs WhatsApp", href: "/compare/web-push-vs-whatsapp-marketing" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans overflow-x-clip">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/compare/web-push-vs-whatsapp-marketing`),
          buildFaqPageSchema(COMPARE_FAQS, `${APP_CONFIG.baseUrl}/compare/web-push-vs-whatsapp-marketing`),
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
            Marketing Channel Analysis · India 2026
          </Badge>
          <h1 className="font-display text-2xl min-[360px]:text-3xl sm:text-4xl md:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight break-words">
            Web Push vs. WhatsApp Marketing for Indian Cafés
          </h1>
          <p className="text-sm text-[#6F655C]">
            Sources: Meta Business rate cards &amp; W3C Push standards. Rates change, so confirm current figures.
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Comparison TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              While WhatsApp offers high open rates, its per-message charges in India (₹0.75–₹0.90/msg) and aggressive spam banning policies make high-volume customer remarketing prohibitively expensive and risky for cafés. <strong>Web Push delivers notifications directly to diner mobile lock-screens for ₹0 per message</strong> with zero risk of phone number bans.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Why are Indian cafés shifting from WhatsApp broadcasts to Web Push?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Cost and account security. Sending weekly WhatsApp promotional messages to a 5,000-diner list costs over ₹15,000 monthly, and a single spam complaint spike can ban the restaurant&apos;s business phone number. Web Push offers lock-screen delivery for ₹0 per message with no ban risk.
            </p>
          </div>
        </section>

        {/* Detailed Side-by-Side Comparison */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Side-by-Side Operational Comparison
          </h2>

          <div className="overflow-x-auto bg-white rounded-2xl border border-[#E7DFD3] shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E7DFD3] bg-[#FAF7F2]">
                  <th className="p-4 font-bold text-[#1F1A17]">Feature</th>
                  <th className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">Cryemic Web Push</th>
                  <th className="p-4 font-bold text-[#1F1A17]">WhatsApp Business API</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DFD3] text-[#554D47]">
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Cost per 1,000 Messages</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">₹0 (Included in ₹499/mo)</td>
                  <td className="p-4">₹750 – ₹900 (Meta marketing fees)</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Monthly Cost (5k list, 4x/mo)</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">₹499 flat</td>
                  <td className="p-4 text-rose-700 font-bold">₹15,000 – ₹18,000/month</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Template Pre-Approval</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">None (Send in 10 seconds)</td>
                  <td className="p-4">Mandatory Meta 24h approval review</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Account Ban / Blacklist Risk</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">Zero (Open W3C standard)</td>
                  <td className="p-4 text-rose-700 font-bold">High (Quality rating degrades on spam)</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Delivery Screen</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">Mobile Lock-Screen &amp; Shade</td>
                  <td className="p-4">WhatsApp chat inbox with friends</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-[#1F1A17]">Sales Attribution</td>
                  <td className="p-4 font-bold text-[#B8402A] bg-[#B8402A]/5">Exact ₹ order tracking (24h)</td>
                  <td className="p-4">Untracked unless manual coupon</td>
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
            {COMPARE_FAQS.map((faq, idx) => (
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
            Calculate your exact savings with Cryemic
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Switch from costly WhatsApp messaging to zero-fee Web Push for ₹499/month flat.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/tools/whatsapp-vs-push-calculator">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Launch ROI Calculator
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Register Your Café Station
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