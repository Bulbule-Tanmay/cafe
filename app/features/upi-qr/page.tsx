import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Smartphone, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Dynamic NPCI UPI QR Code Billing for Restaurants | Cryemic",
  description:
    "Generate dynamic Bharat UPI QR codes on restaurant bills for exact totals. 0% commission direct-to-bank settlement via GPay, PhonePe, Paytm, and BHIM.",
  alternates: {
    canonical: "/features/upi-qr",
  },
  openGraph: {
    title: "Dynamic UPI QR Settlement for Indian Cafés | Cryemic",
    description:
      "Exact-amount dynamic UPI QR codes on bills for 0% commission direct settlement.",
    url: `${APP_CONFIG.baseUrl}/features/upi-qr`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const UPI_FEATURE_FAQS = [
  {
    question: "How does a dynamic UPI QR eliminate payment errors?",
    answer:
      "A static standee requires the customer to type the amount manually, often leading to typos, missed paise, or intentional underpayment. Dynamic UPI QR encodes the exact bill total down to the rupee, preventing amount mismatches.",
  },
  {
    question: "Do payment aggregator transaction fees apply to dynamic UPI?",
    answer:
      "No. Standard person-to-merchant (P2M) UPI transactions transfer directly between bank accounts over the NPCI network with zero intermediary gateway commission cuts.",
  },
  {
    question: "Does the dynamic UPI QR print on thermal 80mm receipts?",
    answer:
      "Yes. Cryemic outputs crisp, scannable QR images directly on printed thermal receipts, as well as on digital WhatsApp and web bill receipts.",
  },
];

export default function UpiQrFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "Dynamic UPI QR", href: "/features/upi-qr" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/upi-qr`),
          buildFaqPageSchema(UPI_FEATURE_FAQS, `${APP_CONFIG.baseUrl}/features/upi-qr`),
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
            0% Commission Payments
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Dynamic NPCI Bharat UPI QR Settlement for Cafés
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Authored by Cryemic Engineering Team
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Feature TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic generates an instant, dynamic Bharat UPI QR code on every guest receipt encoding your café&apos;s VPA, name, and the <strong>exact bill total in rupees</strong>. Diners scan with GPay, PhonePe, Paytm, or BHIM and authorize payment without manually entering figures. Funds settle directly into your bank account with zero platform cuts.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Why are static printed UPI standees dangerous for busy Indian cafés?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Static counter QR standees rely on the customer to correctly type the bill total and show their phone screen to a busy cashier. This causes counter bottlenecks, underpayment fraud, and friction during peak rushes.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              Dynamic UPI QR codes eliminate this friction entirely. The customer scans a code generated specifically for their bill, the exact rupee amount is pre-filled, and they authenticate with their UPI PIN in 3 seconds.
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Payment Settlement Advantages
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Zero Commission on Food Sales
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Aggregators and card gateways charge 1.5% to 2.5% MDR fees. Dynamic UPI QR settles directly bank-to-bank for 0% commission.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Universal UPI App Compatibility
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Works seamlessly with Google Pay, PhonePe, Paytm, BHIM, Cred, Amazon Pay, and all mobile banking applications.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Direct Bank Deposit
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Money arrives directly into your primary current bank account. No delayed wallet settlement cycles or payout delays.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Printed &amp; Digital Receipts
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Renders on 80mm thermal receipts and dynamic WhatsApp/browser receipt links for contactless table settlement.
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
            {UPI_FEATURE_FAQS.map((faq, idx) => (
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
            Keep 100% of your food sales revenue
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Dynamic UPI QR billing included with all Cryemic café stations. Flat ₹499/month.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/tools/upi-qr-generator">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Try Free UPI QR Generator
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