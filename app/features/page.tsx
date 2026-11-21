import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  UtensilsCrossed,
  Bell,
  QrCode,
  Receipt,
  Smartphone,
  Tv2,
  Package,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Complete Features: Café POS, QR Ordering & Web Push | Cryemic",
  description:
    "Explore Cryemic's all-in-one feature suite for Indian food & beverage operators: lock-screen Web Push marketing, table QR ordering, Indian GST billing, dynamic UPI QR, KDS, and inventory.",
  alternates: {
    canonical: "/features",
  },
  openGraph: {
    title: "Cryemic Features Suite | Indian Café & Restaurant Software",
    description:
      "All-in-one POS, table QR ordering, 50/50 CGST & SGST billing, dynamic UPI, and lock-screen Web Push.",
    url: `${APP_CONFIG.baseUrl}/features`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const FEATURES = [
  {
    title: "Lock-Screen Web Push Marketing",
    href: "/features/web-push",
    icon: Bell,
    badge: "Growth Engine (USP)",
    desc: "Broadcast offers directly to diner phone screens for ₹0 per message. Zero WhatsApp fees, zero de-platforming bans, and real-time rupee revenue attribution.",
  },
  {
    title: "Frictionless Table QR Ordering",
    href: "/features/qr-ordering",
    icon: QrCode,
    badge: "Diner Experience",
    desc: "Table-specific digital menus with dish modifiers, instant cart validation, and zero app downloads. Orders route straight to the kitchen.",
  },
  {
    title: "Statutory Indian GST Billing",
    href: "/features/gst-billing",
    icon: Receipt,
    badge: "Statutory Compliance",
    desc: "Automatic 50/50 CGST & SGST calculation (2.5% + 2.5%), rupee round-off, sequential FY invoice numbering, and 80mm thermal receipts.",
  },
  {
    title: "Dynamic NPCI UPI QR Settlement",
    href: "/features/upi-qr",
    icon: Smartphone,
    badge: "0% Commission",
    desc: "Dynamic Bharat UPI QR codes generated on each bill for exact totals. Diners pay via GPay, PhonePe, or Paytm straight into your bank account.",
  },
  {
    title: "Kitchen Display System (KDS)",
    href: "/features/kds",
    icon: Tv2,
    badge: "Kitchen Operations",
    desc: "Real-time orders kanban board with two-tone web audio chimes. Eliminates paper ticket confusion during peak morning and weekend rush hours.",
  },
  {
    title: "Raw Materials & Inventory Tracking",
    href: "/features/inventory",
    icon: Package,
    badge: "Cost Control",
    desc: "Recipe-based ingredient deduction on bill settlement, low-stock alerts, and manual wastage movement logging with reason codes.",
  },
];

export default function FeaturesHubPage() {
  const breadcrumbItems = [{ name: "Features", href: "/features" }];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features`),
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

      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>The Complete Café Operating Platform</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            Engineered for High-Volume Countertops in India
          </h1>

          <p className="text-sm text-[#554D47] leading-relaxed">
            Every feature in Cryemic is built to solve operational friction: fast ordering on 4G networks, statutory tax accuracy, 0% commission payment settlement, and zero-fee customer remarketing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <Link
                key={idx}
                href={feat.href}
                className="bg-white p-6 rounded-3xl border border-[#E7DFD3] hover:border-[#B8402A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] text-[#B8402A] flex items-center justify-center border border-[#E7DFD3] group-hover:bg-[#B8402A] group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#FAF7F2] text-[#6F655C] border border-[#E7DFD3]">
                      {feat.badge}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#1F1A17] group-hover:text-[#B8402A] transition-colors">
                    {feat.title}
                  </h2>
                  <p className="text-xs text-[#554D47] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#B8402A] pt-2">
                  <span>Explore Feature</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Banner CTA */}
        <div className="bg-white p-8 rounded-3xl border border-[#E7DFD3] text-center space-y-4 shadow-xs">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Get all 6 modules for ₹499 per month flat
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Zero order commission. No hardware to purchase. Live in under 5 minutes.
          </p>
          <div className="pt-2">
            <Link href="/signup">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Your Café Station
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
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