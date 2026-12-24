import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Bell, CheckCircle2, ShieldCheck, HelpCircle, Zap } from "lucide-react";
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
  title: "Web Push Notification Marketing for Cafés (Zero WhatsApp Fees) | Cryemic",
  description:
    "Broadcast promotional offers directly to diner mobile lock-screens for ₹0 per message. Zero WhatsApp fees, zero account bans, iOS 16.4+ Safari support, and real-time rupee revenue attribution.",
  alternates: {
    canonical: "/features/web-push",
  },
  openGraph: {
    title: "Web Push Notification Marketing for Indian Cafés | Cryemic",
    description:
      "Replace expensive WhatsApp marketing with native lock-screen Web Push alerts for ₹0 per message.",
    url: `${APP_CONFIG.baseUrl}/features/web-push`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const WEB_PUSH_FAQS = [
  {
    question: "How do diners opt into Web Push notifications on mobile?",
    answer:
      "When diners browse your café's table QR menu, a polite soft opt-in dialog explains the benefit (e.g., 'Receive rainy-day coffee offers and secret menu deals'). Tapping 'Allow' triggers the browser's native permission grant, securely registering their device token.",
  },
  {
    question: "Does Web Push work on Apple iPhones?",
    answer:
      "Yes. Since iOS 16.4, Apple Safari fully supports W3C Web Push notifications. Diners on iPhones simply tap 'Add to Home Screen' (guided by an in-menu two-step prompt), and receive notifications on their lock-screen just like an App Store app.",
  },
  {
    question: "How does campaign revenue attribution calculate sales?",
    answer:
      "When a subscriber taps your push notification, Cryemic stamps an attribution cookie on their session. Any order placed by that diner within 24 hours is credited to that campaign, allowing café owners to measure exact sales revenue in rupees.",
  },
  {
    question: "What are Quiet Hours and how do they protect my café?",
    answer:
      "Cryemic enforces quiet hours between 10:00 PM and 8:00 AM IST for marketing broadcasts, holding scheduled offers until 8:00 AM IST. Order-ready alerts are exempt and send immediately when food is ready.",
  },
];

export default function WebPushFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "Web Push Marketing", href: "/features/web-push" },
  ];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/web-push`),
          buildFaqPageSchema(WEB_PUSH_FAQS, `${APP_CONFIG.baseUrl}/features/web-push`),
        ]}
      />

      <header className="border-b border-[#d7e3d0] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#167a00] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#0f1a0c]">
              {APP_CONFIG.name}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#3b4836]">
            <Link href="/" className="hover:text-[#0f1a0c]">Home</Link>
            <Link href="/pricing" className="hover:text-[#0f1a0c]">Pricing</Link>
            <Link href="/features" className="text-[#167a00] font-bold">Features</Link>
            <Link href="/tools" className="hover:text-[#0f1a0c]">Tools</Link>
            <Link href="/glossary" className="hover:text-[#0f1a0c]">Glossary</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">Staff Login</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#167a00] hover:bg-[#0f5c00] text-white">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#167a00]/10 text-[#167a00] border-[#167a00]/20">
            Growth Wedge &amp; Retention Engine
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#0f1a0c] tracking-tight leading-tight">
            Lock-Screen Web Push Notifications for Indian Cafés
          </h1>
          <p className="text-sm text-[#3b4836]">
            Last updated: November 21, 2026 · Authored by Cryemic Engineering Team
          </p>

          {/* TL;DR Box */}
          <div className="p-4 rounded-2xl bg-white border border-[#d7e3d0] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#167a00] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Feature TL;DR</span>
            </div>
            <p className="text-[#3b4836] leading-relaxed">
              Cryemic&apos;s Web Push notification engine enables independent cafés to broadcast marketing alerts directly to customer phone lock-screens for <strong>₹0 per message</strong>. Unlike WhatsApp Business API, which costs ₹0.75–₹0.90 per message and carries de-platforming ban risks, Web Push operates over open W3C browser protocols with built-in Quiet Hours and rupee sales attribution.
            </p>
          </div>
        </section>

        {/* Answer-First Section 1 */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            How does Web Push eliminate WhatsApp marketing costs for restaurants?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2">
            <p className="text-xs font-semibold text-[#0f1a0c] leading-relaxed">
              <strong>Direct Answer:</strong> Web Push messages are sent from Cryemic&apos;s server to the browser&apos;s push service (Google, Mozilla, Microsoft, or Apple) using W3C standards, with zero per-message WhatsApp fees. Diners opt in with a tap; on iPhone, Apple requires adding the café to the Home Screen first. Marketing offers go only to diners who explicitly tick offer consent, and dashboards report counts as accepted by the push service.
            </p>
            <p className="text-xs text-[#3b4836] leading-relaxed">
              In India, broadcasting a marketing update to a modest list of 4,000 customers once a week on WhatsApp costs ₹12,000 to ₹14,400 every month. On Cryemic, that same broadcast costs ₹0, as unlimited notifications are included in the flat ₹499/month platform subscription.
            </p>
          </div>
        </section>

        {/* Answer-First Section 2 */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Does Web Push work reliably on Apple iPhones and iPads?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2">
            <p className="text-xs font-semibold text-[#0f1a0c] leading-relaxed">
              <strong>Direct Answer:</strong> Yes. Starting with iOS 16.4 (March 2023), Apple added native Web Push API support to Mobile Safari for web applications saved to the Home Screen.
            </p>
            <p className="text-xs text-[#3b4836] leading-relaxed">
              When an iPhone customer opens your table QR menu, Cryemic displays a clean visual prompt showing how to tap &quot;Add to Home Screen.&quot; Once saved, notifications appear on the iPhone lock-screen, Dynamic Island, and Apple Watch with the exact same badge and sound behavior as an App Store app.
            </p>
          </div>
        </section>

        {/* Key Feature Capabilities */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Core Web Push Marketing Capabilities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Rainy Day &amp; Quiet Hour Triggers
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                When a sudden downpour hits Bangalore or Mumbai, or when Tuesday 3 PM footfall drops, trigger a warm beverage or pastry offer in under 30 seconds.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Diner Audience Segmentation
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Segment your broadcasts by recency (e.g. visited within the last 30 days) or VIP status to reward high-frequency diners with exclusive discounts.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                24-Hour ₹ Revenue Attribution
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Every push click tracks subsequent table orders within 24 hours, displaying exact sales revenue generated in your marketing dashboard.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                DPDP Act 2023 Compliant Consent
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Affirmative opt-in without collecting phone numbers. Guests can unsubscribe in 1 click from their browser settings, maintaining trust.
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {WEB_PUSH_FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-[#d7e3d0] space-y-2 shadow-xs">
                <h3 className="text-sm font-bold text-[#0f1a0c] flex items-start gap-2">
                  <HelpCircle className="w-4 h-4 text-[#167a00] shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs text-[#3b4836] leading-relaxed pl-6">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white p-8 rounded-3xl border border-[#d7e3d0] text-center space-y-4 shadow-xs">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Start building your owned regular customer channel
          </h2>
          <p className="text-xs text-[#3b4836] max-w-md mx-auto">
            Unlimited Web Push marketing campaigns included in the flat ₹499/month Starter plan.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] text-white">
                Register Café (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/tools/whatsapp-vs-push-calculator">
              <Button variant="outline" className="text-xs font-bold border-[#d7e3d0]">
                Calculate Your WhatsApp Savings
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#d7e3d0] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#3b4836]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}