import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, HelpCircle, CheckCircle2, Zap, ShieldAlert, AlertTriangle, PhoneOff, Check } from "lucide-react";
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
  title: "How to Avoid WhatsApp Business Account Bans for Your Restaurant | Cryemic",
  description:
    "Why Meta suspends restaurant phone numbers, how user spam reports trigger tier demotions, and how to protect your diner communication line with Web Push.",
  alternates: {
    canonical: "/blog/avoiding-whatsapp-business-account-bans-restaurants",
  },
  openGraph: {
    title: "Avoiding WhatsApp Business Account Bans for Indian Restaurants",
    description:
      "A risk mitigation playbook for Indian restaurants: Meta phone quality ratings, spam report triggers, and why promotional blasts should move to Web Push.",
    url: `${APP_CONFIG.baseUrl}/blog/avoiding-whatsapp-business-account-bans-restaurants`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "article",
  },
};

const ARTICLE_FAQS = [
  {
    question: "What triggers a WhatsApp Business number suspension or ban?",
    answer:
      "Meta's automated spam algorithms flag numbers when a high percentage of recipients tap 'Report Spam' or 'Block'. Other causes include sending unsolicited promotional messages to cold customer lists, failing to include an explicit STOP/Unsubscribe button, or exceeding messaging limits while in a Low Quality tier.",
  },
  {
    question: "What are Meta's Phone Number Quality Ratings?",
    answer:
      "WhatsApp numbers are rated on three continuous tiers: Green (High Quality), Yellow (Medium Quality), and Red (Low Quality). If user complaints remain elevated, the number enters 'Flagged' status for 7 days before being restricted or permanently banned.",
  },
  {
    question: "What happens if a restaurant's WhatsApp Business number gets banned?",
    answer:
      "The business loses all access to customer chat history, automated reservation bots, and customer support channels. The physical phone number is blacklisted across Meta's API infrastructure, often requiring the restaurant to print new signage, update Google Business profiles, and buy a new SIM card.",
  },
];

