import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Tv2, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Kitchen Display System (KDS) for Indian Cafés & Bakeries | Cryemic",
  description:
    "Real-time kitchen display board with two-tone audio chimes. Tracks Pending, Preparing, Ready, and Served order states across tablet QR orders and counter POS tickets.",
  alternates: {
    canonical: "/features/kds",
  },
  openGraph: {
    title: "Kitchen Display System (KDS) | Cryemic",
    description:
      "Eliminate paper ticket clutter with a real-time digital kitchen kanban screen and audio chimes.",
    url: `${APP_CONFIG.baseUrl}/features/kds`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const KDS_FAQS = [
  {
    question: "Do I need special kitchen hardware to run Cryemic's KDS?",
    answer:
      "No. Cryemic's KDS runs in any modern web browser on an inexpensive Android tablet, iPad, kitchen touchscreen monitor, or laptop mounted near the preparation counter.",
  },
  {
    question: "How do chefs and baristas know when a new order arrives?",
    answer:
      "Cryemic plays a pleasant, distinct two-tone web audio chime whenever a diner places an order from a table QR or counter staff creates a ticket.",
  },
  {
    question: "Can both QR orders and walk-in counter orders appear on the same screen?",
    answer:
      "Yes. All orders — whether scanned at table 4 or entered manually by the cashier for takeaway — synchronize instantaneously to the unified KDS board.",
  },
];

export default function KdsFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "Kitchen Display System", href: "/features/kds" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/kds`),
          buildFaqPageSchema(KDS_FAQS, `${APP_CONFIG.baseUrl}/features/kds`),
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
            Kitchen Operations Engine
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Kitchen Display System (KDS) &amp; Live Orders Board
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Built for High-Volume Food Preparation
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Feature TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic&apos;s digital Kitchen Display System replaces lost paper kitchen tickets with a clean, synchronized orders screen. Features <strong>two-tone audio chimes</strong>, four workflow stages (Pending, Preparing, Ready, Paid), and live timer badges so kitchen and espresso teams stay perfectly in sync.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How does a digital KDS outperform traditional paper thermal KOT printers?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Paper KOT slips get dropped, soaked, or mixed up during rush hours, leaving staff blind to order preparation times. A digital KDS provides real-time ticket aging, status transitions, and audio alerts without printer paper jams.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              Cryemic allows chefs to mark dishes &quot;Ready&quot; with one tap, instantly updating the diner&apos;s mobile status screen and alerting floor servers for prompt table delivery.
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            KDS Operational Highlights
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Two-Tone Audio Chimes
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Clear sound notifications cut through kitchen ambient noise when new orders land, ensuring zero overlooked tickets.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Modifier &amp; Allergy Callouts
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Custom milk selections, extra espresso shots, and special notes render with high-contrast badge styling.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Ticket Aging Indicators
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Color-coded timer badges turn amber and rose as tickets approach 15+ minutes, preventing forgotten orders.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Waiter Call Alerts
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                When diners tap &apos;Call Waiter&apos; from their table QR menu, the request appears with audio alerts on the board.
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
            {KDS_FAQS.map((faq, idx) => (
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
            Upgrade your kitchen workflow today
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Full KDS board, counter POS, table QR ordering, and Web Push for ₹499/month flat.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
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