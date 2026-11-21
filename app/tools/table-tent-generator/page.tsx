import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, FileText, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { TableTentGeneratorClient } from "@/features/tools/components/table-tent-generator-client";
import {
  JsonLd,
  buildOrganizationSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Table Tent QR Card Generator for Cafés | Cryemic",
  description:
    "Free printable tabletop QR tent card maker for Indian cafés, bakeries, and restaurants. Customize table numbers, Wi-Fi details, and digital menu links in standard A6/A5 print format.",
  alternates: {
    canonical: "/tools/table-tent-generator",
  },
  openGraph: {
    title: "Table Tent QR Card Generator | Cryemic",
    description:
      "Generate and print professional tabletop QR ordering cards for your café in seconds.",
    url: `${APP_CONFIG.baseUrl}/tools/table-tent-generator`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const TENT_FAQS = [
  {
    question: "What size should café table tent cards be printed in?",
    answer:
      "Standard commercial table tents are printed in A6 (105 × 148 mm) or A5 (148 × 210 mm) size on 300 GSM matte or gloss art card paper, often placed inside clear acrylic L-stand holders.",
  },
  {
    question: "How do table tents help acquire Web Push subscribers?",
    answer:
      "When diners scan the table tent to view the digital menu, the browser interface presents a polite soft opt-in prompt inviting them to subscribe to the café's private offers for rainy-day deals and chef specials.",
  },
  {
    question: "Do guests need to install an app to scan the table tent QR?",
    answer:
      "No. Diners point their native phone camera (iOS Camera app or Android Google Lens) at the QR code, which opens the menu directly in Safari or Chrome within 1 second.",
  },
];

export default function TableTentGeneratorPage() {
  const breadcrumbItems = [
    { name: "Tools", href: "/tools" },
    { name: "Table Tent Generator", href: "/tools/table-tent-generator" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/tools/table-tent-generator`),
          buildFaqPageSchema(TENT_FAQS, `${APP_CONFIG.baseUrl}/tools/table-tent-generator`),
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

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <FileText className="w-3.5 h-3.5" />
            <span>Print-Ready High Resolution Table Tent Card Maker</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
            Tabletop QR Tent Card Generator
          </h1>

          <p className="text-sm text-[#554D47] leading-relaxed">
            Create elegant, print-ready tabletop tent cards with your café name, table number, Wi-Fi credentials, and direct QR ordering URL.
          </p>
        </section>

        {/* Client Interactive Table Tent Generator */}
        <TableTentGeneratorClient />

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {TENT_FAQS.map((faq, idx) => (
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
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}