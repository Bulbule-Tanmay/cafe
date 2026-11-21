import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, Calculator, QrCode, FileText, ArrowRight, Percent, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Free Tools for Indian Cafés & Restaurants | Cryemic",
  description:
    "Free calculators and utilities for Indian food & beverage operators: WhatsApp vs Push cost calculator, GST bill calculator, dynamic UPI QR generator, and printable table tent maker.",
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: "Free Indian Restaurant & Café Tools | Cryemic",
    description:
      "Calculate WhatsApp marketing costs, compute 50/50 CGST & SGST, generate dynamic UPI QR codes, and create printable table tents.",
    url: `${APP_CONFIG.baseUrl}/tools`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const TOOLS = [
  {
    title: "WhatsApp vs. Web Push Cost Calculator",
    href: "/tools/whatsapp-vs-push-calculator",
    icon: Calculator,
    desc: "Calculate your monthly marketing spend with Meta WhatsApp Business API vs. ₹0 per-message Web Push notifications for your diner database.",
    badge: "ROI Calculator",
  },
  {
    title: "Indian Restaurant GST Bill Calculator",
    href: "/tools/gst-calculator",
    icon: Percent,
    desc: "Compute statutory 50/50 CGST (2.5%) and SGST (2.5%) splits, discounts, round-off, and final payable customer amounts compliant with Indian tax law.",
    badge: "Tax Utility",
  },
  {
    title: "Dynamic NPCI UPI QR Code Generator",
    href: "/tools/upi-qr-generator",
    icon: QrCode,
    desc: "Generate custom, exact-amount Bharat UPI QR codes for your café counter or bills with direct-to-bank settlement (GPay, PhonePe, Paytm, BHIM).",
    badge: "Payment Tool",
  },
  {
    title: "Table Tent QR Printable Generator",
    href: "/tools/table-tent-generator",
    icon: FileText,
    desc: "Design and print clean A6/A5 table tent cards with your café logo, table number, and QR code to collect diners and subscribers effortlessly.",
    badge: "Printable Asset",
  },
];

export default function ToolsHubPage() {
  const breadcrumbItems = [{ name: "Tools", href: "/tools" }];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/tools`),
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
            <Link href="/tools" className="text-[#B8402A] font-bold">Tools</Link>
            <Link href="/glossary" className="hover:text-[#1F1A17]">Glossary</Link>
            <Link href="/contact" className="hover:text-[#1F1A17]">Contact</Link>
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

      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>100% Free · No Registration Required</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            Free Utilities &amp; Calculators for Indian Cafés
          </h1>
          <p className="text-sm text-[#554D47] leading-relaxed">
            Essential tools designed to help hospitality operators calculate marketing ROI, compute statutory GST on restaurant bills, and generate NPCI dynamic UPI QR payment codes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TOOLS.map((tool, idx) => {
            const Icon = tool.icon;
            return (
              <Link
                key={idx}
                href={tool.href}
                className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E7DFD3] hover:border-[#B8402A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] text-[#B8402A] flex items-center justify-center border border-[#E7DFD3] group-hover:bg-[#B8402A] group-hover:text-white transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#FAF7F2] text-[#6F655C] border border-[#E7DFD3]">
                      {tool.badge}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#1F1A17] group-hover:text-[#B8402A] transition-colors">
                    {tool.title}
                  </h2>
                  <p className="text-xs text-[#554D47] leading-relaxed">
                    {tool.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#B8402A] pt-2">
                  <span>Open Free Calculator</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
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