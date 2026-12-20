import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, QrCode, CheckCircle2, Zap, HelpCircle, Smartphone } from "lucide-react";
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
  title: "Frictionless Table QR Code Ordering for Indian Cafés | Cryemic",
  description:
    "Fast mobile QR table menus with dish modifiers, instant cart calculations, and zero app downloads. Built for 4G speeds and high-turnover countertops in India.",
  alternates: {
    canonical: "/features/qr-ordering",
  },
  openGraph: {
    title: "Table QR Code Ordering for Indian Cafés | Cryemic",
    description:
      "Diners scan, customize dish modifiers, and order in under 30 seconds with zero app install required.",
    url: `${APP_CONFIG.baseUrl}/features/qr-ordering`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

const QR_ORDERING_FAQS = [
  {
    question: "Do diners have to download an app or register an account to order?",
    answer:
      "No. Diners point their native phone camera at the table QR code, which opens the café's digital menu in Safari or Chrome. Guests can place orders immediately as a guest without creating an account or entering passwords.",
  },
  {
    question: "Can guests customize modifiers like dairy alternatives and spice levels?",
    answer:
      "Yes. Cryemic supports structured modifier groups with minimum and maximum selection rules (e.g. choose 1 milk: Oat/Almond/Soy, choose extra espresso shot, choose sweetness). All modifier prices dynamically update the cart.",
  },
  {
    question: "How does the kitchen know which table placed the order?",
    answer:
      "Each printed table QR code encodes a unique table identifier (e.g. /cafe-mocha/table-4). When an order is submitted, the ticket instantly appears on the Kitchen Display System stamped with the exact table number.",
  },
  {
    question: "What happens if an item is sold out during service?",
    answer:
      "Counter staff can toggle an item's availability in one tap from the dashboard. The item immediately reflects as 'Sold Out' on diner mobile screens, preventing kitchen bottlenecks.",
  },
  {
    question: "Can someone place fake orders using a screenshot of our table QR code?",
    answer:
      "When you turn on location-aware ordering, dine-in orders are accepted only from diners at your café, so shared QR screenshots can't be used from elsewhere. If a guest's phone blocks location, the order is held for quick staff confirmation instead of going straight to the kitchen.",
  },
];

export default function QrOrderingFeaturePage() {
  const breadcrumbItems = [
    { name: "Features", href: "/features" },
    { name: "QR Table Ordering", href: "/features/qr-ordering" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/features/qr-ordering`),
          buildFaqPageSchema(QR_ORDERING_FAQS, `${APP_CONFIG.baseUrl}/features/qr-ordering`),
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
            Diner Self-Service Ordering
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Frictionless Tabletop QR Code Ordering for Indian Cafés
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
              Cryemic enables guests to scan a table-specific QR code, browse responsive categorized menus, customize dish modifiers (milk type, sweetness, add-ons), and place kitchen tickets in under 30 seconds with <strong>zero mobile app downloads</strong>. Speeds table turnover by 15–20 minutes and reduces order errors during peak hours.
            </p>
          </div>
        </section>

        {/* Answer-First Section */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            How does QR table ordering speed up service during peak café rush hours?
          </h2>
          <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2">
            <p className="text-xs font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Table QR ordering removes the physical bottleneck of waitstaff delivering paper menus and returning to take notes. Diners order immediately upon being seated, orders route directly to the Kitchen Display System (KDS), and servers focus on food delivery.
            </p>
            <p className="text-xs text-[#554D47] leading-relaxed">
              Waiting for a paper menu and for the bill adds avoidable minutes to every table&apos;s dwell time. With Cryemic, diners browse on arrival and settle their bills with one tap, freeing tables for waiting guests.
            </p>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Table QR Ordering Highlights
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Optimized for Indian 4G/5G
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Clean server-rendered markup with zero heavy bloated JavaScript frameworks. Menus load under 1 second on mobile networks.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Location-Aware Ordering
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Orders are accepted only from diners at your café, so shared QR screenshots can&apos;t be used from elsewhere. Menu browsing always stays public.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Veg / Non-Veg Statutory Dots
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Mandatory Indian green (veg) and brown (non-veg) food safety marks clearly rendered on every menu dish.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Live Order Progress Tracking
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Guests watch their ticket progress through Preparing, Ready, and Served states directly on their phone screen.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#E7DFD3] space-y-2 shadow-xs">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Call Waiter &amp; Request Bill
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                One-tap table assistance button alerts staff with audio chimes on the counter POS, rate-limited against spam.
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
            {QR_ORDERING_FAQS.map((faq, idx) => (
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
            Experience the live diner ordering flow
          </h2>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Test the live menu for our sample Indiranagar café, Cafe Mocha.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/cafe-mocha" target="_blank">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                View Live Demo Menu (/cafe-mocha)
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/tools/table-tent-generator">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Generate Table Tent Printables
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}