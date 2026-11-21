import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, BookOpen, ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Glossary: Restaurant POS, GST Billing & Web Push Terms | Cryemic",
  description:
    "Authoritative dictionary of Indian café technology terms: Web Push notifications, 50/50 CGST & SGST, NPCI UPI QR codes, KDS, DPDP compliance, and tabletop QR ordering.",
  alternates: {
    canonical: "/glossary",
  },
  openGraph: {
    title: `Indian Restaurant Tech & Billing Glossary | ${APP_CONFIG.name}`,
    description:
      "Concise definitions for Web Push, KDS, CGST/SGST restaurant billing, dynamic UPI QR, and tabletop ordering.",
    url: `${APP_CONFIG.baseUrl}/glossary`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Indian Restaurant Tech & Billing Glossary | ${APP_CONFIG.name}`,
    description:
      "Concise definitions for Web Push, KDS, CGST/SGST restaurant billing, dynamic UPI QR, and tabletop ordering.",
  },
};

const GLOSSARY_TERMS = [
  {
    term: "Web Push Notification",
    category: "Marketing & Growth",
    shortDef:
      "A W3C standard message delivered directly to a user's mobile device or desktop browser lock-screen and notification shade without requiring a native mobile app install.",
    fullDef:
      "In café operations, diners subscribe to Web Push with one tap while viewing a QR menu. Because messages bypass third-party platforms like WhatsApp or SMS, message delivery costs ₹0 and is immune to third-party account bans. Supported across Android and iOS 16.4+ Safari.",
  },
  {
    term: "Kitchen Display System (KDS)",
    category: "Operations & POS",
    shortDef:
      "A digital order management screen in the kitchen that replaces physical paper kitchen order tickets (KOT) with real-time status updates.",
    fullDef:
      "Cryemic's KDS categorizes live tickets into four lifecycle stages: Pending, Preparing, Ready, and Paid. Audio chimes notify kitchen and barista teams when orders arrive via tabletop QR or counter POS.",
  },
  {
    term: "CGST and SGST (50/50 Restaurant Tax Split)",
    category: "Statutory Tax & GST",
    shortDef:
      "Central Goods and Services Tax (CGST) and State Goods and Services Tax (SGST), split equally on dining and takeaway invoices in India.",
    fullDef:
      "Under the Indian GST framework (Notification No. 11/2017-Central Tax Rate), standalone non-AC and AC restaurants typically levy 5% GST without Input Tax Credit (ITC), divided into 2.5% CGST and 2.5% SGST. Cryemic automatically splits taxes, rounds final totals to the nearest integer rupee, and issues sequential fiscal-year tax invoices.",
  },
  {
    term: "Dynamic NPCI UPI QR Code",
    category: "Payments & Settlement",
    shortDef:
      "A Bharat QR or Unified Payments Interface (UPI) code dynamically encoded with the merchant's VPA, name, and exact order total down to the rupee.",
    fullDef:
      "Unlike static printed counter standees where diners must manually enter amounts and show success screens, dynamic UPI QR codes generate on customer bills. Diners scan with GPay, PhonePe, Paytm, or BHIM to pay the exact amount. Funds route 100% directly to the restaurant's bank account with zero payment gateway processing cuts.",
  },
  {
    term: "QR Code Table Ordering",
    category: "Diner Experience",
    shortDef:
      "A self-service ordering interface accessed by scanning a table-specific QR code using a smartphone camera, without downloading any app.",
    fullDef:
      "Diners browse categorized dishes, select modifier options (e.g., almond milk, sweetness levels, extra shot), and send orders directly to the counter POS and KDS. This cuts wait times during peak rush hours and frees waitstaff to focus on hospitality.",
  },
  {
    term: "Digital Personal Data Protection (DPDP) Act, 2023",
    category: "Compliance & Security",
    shortDef:
      "India's statutory data protection legislation governing the collection, processing, storage, and erasure of digital personal data.",
    fullDef:
      "Cryemic complies with the DPDP Act 2023 by using explicit opt-in consent for promotional push alerts, allowing diners to order anonymously without mandatory phone collection, maintaining isolated tenant databases via PostgreSQL RLS, and honoring one-click consent revocation.",
  },
  {
    term: "Quiet Hours (IST Marketing Blackout)",
    category: "Marketing & Growth",
    shortDef:
      "An automated compliance schedule that blocks promotional marketing broadcasts between 10:00 PM and 8:00 AM Indian Standard Time (IST).",
    fullDef:
      "To prevent diner annoyance and respect personal boundaries, Cryemic's campaign engine automatically queues any late-night marketing broadcast until 8:00 AM the following morning, protecting the café's brand reputation.",
  },
  {
    term: "Thermal KOT (Kitchen Order Ticket)",
    category: "Hardware & POS",
    shortDef:
      "A paper printout generated at the food preparation station or counter detailing order items, seat/table numbers, and modifier notes.",
    fullDef:
      "Cryemic formats receipts for standard 80mm ESC/POS thermal printers over USB, Bluetooth, or browser print dialogs, while simultaneously syncing with the digital Kitchen Display System.",
  },
  {
    term: "Non-Custodial Direct Payments",
    category: "Payments & Settlement",
    shortDef:
      "A payment architecture where the software provider never holds, pools, or intermediates customer funds in escrow accounts.",
    fullDef:
      "When a diner pays via cash or dynamic UPI QR on Cryemic, the transaction executes directly between the diner's bank and the café's bank. Cryemic never holds diner money, eliminating delayed settlement schedules and settlement fees.",
  },
  {
    term: "Multi-Tenant Row-Level Security (RLS)",
    category: "Security & Engineering",
    shortDef:
      "A PostgreSQL database security mechanism that restricts database row access based on the authenticated tenant's identity.",
    fullDef:
      "In Cryemic, every database query is scoped to the restaurant's unique ID. Restaurant A staff can never read, modify, or inspect orders, menus, or customer records belonging to Restaurant B.",
  },
  {
    term: "Campaign Revenue Attribution",
    category: "Marketing & Growth",
    shortDef:
      "The measurement of exact sales revenue in rupees generated by specific marketing broadcasts and promotions.",
    fullDef:
      "When a diner clicks a Web Push notification or promotional link, Cryemic tracks orders placed within a 24-hour attribution window, allowing owners to measure exact ₹ ROI on their marketing campaigns.",
  },
  {
    term: "Soft Opt-In Permission",
    category: "Diner Experience",
    shortDef:
      "An in-app pre-prompt that explains the benefits of receiving notifications before triggering the browser's native permission dialog.",
    fullDef:
      "Because native browser permission dialogs cannot be re-triggered if blocked, Cryemic uses a polite soft opt-in prompt on the QR menu. This dramatically increases subscriber conversion rates without annoying guests.",
  },
];

export default function GlossaryPage() {
  const breadcrumbItems = [{ name: "Glossary", href: "/glossary" }];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd graph={buildOrganizationSchema()} />

      {/* Header */}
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
            <Link href="/" className="hover:text-[#1F1A17] transition-colors">
              Home
            </Link>
            <Link href="/pricing" className="hover:text-[#1F1A17] transition-colors">
              Pricing
            </Link>
            <Link href="/glossary" className="text-[#B8402A] font-bold">
              Glossary
            </Link>
            <Link href="/about" className="hover:text-[#1F1A17] transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-[#1F1A17] transition-colors">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">
                Staff Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        {/* Hero Section */}
        <section className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Official Knowledge Base</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Indian Restaurant POS, GST Billing &amp; Web Push Glossary
          </h1>

          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Concise, citable definitions for hospitality operators, accountants, and software evaluators.
          </p>
        </section>

        {/* Glossary Terms List */}
        <section className="space-y-6">
          <div className="grid grid-cols-1 gap-6">
            {GLOSSARY_TERMS.map((item, idx) => (
              <article
                key={idx}
                id={item.term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E7DFD3] shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#E7DFD3] pb-3">
                  <h2 className="font-display text-xl font-bold text-[#1F1A17]">
                    {item.term}
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#6F655C] border border-[#E7DFD3]">
                    {item.category}
                  </span>
                </div>

                <p className="text-sm font-semibold text-[#B8402A] leading-relaxed">
                  {item.shortDef}
                </p>

                <p className="text-xs text-[#554D47] leading-relaxed">
                  {item.fullDef}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center space-y-4 pt-6 bg-white p-8 rounded-3xl border border-[#E7DFD3] shadow-xs">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Put these capabilities to work in your café
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Try Cryemic risk-free on your smartphone, tablet, or counter laptop. Flat ₹499/month, zero commission.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/signup">
              <Button className="w-full sm:w-auto text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                Register Your Café
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/pricing">
              <Button variant="outline" className="w-full sm:w-auto text-xs font-bold border-[#E7DFD3]">
                View ₹499 Plan Details
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}