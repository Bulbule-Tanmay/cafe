import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, Coffee, Cake, Utensils, Flame, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "POS & QR Ordering Solutions by Outlet Type | Cryemic",
  description:
    "Tailored point-of-sale, tabletop QR ordering, GST billing, and lock-screen Web Push marketing software for Indian cafés, artisan bakeries, casual restaurants, and cloud kitchens.",
  alternates: {
    canonical: "/for",
  },
  openGraph: {
    title: "Cryemic Solutions for Indian Food Outlets",
    description:
      "Purpose-built restaurant POS & marketing software for cafés, bakeries, restaurants, and cloud kitchens in India.",
    url: `${APP_CONFIG.baseUrl}/for`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const PERSONAS = [
  {
    title: "For Specialty Cafés & Coffee Roasters",
    href: "/for/cafes",
    icon: Coffee,
    badge: "Espresso & Pour-Over",
    desc: "Speed up morning rushes with mobile QR ordering, custom milk/roast modifiers, and rainy-day Web Push coffee broadcasts.",
  },
  {
    title: "For Artisan Bakeries & Patisseries",
    href: "/for/bakeries",
    icon: Cake,
    badge: "Fresh Bakes & Pastries",
    desc: "Broadcast hot batch alerts when sourdough leaves the oven, manage quick counter takeaway orders, and eliminate inventory wastage.",
  },
  {
    title: "For Casual Dining & Bistros",
    href: "/for/restaurants",
    icon: Utensils,
    badge: "Dine-In Operations",
    desc: "Table-specific QR ordering, real-time Kitchen Display System (KDS), statutory 50/50 CGST & SGST billing, and dynamic UPI QR receipts.",
  },
  {
    title: "For Cloud Kitchens & Takeaway Counters",
    href: "/for/cloud-kitchens",
    icon: Flame,
    badge: "Delivery & QSR",
    desc: "0% commission direct counter POS, digital WhatsApp receipts, and zero-fee customer push remarketing without aggregator dependency.",
  },
];

export default function ForHubPage() {
  const breadcrumbItems = [{ name: "Solutions", href: "/for" }];

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/for`),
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
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#167a00]/10 border border-[#167a00]/20 text-[#167a00] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tailored Food &amp; Beverage Architecture</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#0f1a0c] tracking-tight">
            Built for Your Specific F&amp;B Operating Model
          </h1>

          <p className="text-sm text-[#3b4836] leading-relaxed">
            Whether you operate an artisan coffee shop in Indiranagar, a French patisserie in Bandra, or a cloud kitchen in Gurgaon, Cryemic fits your countertop workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PERSONAS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Link
                key={idx}
                href={item.href}
                className="bg-white p-8 rounded-3xl border border-[#d7e3d0] hover:border-[#167a00] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#eef7e7] text-[#167a00] flex items-center justify-center border border-[#d7e3d0] group-hover:bg-[#167a00] group-hover:text-white transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#eef7e7] text-[#3b4836] border border-[#d7e3d0]">
                      {item.badge}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-[#0f1a0c] group-hover:text-[#167a00] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-xs text-[#3b4836] leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 text-xs font-bold text-[#167a00] pt-2">
                  <span>Explore Outlet Solution</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-[#d7e3d0] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#3b4836]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}