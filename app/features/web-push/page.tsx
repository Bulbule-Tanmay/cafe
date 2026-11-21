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
      "Under Indian hospitality norms, sending late-night marketing creates customer resentment. Cryemic enforces an automated blackout window between 10:00 PM and 8:00 AM IST. Any alert scheduled during this window automatically delays until 8:00 AM.",
  },
];

export default function WebPushFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "Web Push Marketing", href: "/features/web-push" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/web-push`),
          buildFaqPageSchema(WEB_PUSH_FAQS, `${APP_CONFIG.baseUrl}/features/web-push`),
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
            Growth Wedge &amp; Retention Engine
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Lock-Screen Web Push Notifications for Indian Cafés
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Authored by Cryemic Engineering Team
          </p>

          {/* TL;DR Box */}
          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Feature TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic&apos;s Web Push notification engine enables independent cafés to broadcast marketing alerts directly to customer phone lock-screens for <strong>₹0 per message</strong>. Unlike WhatsApp Business API, which costs ₹0.75–₹0.90 per message and carries de-platforming ban risks, Web Push operates over open W3C browser protocols with built-in Quiet Hours and rupee sales attribution.
            </p>
          </div>
        </section>

        {/* Answer-First Section 1 */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How does Web Push eliminate WhatsApp marketing costs for restaurants?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Web Push messages are transmitted directly from the café&apos;s cloud server to the diner&apos;s mobile operating system over W3C push standards, completely bypassing cellular SMS carriers and Meta&apos;s WhatsApp Business API billing gateway.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              In India, broadcasting a marketing update to a modest list of 4,000 customers once a week on WhatsApp costs ₹12,000 to ₹14,400 every month. On Cryemic, that same broadcast costs ₹0, as unlimited notifications are included in the flat ₹499/month platform subscription.
            </p>
          </div>
        </section>

        {/* Answer-First Section 2 */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Does Web Push work reliably on Apple iPhones and iPads?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Yes. Starting with iOS 16.4 (March 2023), Apple added native Web Push API support to Mobile Safari for web applications saved to the Home Screen.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              When an iPhone customer opens your table QR menu, Cryemic displays a clean visual prompt showing how to tap &quot;Add to Home Screen.&quot; Once saved, notifications appear on the iPhone lock-screen, Dynamic Island, and Apple Watch with the exact same badge and sound behavior as an App Store app.
            </p>
          </div>
        </section>

        {/* Key Feature Capabilities */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Core Web Push Marketing Capabilities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Rainy Day &amp; Quiet Hour Triggers
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                When a sudden downpour hits Bangalore or Mumbai, or when Tuesday 3 PM footfall drops, trigger a warm beverage or pastry offer in under 30 seconds.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Diner Audience Segmentation
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Segment your broadcasts by recency (e.g. visited within the last 30 days) or VIP status to reward high-frequency diners with exclusive discounts.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                24-Hour ₹ Revenue Attribution
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Every push click tracks subsequent table orders within 24 hours, displaying exact sales revenue generated in your marketing dashboard.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                DPDP Act 2023 Compliant Consent
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Affirmative opt-in without collecting phone numbers. Guests can unsubscribe in 1 click from their browser settings, maintaining trust.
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
            {WEB_PUSH_FAQS.map((faq, idx) => (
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
            Start building your owned regular customer channel
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Unlimited Web Push marketing campaigns included in the flat ₹499/month Starter plan.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/tools/whatsapp-vs-push-calculator">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Calculate Your WhatsApp Savings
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