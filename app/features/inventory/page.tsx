import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Package, CheckCircle2, Zap, HelpCircle } from "lucide-react";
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
  title: "Recipe Inventory & Wastage Tracking for Cafés | Cryemic",
  description:
    "Raw materials stock management and recipe-based ingredient deduction on bill settlement. Track coffee beans, milk, dairy, and wastage with low-stock alerts.",
  alternates: {
    canonical: "/features/inventory",
  },
  openGraph: {
    title: "Inventory & Wastage Tracking for Indian Cafés | Cryemic",
    description:
      "Deduct coffee beans, milk, and packaging on order settlement with real-time stock alerts.",
    url: `${APP_CONFIG.baseUrl}/features/inventory`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const INVENTORY_FAQS = [
  {
    question: "How does recipe-based ingredient deduction work on bill settlement?",
    answer:
      "When a dish or beverage is configured, you link raw inventory items with required quantities (e.g., 18g espresso beans, 220ml whole milk for a Cappuccino). Upon bill settlement, Cryemic automatically deducts these exact amounts in a single database transaction.",
  },
  {
    question: "Can staff log kitchen spillage or spoiled inventory?",
    answer:
      "Yes. Staff can record manual wastage movements with reason codes (e.g., spoiled milk, dropped bakery items, espresso calibration waste) for transparent food cost tracking.",
  },
  {
    question: "Does Cryemic send alerts when ingredients run low?",
    answer:
      "Yes. Each inventory ingredient features a configurable low-stock threshold. When quantities dip below this minimum, warning banners appear on the dashboard.",
  },
];

export default function InventoryFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "Inventory & Cost Control", href: "/features/inventory" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/inventory`),
          buildFaqPageSchema(INVENTORY_FAQS, `${APP_CONFIG.baseUrl}/features/inventory`),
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
            Cost &amp; Raw Material Control
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Raw Materials &amp; Recipe Inventory Tracking
          </h1>
          <p className="text-sm text-[#6F655C]">
            Last updated: November 21, 2026 · Built for Indian Food &amp; Beverage Cost Margins
          </p>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Feature TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic links menu items to raw ingredients with fractional deduction rules. When an order settles at the POS or table, coffee beans, dairy, packaging, and bakery dough <strong>deduct automatically from inventory</strong>, preventing unaccounted kitchen shrinkage.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How does automated recipe deduction prevent café inventory shrinkage?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Recipe deduction automatically deducts exact ingredient grammages on every settled bill, revealing variances between theoretical usage and actual stock counts to eliminate theft and over-portioning.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              In specialty coffee roasteries and bakeries, ingredient waste during calibration and preparation averages 8% to 12% of total food costs. Cryemic logs every movement with atomic Postgres concurrency safety.
            </p>
          </div>
        </section>

        {/* Features Grid */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Inventory Management Highlights
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Atomic Stock Deductions
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Postgres stored procedures deduct recipe quantities inside the same transaction as bill payment, eliminating inventory race conditions.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Low-Stock Warning Banners
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Set minimum threshold levels for coffee beans, dairy, and syrups to trigger automatic alert badges before running out mid-service.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Wastage Logging with Reasons
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Record spoilage, machine purging, and damaged stock with explicit reason codes for accurate food cost variance analysis.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Stock Intake &amp; Restock History
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Log vendor deliveries and unit purchase costs with full audit timestamps to track ingredient price inflation over time.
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
            {INVENTORY_FAQS.map((faq, idx) => (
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
            Control your raw ingredient margins today
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Included in the flat ₹499/month Cryemic Starter plan. Zero extra charges.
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