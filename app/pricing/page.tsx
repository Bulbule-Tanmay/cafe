import { Metadata } from "next";
import Link from "next/link";
import {
  UtensilsCrossed,
  CheckCircle2,
  ArrowRight,
  Bell,
  Smartphone,
  ShieldCheck,
  Zap,
  HelpCircle,
  Receipt,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { APP_CONFIG } from "@/lib/config";
import {
  JsonLd,
  buildSoftwareApplicationSchema,
  buildOrganizationSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";

export const metadata: Metadata = {
  title: "Pricing — ₹499/Month Flat | Café POS, QR Ordering & Web Push",
  description:
    "₹499/month flat (GST-inclusive). Zero per-message WhatsApp fees, zero percentage commissions. Complete café POS, table QR ordering, Indian GST billing, and lock-screen Web Push marketing.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: `Pricing — ₹499/Month Flat | ${APP_CONFIG.name}`,
    description:
      "One flat plan: ₹499/month (GST-inclusive). Web Push marketing, table QR ordering, and statutory Indian GST billing for cafés and restaurants.",
    url: `${APP_CONFIG.baseUrl}/pricing`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Pricing — ₹499/Month Flat | ${APP_CONFIG.name}`,
    description:
      "One flat plan: ₹499/month. Zero WhatsApp fees, 0% commissions. Full café operating system.",
  },
};

const PRICING_FAQS = [
  {
    question: "How does the 7-day free trial work?",
    answer:
      "When you register, you authorize an autopay mandate (UPI Autopay or card) via Razorpay. Your cafe goes live immediately with full access to POS, live QR ordering, and Web Push. ₹0 is charged today. On day 8, ₹499 (GST-inclusive) is charged unless you cancel beforehand with 1 click from your dashboard.",
  },
  {
    question: "Why web push instead of WhatsApp Business?",
    answer:
      "WhatsApp charges ₹0.75 to ₹0.90 per marketing message in India, requires strict template pre-approvals, and frequently bans café business numbers when broadcast volumes grow. Web push sends directly to your diners' phone screens for ₹0 per message with zero ban risk.",
  },
  {
    question: "Does push work on iPhones (iOS)?",
    answer:
      "Yes! Since iOS 16.4, Apple Safari supports standard W3C Web Push notifications. Diners on iPhone add your café to their home screen in 2 taps, and they receive lock-screen alerts just like an app from the App Store.",
  },
  {
    question: "Do I need to buy expensive POS hardware or printers?",
    answer:
      "No. Cryemic runs entirely in the browser on any smartphone, iPad, tablet, or counter laptop. Thermal 80mm receipts print over standard browser print or USB/Bluetooth, and digital receipts can be sent directly via WhatsApp.",
  },
  {
    question: "Is there any commission taken from my food orders?",
    answer:
      "Zero percent (0%). Cryemic never takes a cut of your diner sales. Diners pay via dynamic UPI QR code or counter cash directly to your restaurant bank account. The only cost is our ₹499/month flat subscription.",
  },
  {
    question: "Can I cancel my monthly subscription anytime?",
    answer:
      "Yes. You can cancel your subscription with one click from your restaurant dashboard under Billing. There are no contracts, no lock-in periods, and your service remains active until the end of your 30-day paid billing cycle.",
  },
  {
    question: "Do you issue valid GST invoices for the ₹499 software fee?",
    answer:
      "Yes. Every successful monthly subscription charge via Razorpay generates a compliant GST invoice detailing CGST and SGST breakdown, available for instant download in your restaurant dashboard for input tax credit (ITC) claims.",
  },
];

export default function PricingPage() {
  const schemaGraph = [
    buildOrganizationSchema(),
    buildSoftwareApplicationSchema(),
    buildFaqPageSchema(PRICING_FAQS, `${APP_CONFIG.baseUrl}/pricing`),
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd graph={schemaGraph} />

      {/* Header */}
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
            <Link href="/" className="hover:text-[#1F1A17] transition-colors">
              Home
            </Link>
            <Link href="/pricing" className="text-[#B8402A] font-bold">
              Pricing
            </Link>
            <Link href="/glossary" className="hover:text-[#1F1A17] transition-colors">
              Glossary
            </Link>
            <Link href="/cafe-mocha" target="_blank" className="hover:text-[#1F1A17] transition-colors">
              Live Demo Café
            </Link>
            <Link href="/contact" className="hover:text-[#1F1A17] transition-colors">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">
                Staff Login
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                Register Café
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero & Main Content */}
      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={[{ name: "Pricing", href: "/pricing" }]} />

        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Badge variant="primary" className="text-xs font-semibold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            One Plan. Zero Surprises.
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            ₹499 per month. Everything included.
          </h1>
          <p className="text-sm sm:text-base text-[#6F655C] leading-relaxed">
            No per-message WhatsApp charges. No percentage cuts from your food sales. Software you own with zero lock-in contracts.
          </p>

          {/* Answer-first TL;DR */}
          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-left text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Pricing TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Cryemic costs <strong>₹499 per month (statutory 18% GST-inclusive)</strong>. There are zero commissions on food orders, zero per-message charges for Web Push campaigns, and zero setup fees. Billing is managed via secure Razorpay recurring autopay and can be cancelled anytime with a single click.
            </p>
          </div>
        </div>

        {/* The Single Pricing Card */}
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border-2 border-[#B8402A] shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#B8402A] text-white text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-bl-xl shadow-xs">
            0% Commission
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B8402A] block">
                Starter Plan · 7-Day Free Trial
              </span>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="font-display text-5xl sm:text-6xl font-black tabular-nums text-[#1F1A17]">
                  ₹499
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#6F655C]">
                  / month (GST-inclusive, after 7-day trial)
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#6F655C] leading-relaxed pt-1">
                Your café gets its own push notification channel to regulars, plus QR ordering and billing to collect subscribers effortlessly.
              </p>
            </div>

            {/* Features Checklist */}
            <div className="border-t border-[#E7DFD3] pt-6 space-y-3.5">
              <span className="text-xs font-bold text-ink uppercase tracking-wide block">
                What you get:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#1F1A17]">
                <div className="flex items-start gap-2.5">
                  <Bell className="w-4 h-4 text-[#B8402A] shrink-0 mt-0.5" />
                  <span className="font-semibold">Direct Web Push Channel (No WhatsApp fees or bans)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Targeted broadcasts (recent 30d visitors, VIPs)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Campaign revenue attribution (track sales in ₹)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Smartphone className="w-4 h-4 text-[#B8402A] shrink-0 mt-0.5" />
                  <span className="font-semibold">Unlimited QR table menus (fast on 4G)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Realtime Kitchen Display (KDS) board with audio chimes</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Statutory Indian GST billing (50/50 CGST &amp; SGST)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Dynamic NPCI UPI QR code generation on bills</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Thermal 80mm print receipts &amp; digital WhatsApp sharing</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Inventory &amp; ingredient deduction with low-stock alerts</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Tenant data isolation &amp; exportable GST reports</span>
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <Link href="/signup" className="block">
                <Button className="w-full py-6 text-sm font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-sm text-white">
                  Start 7-Day Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-[11px] text-[#6F655C]">
                <span>✓ 7 days full access</span>
                <span>✓ Cancel anytime with 1 click</span>
                <span>✓ First charge on day 8</span>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto space-y-6 pt-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold font-display text-[#1F1A17]">
              Pricing &amp; Operational Questions
            </h2>
            <p className="text-xs text-[#6F655C]">
              Honest answers for café operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PRICING_FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2 shadow-xs">
                <h3 className="text-xs font-bold text-[#1F1A17] flex items-start gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-[#B8402A] shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="text-xs text-[#6F655C] leading-relaxed pl-5">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic. Made in Pune, India.
        </div>
      </footer>
    </div>
  );
}