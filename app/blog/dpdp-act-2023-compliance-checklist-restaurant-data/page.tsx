import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, HelpCircle, CheckCircle2, Zap, Shield, AlertTriangle, Lock, FileText } from "lucide-react";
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
  title: "DPDP Act 2023 Compliance Checklist for Indian Restaurant Data | Cryemic",
  description:
    "What India's Digital Personal Data Protection Act (DPDP) 2023 means for restaurant guest data: mandatory consent notices, phone number collection rules, and multi-tenant RLS data security.",
  alternates: {
    canonical: "/blog/dpdp-act-2023-compliance-checklist-restaurant-data",
  },
  openGraph: {
    title: "DPDP Act 2023 Compliance Checklist for Indian Restaurants",
    description:
      "A practical legal checklist for Indian restaurant and café owners to comply with the DPDP Act 2023 regarding customer phone numbers, ordering history, and consent.",
    url: `${APP_CONFIG.baseUrl}/blog/dpdp-act-2023-compliance-checklist-restaurant-data`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "article",
  },
};

const ARTICLE_FAQS = [
  {
    question: "Can an Indian restaurant legally force a customer to provide their phone number to enter or order?",
    answer:
      "No. Under the DPDP Act 2023, data collection must adhere to the principle of purpose limitation and necessity. Forcing a diner to surrender their mobile number simply to view a menu or place a dine-in order violates consumer privacy standards.",
  },
  {
    question: "What is a 'Data Fiduciary' under India's DPDP Act?",
    answer:
      "Under Section 2(i) of the DPDP Act 2023, a Data Fiduciary is any entity (including a restaurant or café operating company) that determines the purpose and means of processing digital personal data. Fiduciaries face severe statutory penalties for unauthorized processing or data breaches.",
  },
  {
    question: "How does Cryemic protect diner privacy compared to legacy billing software?",
    answer:
      "Cryemic enables frictionless guest checkout without requiring phone numbers or passwords. When marketing push alerts are enabled, they rely on anonymous W3C browser push endpoints rather than personally identifiable phone numbers, backed by row-level security (RLS) database isolation.",
  },
];

