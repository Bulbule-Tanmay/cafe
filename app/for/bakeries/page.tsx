import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Cake, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Bakery POS & Hot Batch Web Push Marketing | Cryemic",
  description:
    "Point-of-sale and marketing software for Indian artisan bakeries, patisseries, and cake shops. Broadcast hot batch alerts, manage quick counter takeaway, and track raw flour/butter inventory.",
  alternates: {
    canonical: "/for/bakeries",
  },
  openGraph: {
    title: "Cryemic for Artisan Indian Bakeries & Patisseries",
    description:
      "Broadcast fresh sourdough and pastry batch alerts to diner lock-screens for ₹0 per message.",
    url: `${APP_CONFIG.baseUrl}/for/bakeries`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const BAKERIES_FAQS = [
  {
    question: "How do fresh batch alerts help bakeries clear daily stock?",
    answer:
      "Artisan bakeries operate on strict shelf-life constraints. When a fresh batch of sourdough or croissants leaves the oven at 3:00 PM, managers can trigger a Web Push notification to local subscribers, driving footfall before closing.",
  },
  {
    question: "How does raw inventory deduction work for baking recipes?",
    answer:
      "When a cake or bread loaf is sold, Cryemic automatically deducts raw flour, butter, sugar, and packaging quantities from stock records, identifying shrinkage and portioning variance.",
  },
];

export default function ForBakeriesPage() {
  const breadcrumbItems = [
    { name: "Solutions", href: "/for" },
    { name: "Bakeries & Patisseries", href: "/for/bakeries" },
  ];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/for/bakeries`),
          buildFaqPageSchema(BAKERIES_FAQS, `${APP_CONFIG.baseUrl}/for/bakeries`),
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
            <Link href="/features" className="hover:text-[#0f1a0c]">Features</Link>
            <Link href="/for" className="text-[#167a00] font-bold">Solutions</Link>
            <Link href="/glossary" className="hover:text-[#0f1a0c]">Glossary</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">Staff Login</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#167a00] hover:bg-[#0f5c00] text-white">
                Register Bakery
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <section className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#167a00]/10 text-[#167a00] border-[#167a00]/20">
            Artisan Bakeries &amp; Cake Shops
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#0f1a0c] tracking-tight leading-tight">
            POS &amp; Direct Marketing for Indian Artisan Bakeries
          </h1>
          <p className="text-sm text-[#3b4836]">
            Last updated: November 21, 2026 · Purpose-Built for Fresh Daily Bakes
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#d7e3d0] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#167a00] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Bakery Solution TL;DR</span>
            </div>
            <p className="text-[#3b4836] leading-relaxed">
              Cryemic empowers bakeries and patisseries to broadcast <strong>hot batch alerts directly to nearby customer lock-screens for ₹0</strong>, handle rapid counter parcel checkout with 80mm thermal receipts, and eliminate raw ingredient wastage with recipe-based inventory deductions.
            </p>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Bakery Operational Capabilities
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Hot Batch Lock-Screen Broadcasts
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Notify neighborhood regulars the moment fresh sourdough, croissants, or tea cakes come out of the oven.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Fast Takeaway Counter POS
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Key in takeaway orders in 2 taps. Print 80mm thermal bills or dispatch paperless receipts via WhatsApp.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Flour &amp; Dairy Inventory Tracking
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Automatic ingredient deduction on bill settlement prevents baking ingredient theft and unrecorded wastage.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#d7e3d0] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#0f1a0c] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Dynamic Bharat UPI Payments
              </h3>
              <p className="text-xs text-[#3b4836] leading-relaxed">
                Exact bill amounts encoded on dynamic UPI QR codes. Diners pay via GPay or PhonePe with 0% commission.
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {BAKERIES_FAQS.map((faq, idx) => (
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

        {/* CTA */}
        <section className="bg-white p-8 rounded-3xl border border-[#d7e3d0] text-center space-y-4 shadow-xs">
          <h2 className="font-display text-2xl font-bold text-[#0f1a0c]">
            Clear daily bakes and grow regular footfalls
          </h2>
          <p className="text-xs text-[#3b4836] max-w-md mx-auto">
            Full bakery POS, inventory deduction, and Web Push for ₹499/month flat.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] text-white">
                Register Bakery (₹499/mo)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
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