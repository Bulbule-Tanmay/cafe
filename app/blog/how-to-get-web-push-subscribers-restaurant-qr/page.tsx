import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Zap, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import {
  JsonLd,
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "How to Build a 5,000+ Diner Push Subscriber List via Table QR Menus | Cryemic",
  description:
    "Field playbook for Indian café owners: High-converting tabletop tent copy, soft opt-in UX patterns, and staff incentive strategies to collect thousands of lock-screen subscribers.",
  alternates: {
    canonical: "/blog/how-to-get-web-push-subscribers-restaurant-qr",
  },
  openGraph: {
    title: "Building a 5,000+ Diner Web Push List via Table QR Menus | Cryemic",
    description:
      "Convert first-time café guests into permanent lock-screen push subscribers with high-converting tabletop tent cards and soft opt-in prompts.",
    url: `${APP_CONFIG.baseUrl}/blog/how-to-get-web-push-subscribers-restaurant-qr`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "article",
  },
};

const FAQS = [
  {
    question: "What is the average conversion rate of diner QR menu visitors to push subscribers?",
    answer:
      "When using a polite, value-driven soft opt-in dialog (e.g. 'Get secret menu treats and rainy day coffee discounts'), a share of diners who scan your table QR will opt in. Track your own opt-in rate in the dashboard to learn what works for your café.",
  },
  {
    question: "How do table tent cards incentivize diners to subscribe?",
    answer:
      "Placing acrylic A6 table tents with copy like 'Scan to order & unlock today's secret chef cookie' gives diners an immediate tangible reward for scanning and granting browser notification permissions.",
  },
];

export default function PushSubscribersArticle() {
  const url = `${APP_CONFIG.baseUrl}/blog/how-to-get-web-push-subscribers-restaurant-qr`;
  const breadcrumbItems = [
    { name: "Blog", href: "/blog" },
    { name: "Build Push Subscribers via QR", href: "/blog/how-to-get-web-push-subscribers-restaurant-qr" },
  ];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildBlogPostingSchema({
            title: "How to Build a 5,000+ Diner Push Subscriber List via Table QR Menus",
            description:
              "Field playbook for Indian café owners on high-converting tabletop tent copy, soft opt-in UX, and subscriber retention.",
            url,
            datePublished: "2026-11-19T08:00:00+05:30",
            dateModified: "2026-11-21T09:00:00+05:30",
          }),
          buildBreadcrumbSchema(breadcrumbItems, url),
          buildFaqPageSchema(FAQS, url),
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
          <div className="flex items-center gap-3">
            <Link href="/blog" className="text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c]">
              All Articles
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#167a00] hover:bg-[#0f5c00] text-white">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 space-y-10">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#167a00]/10 text-[#167a00] border-[#167a00]/20">
            Subscriber Growth Playbook
          </Badge>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#0f1a0c] tracking-tight leading-tight">
            How to Build a 5,000+ Diner Push Subscriber List via Table QR Menus
          </h1>

          <div className="flex items-center gap-4 text-xs text-[#3b4836] pb-2 border-b border-[#d7e3d0]">
            <span>By Tanmay Bulbule, Founder</span>
            <span>·</span>
            <span>Last updated: November 21, 2026</span>
            <span>·</span>
            <span>6 min read</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#d7e3d0] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#167a00] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Article TL;DR</span>
            </div>
            <p className="text-[#3b4836] leading-relaxed">
              Acquiring a loyal customer marketing audience does not require begging for phone numbers or paying Meta per message. By positioning tabletop QR tent cards, using polite <strong>two-step soft opt-in dialogs</strong>, and offering immediate micro-incentives (like a secret cookie with the next brew), Indian cafés can organically build a database of 5,000+ active phone lock-screen subscribers in under 90 days.
            </p>
          </div>
        </header>

        <article className="space-y-8 text-sm text-[#3b4836] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
              Why traditional phone number collection forms fail in cafés
            </h2>
            <p>
              When a counter staff member asks a guest for their mobile number during billing, diners instinctively hesitate. In India, endless commercial spam calls, credit card marketing, and real estate SMS blasts have made consumers protective of their mobile numbers.
            </p>
            <p>
              Web Push fundamentally alters this psychology. The diner is never asked for their 10-digit number. Instead, the browser prompts: <em>&apos;Would you like to receive secret offers from Cafe Mocha?&apos;</em> Because consent can be revoked in one tap without telemarketer hassle, diner trust and opt-in rates surge.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
              Step 1: The Tabletop Acrylic Tent Strategy
            </h2>
            <p>
              Your tabletop real estate is the most powerful customer acquisition asset in your café. Generic QR stickers that simply say &apos;Scan Menu&apos; experience poor engagement.
            </p>
            <p>
              Instead, place high-contrast A6 acrylic tent cards (which you can generate for free using Cryemic&apos;s <Link href="/tools/table-tent-generator" className="text-[#167a00] underline font-medium">Table Tent QR Generator</Link>) with clear value-driven copy:
            </p>
            <div className="p-4 rounded-xl bg-white border border-[#d7e3d0] space-y-1 text-xs">
              <p className="font-bold text-[#0f1a0c]">&quot;Scan to View Today&apos;s Single-Origin Brews &amp; Unlock Free Cookie Alert&quot;</p>
              <p className="text-[#3b4836]">No app download required · 1-tap browser ordering</p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
              Step 2: The Two-Step Soft Opt-In Dialog
            </h2>
            <p>
              Native browser permission prompts cannot be re-triggered if a user taps &apos;Block&apos;. Therefore, triggering the native prompt immediately upon page load causes high bounce rates.
            </p>
            <p>
              Cryemic solves this with a polite, non-blocking <strong>soft opt-in card</strong> that appears on the digital menu after the diner selects their first item. The card explains the exact value: rainy-day deals, morning roast alerts, and VIP discounts. Only when the customer taps &apos;Yes, Keep Me Updated&apos; does the browser display the official permission prompt.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
              Step 3: Activating Diners with Timely Broadcasts
            </h2>
            <p>
              Once a customer subscribes, maintain a consistent yet respectful cadence. Broadcast alerts during predictable down-times: Tuesday 3:00 PM mid-afternoon treats or monsoon rain offers. Because Cryemic automatically enforces <Link href="/glossary#quiet-hours" className="text-[#167a00] underline font-medium">IST Quiet Hours (10 PM to 8 AM)</Link>, your notifications never disturb diners late at night.
            </p>
          </section>
        </article>

        {/* FAQs */}
        <section className="space-y-6 pt-6 border-t border-[#d7e3d0]">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {FAQS.map((faq, idx) => (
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

        {/* Article CTA */}
        <div className="bg-white p-8 rounded-3xl border border-[#d7e3d0] text-center space-y-4 shadow-xs">
          <h3 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Build your café&apos;s subscriber list on Cryemic
          </h3>
          <p className="text-xs text-[#3b4836] max-w-md mx-auto">
            Table QR menus, KDS, GST billing, and lock-screen Web Push for ₹499/month.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] text-white">
                Register Your Café Station
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#d7e3d0] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#3b4836]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}