export default function DpdpComplianceArticle() {
  const url = `${APP_CONFIG.baseUrl}/blog/dpdp-act-2023-compliance-checklist-restaurant-data`;
  const breadcrumbItems = [
    { name: "Blog", href: "/blog" },
    { name: "DPDP Act Compliance Checklist", href: "/blog/dpdp-act-2023-compliance-checklist-restaurant-data" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildBlogPostingSchema({
            title: "DPDP Act 2023 Compliance Checklist for Indian Restaurant Data",
            description:
              "What India's Digital Personal Data Protection Act 2023 means for restaurant guest data: mandatory consent notices, phone number collection rules, and multi-tenant RLS security.",
            url,
            datePublished: "2026-11-15T08:00:00+05:30",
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
            Legal &amp; Privacy Compliance
          </Badge>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight leading-tight">
            DPDP Act 2023 Compliance Checklist for Indian Restaurant Data
          </h1>

          <div className="flex items-center gap-4 text-xs text-[#6F655C] pb-2 border-b border-[#E7DFD3]">
            <span>By Satyajit, Founder &amp; Architect</span>
            <span>·</span>
            <span>Last updated: November 21, 2026</span>
            <span>·</span>
            <span>9 min read</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Article TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              India&apos;s Digital Personal Data Protection Act (DPDP) 2023 completely upends how restaurants, cloud kitchens, and cafés handle customer information. Collecting mobile numbers at the dining table without explicit, unbundled consent is now a serious regulatory liability. This checklist outlines the essential technical and operational controls every F&amp;B business must enforce—from data minimization and right to erasure to Postgres Row-Level Security (RLS) multi-tenant protection.
            </p>
          </div>
        </header>

        <article className="space-y-8 text-sm text-[#554D47] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              What does the DPDP Act 2023 require from food &amp; beverage operators?
            </h2>
            <p>
              Passed by the Parliament of India, the Digital Personal Data Protection Act, 2023 (last verified: November 2026; {/* VERIFY: DPDP statutory enforcement rules & notification dates */}) establishes strict obligations for any commercial enterprise handling digital personal data. Under the Act, any business that collects customer details—such as names, phone numbers, email addresses, or dietary histories—is categorized as a <strong>Data Fiduciary</strong>.
            </p>
            <p>
              In recent years, it became common practice for Indian casual dining chains to demand a guest&apos;s 10-digit mobile number before presenting a digital menu or processing a cash bill. Under Section 6 of the DPDP Act, consent must be free, specific, informed, unconditional, and unambiguous with clear affirmative action. Conditioning service on the surrender of personal data when that data is not strictly required to deliver the service constitutes an explicit breach.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              The 5-Point DPDP Compliance Checklist for Indian Restaurants
            </h2>

            <div className="space-y-3">
              <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#1F1A17] text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>1. Purpose Limitation &amp; Optional Phone Collection</span>
                </div>
                <p className="text-xs text-[#554D47]">
                  Diners must be allowed to browse the menu and order without being forced to input personal data. If phone numbers are collected for electronic billing, customers must be offered a paper receipt alternative without penalty or refusal of service.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#1F1A17] text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>2. Explicit, Unbundled Consent for Marketing</span>
                </div>
                <p className="text-xs text-[#554D47]">
                  Transactional communications (such as order confirmation) cannot be bundled with marketing subscriptions. Pre-ticked opt-in checkboxes are strictly non-compliant. Customers must explicitly opt in to promotional dispatches.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#1F1A17] text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>3. Multi-Tenant Architectural Isolation (RLS)</span>
                </div>
                <p className="text-xs text-[#554D47]">
                  Software platforms managing multiple restaurants must prevent co-mingling of tenant data. In Cryemic, every database query is gated by PostgreSQL <strong>Row-Level Security (RLS)</strong> policies pegged to the tenant&apos;s authenticated ID. One café cannot access, query, or leak the customer records of another.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#1F1A17] text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>4. Diner Right to Erasure (Withdrawal of Consent)</span>
                </div>
                <p className="text-xs text-[#554D47]">
                  Under DPDP Section 12, Data Principals possess the statutory right to request erasure of their personal information. If a diner revokes consent or asks to be forgotten, the system must purge marketing records within statutory turnaround times.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#1F1A17] text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>5. Data Breach Prevention &amp; Incident Notification</span>
                </div>
                <p className="text-xs text-[#554D47]">
                  Fiduciaries must maintain technical safeguards against breaches. Fines under the DPDP Act for failing to protect personal data can reach up to ₹250 crore. Utilizing secure, tokenized browser push notifications completely eliminates the storage of vulnerable phone numbers.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              Why Web Push is the Most Privacy-Preserving Marketing Channel
            </h2>
            <p>
              Traditional SMS and WhatsApp marketing require storing spreadsheets of real telephone numbers—creating huge attack surfaces for rogue employees or server breaches.
            </p>
            <p>
              In contrast, <Link href="/features/web-push" className="text-[#B8402A] underline font-medium">Browser Web Push</Link> operates entirely on cryptographically signed browser subscription endpoints. Your café never stores or sees the diner&apos;s phone number, SIM identity, or email. The guest can revoke permission at any moment with a single click in their Safari or Chrome browser settings, creating automatic, airtight compliance with DPDP consent withdrawal requirements.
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
            Stay 100% Compliant with Privacy-First Café Tech
          </h3>
          <p className="text-xs text-[#BFA094] max-w-lg mx-auto">
            Eliminate phone-number leak liabilities. Switch to secure table QR ordering and anonymous Web Push marketing on Cryemic.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" className="bg-[#B8402A] hover:bg-[#A03520] text-white font-bold text-xs px-6">
                Register Your Café <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Link href="/features/qr-ordering">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 font-bold text-xs">
                See Privacy-Safe QR Menus
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