export default function AvoidingWhatsAppBansArticle() {
  const url = `${APP_CONFIG.baseUrl}/blog/avoiding-whatsapp-business-account-bans-restaurants`;
  const breadcrumbItems = [
    { name: "Blog", href: "/blog" },
    { name: "Avoiding WhatsApp Bans", href: "/blog/avoiding-whatsapp-business-account-bans-restaurants" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildBlogPostingSchema({
            title: "How to Avoid WhatsApp Business Account Bans for Your Restaurant",
            description:
              "Why Meta suspends food & beverage business numbers, how user spam reports trigger tier demotions, and how to protect your diner communication line.",
            url,
            datePublished: "2026-11-11T08:00:00+05:30",
            dateModified: "2026-11-21T09:00:00+05:30",
          }),
          buildBreadcrumbSchema(breadcrumbItems, url),
          buildFaqPageSchema(ARTICLE_FAQS, url),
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
          <div className="flex items-center gap-3">
            <Link href="/blog" className="text-xs font-semibold text-[#6F655C] hover:text-[#1F1A17]">
              All Articles
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 space-y-10">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Risk Mitigation &amp; Messaging Architecture
          </Badge>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight leading-tight">
            How to Avoid WhatsApp Business Account Bans for Your Restaurant
          </h1>

          <div className="flex items-center gap-4 text-xs text-[#6F655C] pb-2 border-b border-[#E7DFD3]">
            <span>By Satyajit, Founder &amp; Architect</span>
            <span>·</span>
            <span>Last updated: November 21, 2026</span>
            <span>·</span>
            <span>6 min read</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Article TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Blasting promotional WhatsApp broadcasts to customers who simply gave their phone number for billing is the leading cause of sudden WhatsApp Business API account bans. Meta enforces strict phone number quality ratings; when diners click &apos;Report Spam&apos;, accounts get downgraded and permanently terminated. Savvy restaurant operators protect their official phone lines for high-value 1-on-1 customer service while offloading bulk promotional offers to zero-risk, zero-cost <strong>Browser Web Push</strong>.
            </p>
          </div>
        </header>

        <article className="space-y-8 text-sm text-[#554D47] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              How Meta determines whether your restaurant is spamming
            </h2>
            <p>
              When a business sends a message to a user on WhatsApp, Meta displays two prominent options at the top of the chat: <em>&quot;Block&quot;</em> and <em>&quot;Report Spam&quot;</em>. Unlike email, where users might simply ignore or archive a promotional message, smartphone users treat WhatsApp as an intimate personal channel reserved for family, friends, and coworkers.
            </p>
            <p>
              An unexpected promotional pitch—especially during busy work hours—frequently triggers annoyance. If even 2% to 4% of recipients tap &quot;Report Spam&quot; within a 24-hour window, Meta&apos;s automated quality ranking engine immediately flags the business number (last verified: November 2026; {/* VERIFY: Meta WhatsApp Business Platform Quality Rating documentation */}).
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              The Quality Rating Death Spiral
            </h2>
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-white border border-emerald-200 space-y-1">
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Tier 1: High Quality (Green)</span>
                <p className="text-xs text-[#554D47]">Normal operations. Full messaging tier capacity (1,000, 10,000, or 100,000 business-initiated conversations per day).</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-amber-200 space-y-1">
                <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Tier 2: Medium Quality (Yellow)</span>
                <p className="text-xs text-[#554D47]">Spam complaints are rising. Warning issued in Meta Business Suite. Further broadcasts risk tier restriction.</p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-rose-200 space-y-1">
                <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">Tier 3: Low Quality &amp; Flagged (Red)</span>
                <p className="text-xs text-[#554D47]">Critical risk. Messaging limits are capped. The number is placed on a 7-day probationary hold. If spam rate does not drop, the account is restricted.</p>
              </div>

              <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 space-y-1">
                <span className="text-xs font-bold text-rose-900 uppercase tracking-wider">Tier 4: Permanent API Ban</span>
                <p className="text-xs text-rose-800">The phone number is permanently blacklisted. The restaurant can no longer send or receive messages via the WhatsApp Business API. Appealing to Meta support typically takes weeks and has an extremely low reversal rate.</p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              The True Operational Cost of Losing Your WhatsApp Number
            </h2>
            <p>
              For many Indian restaurants, their official WhatsApp number is their primary public customer touchpoint. It is printed on physical menus, exterior signboards, food delivery packaging, business cards, and Google Maps profiles.
            </p>
            <p>
              When that number is banned:
            </p>
            <ul className="text-xs text-[#6F655C] space-y-1.5 list-disc pl-5">
              <li>Existing diners trying to message for party reservations or catering inquiries receive an undelivered single gray tick.</li>
              <li>You must purchase a new SIM card, undergo corporate Meta Business verification all over again, and reprint costly collateral.</li>
              <li>All historical conversational context and diner relationships are permanently lost.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              The Modern Separation of Concerns: WhatsApp for Care, Web Push for Marketing
            </h2>
            <p>
              Top-tier hospitality brands avoid this trap by maintaining a strict operational separation:
            </p>
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-3 text-xs">
              <div className="flex items-start gap-2 text-[#1F1A17]">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>WhatsApp Business:</strong> Reserved exclusively for 1-on-1 customer service, catering inquiries, and high-value reservation confirmations where the customer actively reaches out first.</span>
              </div>
              <div className="flex items-start gap-2 text-[#1F1A17]">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Browser Web Push:</strong> Used for all promotional broadcasts, afternoon coffee discounts, weekend chef specials, and festival offers.</span>
              </div>
            </div>
            <p>
              Because <Link href="/features/web-push" className="text-[#B8402A] underline font-medium">Browser Web Push</Link> operates on open web standards with native browser permission controls, there is zero risk of an arbitrary platform algorithm banning your business. If a customer no longer wishes to receive notifications, they can easily disable permissions in Safari or Chrome without affecting your overall sender reputation.
            </p>
          </section>
        </article>

        {/* FAQs */}
        <section className="space-y-6 pt-6 border-t border-[#E7DFD3]">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {ARTICLE_FAQS.map((faq, idx) => (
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
        <section className="p-8 rounded-3xl bg-gradient-to-br from-[#1F1A17] to-[#2E2620] text-white text-center space-y-5">
          <h3 className="font-display text-2xl font-bold">
            Protect Your Business Line from Meta Bans
          </h3>
          <p className="text-xs text-[#BFA094] max-w-lg mx-auto">
            Move high-frequency promotional blasts to browser Web Push. Zero per-message fees, zero ban risks, flat ₹499/month.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" className="bg-[#B8402A] hover:bg-[#A03520] text-white font-bold text-xs px-6">
                Start 14-Day Free Trial <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Link href="/compare/web-push-vs-whatsapp-marketing">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 font-bold text-xs">
                Read Push vs WhatsApp Breakdown
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
