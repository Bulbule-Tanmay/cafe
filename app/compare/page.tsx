import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Scale, ShieldAlert, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Independent Comparisons: Café Tech & Marketing | Cryemic",
  description:
    "Factual, publicly verifiable comparisons for Indian restaurant operators: Web Push vs WhatsApp Business marketing, and Cryemic POS vs third-party food delivery aggregators.",
  alternates: {
    canonical: "/compare",
  },
  openGraph: {
    title: "Indian Café & Restaurant Tech Comparisons | Cryemic",
    description:
      "Factual comparisons: Web Push vs WhatsApp marketing costs, and 0% commission POS vs 25% aggregator cuts.",
    url: `${APP_CONFIG.baseUrl}/compare`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const COMPARISONS = [
  {
    title: "Web Push Notifications vs. WhatsApp Marketing",
    href: "/compare/web-push-vs-whatsapp-marketing",
    badge: "Marketing ROI",
    desc: "A detailed cost and deliverability comparison: ₹0/msg browser lock-screen push vs ₹0.75–₹0.90/msg WhatsApp Business API conversation fees in India.",
  },
  {
    title: "Cryemic 0% Commission POS vs. Food Delivery Aggregators",
    href: "/compare/cryemic-vs-aggregators",
    badge: "Unit Economics",
    desc: "Why independent Indian cafés lose 20% to 30% on food aggregator apps, and how direct table QR ordering and lock-screen alerts protect bottom-line profits.",
  },
];

export default function CompareHubPage() {
  const breadcrumbItems = [{ name: "Compare", href: "/compare" }];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/compare`),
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
            <Link href="/features" className="hover:text-[#1F1A17]">Features</Link>
            <Link href="/compare" className="text-[#B8402A] font-bold">Compare</Link>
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

      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <Scale className="w-3.5 h-3.5" />
            <span>Factual &amp; Publicly Verifiable Analysis</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            Independent Café Technology Comparisons
          </h1>

          <p className="text-sm text-[#554D47] leading-relaxed">
            Data-backed breakdowns of restaurant marketing channels, delivery economics, and software platforms for Indian food &amp; beverage entrepreneurs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COMPARISONS.map((comp, idx) => (
            <Link
              key={idx}
              href={comp.href}
              className="bg-white p-8 rounded-3xl border border-[#E7DFD3] hover:border-[#B8402A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-6"
            >
              <div className="space-y-3">
                <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#FAF7F2] text-[#6F655C] border border-[#E7DFD3]">
                  {comp.badge}
                </span>
                <h2 className="font-display text-2xl font-bold text-[#1F1A17] group-hover:text-[#B8402A] transition-colors">
                  {comp.title}
                </h2>
                <p className="text-xs text-[#554D47] leading-relaxed">
                  {comp.desc}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 text-xs font-bold text-[#B8402A] pt-2">
                <span>Read In-Depth Comparison</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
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