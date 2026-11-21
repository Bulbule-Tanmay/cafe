import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Clock, Calendar, HelpCircle, CheckCircle2, Zap } from "lucide-react";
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
  title: "The Real Cost of WhatsApp Marketing for Indian Cafés in 2026 | Cryemic",
  description:
    "An unvarnished breakdown of Meta conversation rates (₹0.75-₹0.90), BSP markup fees, template restrictions, and account ban risks versus zero-cost Web Push for Indian cafés.",
  alternates: {
    canonical: "/blog/cost-of-whatsapp-marketing-for-indian-cafes",
  },
  openGraph: {
    title: "The Real Cost of WhatsApp Marketing for Indian Cafés (2026)",
    description:
      "Why sending WhatsApp broadcasts to café diners costs ₹15,000+ monthly, and how zero-fee Web Push changes the unit economics.",
    url: `${APP_CONFIG.baseUrl}/blog/cost-of-whatsapp-marketing-for-indian-cafes`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "article",
  },
};

const ARTICLE_FAQS = [
  {
    question: "What is Meta's official conversation charge for marketing in India?",
    answer:
      "As of 2026, Meta charges approximately ₹0.78 to ₹0.88 per marketing conversation in India. Third-party BSP software providers typically add a markup fee of ₹0.05 to ₹0.15 per message, bringing total cost per message to ₹0.85 to ₹1.00.",
  },
  {
    question: "How does Web Push eliminate these conversation fees?",
    answer:
      "Web Push delivers notifications directly to diners' mobile browsers (Safari, Chrome) using open W3C protocols. Because the push notification does not traverse telecom SMS or WhatsApp networks, delivery cost is ₹0.",
  },
];

export default function CostOfWhatsAppArticle() {
  const url = `${APP_CONFIG.baseUrl}/blog/cost-of-whatsapp-marketing-for-indian-cafes`;
  const breadcrumbItems = [
    { name: "Blog", href: "/blog" },
    { name: "Cost of WhatsApp Marketing", href: "/blog/cost-of-whatsapp-marketing-for-indian-cafes" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildBlogPostingSchema({
            title: "The Real Cost of WhatsApp Marketing for Indian Cafés in 2026",
            description:
              "An unvarnished breakdown of Meta conversation rates, BSP markup fees, and account ban risks versus zero-cost Web Push.",
            url,
            datePublished: "2026-11-20T08:00:00+05:30",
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
            Unit Economics &amp; Marketing Analysis
          </Badge>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight leading-tight">
            The Real Cost of WhatsApp Marketing for Indian Cafés in 2026
          </h1>

          <div className="flex items-center gap-4 text-xs text-[#6F655C] pb-2 border-b border-[#E7DFD3]">
            <span>By Satyajit, Founder &amp; Architect</span>
            <span>·</span>
            <span>Last updated: November 21, 2026</span>
            <span>·</span>
            <span>7 min read</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Article TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Broadcasting promotions over WhatsApp Business in India costs ₹0.75 to ₹0.90 per message. For an independent café with 4,000 subscribers sending weekly updates, marketing expenses reach <strong>₹12,000 to ₹14,400 monthly</strong>, alongside severe risk of permanent phone number bans when diners click &apos;Report Spam&apos;. Browser-native Web Push eliminates these fees entirely (₹0/msg), delivering directly to diner lock-screens.
            </p>
          </div>
        </header>

        <article className="space-y-8 text-sm text-[#554D47] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              How much does WhatsApp Business API actually cost for a restaurant in India?
            </h2>
            <p>
              In conversation with café owners across Bengaluru, Mumbai, and Delhi, the most common marketing question is whether WhatsApp broadcasts justify their soaring invoices. Under Meta&apos;s current conversation-based pricing model (last verified: November 2026; {/* VERIFY: Meta conversation rates quarterly update */}), messages initiated by a business using a promotional template fall under the &apos;Marketing&apos; category.
            </p>
            <p>
              In India, a marketing conversation costs approximately ₹0.78. When you add the SaaS or Business Solution Provider (BSP) platform fee — charged by vendors such as Wati, Interakt, or AiSensy — the real out-of-pocket cost hovers between <strong>₹0.85 and ₹0.95 per successfully delivered message</strong>.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="font-display text-xl font-bold text-[#1F1A17]">
              The Mathematical Reality of Scaling a WhatsApp List
            </h3>
            <p>
              Consider a specialty coffee shop that has collected 4,000 diner phone numbers over 6 months through counter billing. To keep footfall steady, the manager plans two campaigns a week: a Tuesday afternoon pastry discount, and a Friday evening weekend roast announcement.
            </p>
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 text-xs">
              <div className="flex justify-between font-bold text-[#1F1A17]">
                <span>Weekly Volume:</span>
                <span>4,000 diners × 2 messages = 8,000 messages</span>
              </div>
              <div className="flex justify-between font-bold text-[#1F1A17]">
                <span>Monthly Volume:</span>
                <span>8,000 × 4.3 weeks = 34,400 messages</span>
              </div>
              <div className="flex justify-between font-bold text-rose-700 text-sm border-t border-[#E7DFD3] pt-2">
                <span>Monthly WhatsApp Bill:</span>
                <span>34,400 × ₹0.85 = ₹29,240 / month</span>
              </div>
            </div>
            <p>
              Paying nearly ₹30,000 every month simply to talk to your own existing regular customers destroys the operating margins of an independent café.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              Why do WhatsApp Business numbers get banned?
            </h2>
            <p>
              Beyond the financial toll lies a catastrophic operational vulnerability: <strong>Meta&apos;s automated phone quality rating algorithm</strong>. When a consumer receives an unsolicited broadcast in WhatsApp, Meta surfaces two prominent action buttons: &apos;Block&apos; and &apos;Report Spam&apos;.
            </p>
            <p>
              If as few as 2% to 3% of recipients tap &apos;Report Spam&apos; (common when customers forget signing up or receive alerts during busy workdays), Meta downgrades the phone number from &apos;High Quality&apos; to &apos;Flagged&apos;. Continued complaints result in permanent API termination. Your primary business number — printed on packaging, Google Maps, and counter signs — is severed from WhatsApp overnight.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              How Web Push changes the unit economics completely
            </h2>
            <p>
              Web Push utilizes open W3C web protocols supported by modern operating systems, including Android and iOS 16.4+ Safari. When diners view your <Link href="/features/qr-ordering" className="text-[#B8402A] underline font-medium">table QR code menu</Link>, they subscribe with one affirmative browser tap.
            </p>
            <p>
              Because messages transmit directly between the café&apos;s server and the browser, <strong>each notification costs ₹0</strong>. Whether you broadcast to 500 subscribers or 50,000 subscribers, your platform software cost remains fixed at Cryemic&apos;s flat ₹499/month.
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

        {/* Article CTA */}
        <div className="bg-white p-8 rounded-3xl border border-[#E7DFD3] text-center space-y-4 shadow-xs">
          <h3 className="font-display text-2xl font-bold text-[#1F1A17]">
            Calculate your café&apos;s WhatsApp marketing savings
          </h3>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Use our free interactive ROI calculator to model your exact monthly savings.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/tools/whatsapp-vs-push-calculator">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Open Free Calculator
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Register Café (₹499/mo)
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}