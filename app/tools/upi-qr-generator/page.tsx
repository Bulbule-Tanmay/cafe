import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, QrCode, HelpCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { UpiQrGeneratorClient } from "@/features/tools/components/upi-qr-generator-client";
import {
  JsonLd,
  buildOrganizationSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Dynamic NPCI UPI QR Code Generator for Restaurants | Cryemic",
  description:
    "Free dynamic UPI QR code generator for Indian restaurants, cafés, and food outlets. Generates instant Bharat UPI QR codes with exact bill amounts for GPay, PhonePe, Paytm, and BHIM.",
  alternates: {
    canonical: "/tools/upi-qr-generator",
  },
  openGraph: {
    title: "Dynamic UPI QR Generator for Food Outlets | Cryemic",
    description:
      "Generate dynamic Bharat UPI payment QR codes with custom order amounts for 0% commission direct-to-bank settlements.",
    url: `${APP_CONFIG.baseUrl}/tools/upi-qr-generator`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const UPI_FAQS = [
  {
    question: "What is a dynamic UPI QR code versus a static counter standee?",
    answer:
      "A static counter QR standee encodes only your VPA (e.g. cafe@icici), requiring the customer to manually type the bill amount, which frequently causes underpayment or human error. A dynamic UPI QR code embeds the exact bill total down to the rupee, so the customer simply scans and authenticates with their UPI PIN.",
  },
  {
    question: "Does Cryemic or NPCI charge fees on dynamic UPI QR settlements?",
    answer:
      "No. Standard person-to-merchant (P2M) UPI payments settle 100% directly from the diner's bank account into your café's bank account with 0% platform commission and zero payment gateway intermediary deductions.",
  },
  {
    question: "Which mobile payment apps support dynamic Bharat UPI QR codes?",
    answer:
      "All major Indian NPCI UPI applications support dynamic QR scans, including Google Pay (GPay), PhonePe, Paytm, BHIM, Cred, Amazon Pay, and all mobile banking apps.",
  },
];

export default function UpiQrGeneratorPage() {
  const breadcrumbItems = [
    { name: "Tools", href: "/tools" },
    { name: "Dynamic UPI QR Generator", href: "/tools/upi-qr-generator" },
  ];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/tools/upi-qr-generator`),
          buildFaqPageSchema(UPI_FAQS, `${APP_CONFIG.baseUrl}/tools/upi-qr-generator`),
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
            <Link href="/tools" className="text-[#167a00] font-bold">Tools</Link>
            <Link href="/glossary" className="hover:text-[#0f1a0c]">Glossary</Link>
            <Link href="/contact" className="hover:text-[#0f1a0c]">Contact</Link>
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
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#167a00]/10 border border-[#167a00]/20 text-[#167a00] text-xs font-bold">
            <QrCode className="w-3.5 h-3.5" />
            <span>NPCI Bharat UPI Standard · 0% Intermediary Fee</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#0f1a0c] tracking-tight">
            Dynamic NPCI UPI QR Code Generator
          </h1>

          <p className="text-sm text-[#3b4836] leading-relaxed">
            Generate customized dynamic UPI QR codes with pre-filled order amounts and café business names. Diners scan and pay without manual amount entry errors.
          </p>
        </section>

        {/* Client Interactive Generator */}
        <UpiQrGeneratorClient />

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {UPI_FAQS.map((faq, idx) => (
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
      </main>

      <footer className="border-t border-[#d7e3d0] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#3b4836]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}