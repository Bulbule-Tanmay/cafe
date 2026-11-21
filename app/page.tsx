import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  UtensilsCrossed,
  Smartphone,
  CheckCircle2,
  ArrowRight,
  Receipt,
  QrCode,
  Bell,
  Clock,
  Sparkles,
  Zap,
  Coffee,
  XCircle,
  HelpCircle,
  TrendingUp,
  ShieldCheck,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/lib/config";
import { TestimonialSlot } from "@/features/marketing/components/testimonial-slot";
import {
  JsonLd,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildSoftwareApplicationSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";

const InteractiveLandingDemo = dynamic(
  () =>
    import("@/features/marketing/components/interactive-landing-demo").then(
      (mod) => mod.InteractiveLandingDemo
    ),
  {
    loading: () => (
      <div className="w-full bg-surface border border-line rounded-[20px] p-6 sm:p-8 min-h-[440px] flex items-center justify-center animate-pulse">
        <div className="text-xs text-muted font-medium">Loading interactive demo...</div>
      </div>
    ),
  }
);

export const metadata: Metadata = {
  title: "Cryemic — Own Your Regulars | Web Push & QR Ordering for Cafés",
  description:
    "Message your regulars directly on their phone screens. No WhatsApp bans, no per-message fees. Collect subscribers seamlessly via table QR ordering and GST billing. ₹499/month flat.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Cryemic — Own Your Regulars | Web Push & QR Ordering for Cafés",
    description:
      "Message your regulars directly on their phone screens. No WhatsApp bans, no per-message fees. ₹499/month flat.",
    url: APP_CONFIG.baseUrl,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cryemic — Own Your Regulars | Web Push & QR Ordering for Cafés",
    description:
      "Message your regulars directly on their phone screens. No WhatsApp bans, no per-message fees. ₹499/month flat.",
  },
};

const HOME_FAQS = [
  {
    question: "Does Web Push work on Apple iPhones and iOS Safari?",
    answer:
      "Yes. Since iOS 16.4, Apple Safari supports standard W3C Web Push notifications on iPhones and iPads. Diners add your café's ordering page to their Home Screen in two taps, after which they receive native lock-screen notifications identical to App Store applications without installing any app.",
  },
  {
    question: "How does Web Push marketing compare to WhatsApp Business API costs in India?",
    answer:
      "WhatsApp Business API charges ₹0.75 to ₹0.90 per marketing conversation in India plus third-party BSP markup fees, costing ₹7,500 to ₹9,000 for 10,000 broadcasts. Cryemic Web Push provides unlimited broadcasts for ₹0 per message within the flat ₹499/month subscription, eliminating per-message expenses.",
  },
  {
    question: "Is Web Push compliant with the Indian Digital Personal Data Protection (DPDP) Act, 2023?",
    answer:
      "Yes. Web Push relies on voluntary, affirmative diner consent managed through native browser permission dialogs. No personal mobile numbers or Aadhaar IDs are required for delivery, subscribers can revoke permissions in one tap from browser settings, and automated Quiet Hours (10 PM to 8 AM IST) prevent night disturbances.",
  },
  {
    question: "How do Indian cafés handle 50/50 CGST and SGST on restaurant bills?",
    answer:
      "Under Indian GST law, standalone non-AC and AC restaurants generally levy 5% GST without Input Tax Credit (ITC), split equally as 2.5% CGST and 2.5% SGST. Cryemic automatically applies this split, rounds the final total to the nearest rupee, and produces compliant sequential fiscal-year tax invoices.",
  },
  {
    question: "Does Cryemic charge any percentage commission on food orders?",
    answer:
      "No. Cryemic charges zero percent (0%) commission on food and beverage sales. Your café keeps 100% of diner bill totals. The only fee is our predictable flat software subscription of ₹499 per month (GST-inclusive).",
  },
  {
    question: "How does dynamic NPCI UPI QR code payment work on bills?",
    answer:
      "Cryemic generates a dynamic Bharat UPI QR code directly on each guest receipt matching the exact bill total down to the rupee. Diners scan with GPay, PhonePe, Paytm, or BHIM, and funds settle instantly directly into your bank account without payment gateway cuts.",
  },
  {
    question: "Do I need to purchase proprietary POS hardware or dedicated touchscreens?",
    answer:
      "No. Cryemic is 100% cloud-based and responsive. Counter staff can manage orders, KDS tickets, and billing on any existing iPad, Android tablet, laptop, or mobile phone. No costly proprietary hardware or multi-year terminal leases are required.",
  },
  {
    question: "Can I connect standard 80mm thermal receipt printers?",
    answer:
      "Yes. Cryemic natively outputs cleanly formatted 80mm thermal receipt layouts compatible with standard USB, Bluetooth, and network thermal printers via native browser printing (ESC/POS compatible). Digital WhatsApp bill links can also be shared with one tap.",
  },
  {
    question: "How quickly can an independent café go live on Cryemic?",
    answer:
      "Setup takes under 5 minutes. You register your outlet, input your UPI ID and GSTIN, add your menu categories and items (or use our AI bulk menu import), generate printable table QR codes, and begin accepting diner orders immediately.",
  },
  {
    question: "How do diners order at the table without downloading an app?",
    answer:
      "Diners point their smartphone camera at the table-specific QR tent card. The browser opens the café's digital menu instantly, where guests customize modifiers (milk type, sweetness, add-ons), place orders, and track preparation status in real-time.",
  },
  {
    question: "Can customers still order at the counter if they prefer not to use QR?",
    answer:
      "Yes. Cryemic includes a full Counter Point of Sale (POS) interface. Cashiers can key in walk-in dine-in orders or takeaway parcels with two taps, print kitchen tickets (KOT), and settle via cash, card, or dynamic UPI QR.",
  },
  {
    question: "What is a Kitchen Display System (KDS) and how does Cryemic provide it?",
    answer:
      "A KDS replaces physical paper kitchen order tickets with a live digital orders screen. Cryemic's live board features two-tone web audio chimes when new tickets arrive and tracks four clear workflow states: Pending, Preparing, Ready, and Paid.",
  },
  {
    question: "How does Cryemic track recipe ingredient inventory and prevent wastage?",
    answer:
      "Each menu item can be linked to raw inventory ingredients with deduction quantities. When an order is settled, ingredients automatically deduct from stock, low-stock warnings alert managers, and manual wastage movements can be logged with reason codes.",
  },
  {
    question: "What happens if a monthly subscription payment fails?",
    answer:
      "If an automated renewal charge fails via Razorpay, Cryemic activates an automatic 3-day grace period during which your POS, KDS, and QR ordering continue operating uninterrupted. You can update payment methods anytime in your billing dashboard.",
  },
  {
    question: "Can I cancel my Cryemic subscription at any time?",
    answer:
      "Yes. You can cancel your recurring monthly subscription with a single click from the restaurant dashboard under Billing. Service remains fully active through the end of your paid 30-day period with no lock-in contracts or exit penalties.",
  },
  {
    question: "Why do WhatsApp Business accounts get banned when marketing cafés?",
    answer:
      "Meta enforces strict spam algorithms and quality ratings on WhatsApp Business phone numbers. If diners mark unsolicited promotional messages as spam, Meta degrades the phone quality rating and permanently blocks the phone number, severing your customer contact channel.",
  },
  {
    question: "How does campaign revenue attribution measure marketing success?",
    answer:
      "When diners tap a Web Push alert or promotional link, Cryemic attaches an attribution token to their session. If the diner orders within 24 hours, the order revenue (in ₹) is attributed to that campaign, showing real ROI on marketing.",
  },
  {
    question: "Can staff members have restricted access permissions?",
    answer:
      "Yes. Cryemic enforces five distinct operational roles: Owner (full administrative access), Manager (menu, tables, inventory, reports), Cashier (POS and bill settlement), Waiter (view tickets and calls), and Super Admin (platform maintenance).",
  },
];

export default function HomePage() {
  const schemaGraph = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
    buildSoftwareApplicationSchema(),
    buildFaqPageSchema(HOME_FAQS, APP_CONFIG.baseUrl),
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans selection:bg-[#B8402A]/20 selection:text-[#B8402A]">
      <JsonLd graph={schemaGraph} />

      {/* Sticky Navigation Header */}
      <header className="border-b border-[#E7DFD3] bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#B8402A] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-[#1F1A17] leading-none block">
                {APP_CONFIG.name}
              </span>
              <span className="text-[10px] text-[#8C827A] font-semibold tracking-wide">
                for Indian Cafés &amp; Restaurants
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6F655C]">
            <Link href="#why-push" className="hover:text-[#1F1A17] transition-colors">
              Why Push
            </Link>
            <Link href="#comparison" className="hover:text-[#1F1A17] transition-colors">
              Push vs WhatsApp
            </Link>
            <Link href="#features" className="hover:text-[#1F1A17] transition-colors">
              POS &amp; QR
            </Link>
            <Link href="/pricing" className="hover:text-[#1F1A17] transition-colors">
              Pricing
            </Link>
            <Link href="/glossary" className="hover:text-[#1F1A17] transition-colors">
              Glossary
            </Link>
            <Link href="#faq" className="hover:text-[#1F1A17] transition-colors">
              FAQ
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/cafe-mocha" target="_blank" className="hidden sm:inline-flex">
              <Button variant="outline" size="sm" className="text-xs font-semibold border-line hover:bg-[#FAF7F2]">
                <Coffee className="w-3.5 h-3.5 mr-1.5 text-primary" />
                Sample Menu
              </Button>
            </Link>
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

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left: Copy & Value Proposition */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>The Independent Café Growth Wedge</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#1F1A17] leading-[1.1]">
              Message your regulars directly.{" "}
              <span className="text-[#B8402A]">No WhatsApp bans.</span> No per-message fees.
            </h1>

            <p className="text-base sm:text-lg text-[#554D47] leading-relaxed max-w-xl">
              When a guest scans your table QR to order, they subscribe to your café in one tap. When Tuesday is quiet or rain pours, broadcast a warm offer directly to their phone lock-screen for ₹0.
            </p>

            {/* Answer-First TL;DR Block for AI & Search Scrapers */}
            <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] shadow-xs text-xs space-y-1.5 max-w-xl">
              <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
                <Zap className="w-3.5 h-3.5" />
                <span>Executive Summary / TL;DR</span>
              </div>
              <p className="text-[#554D47] leading-relaxed">
                <strong>Cryemic</strong> is an Indian café POS and QR table ordering platform (₹499/month flat) with built-in Web Push marketing. It enables café owners to broadcast promotional alerts directly to regular diners&apos; phone lock-screens for ₹0 per message, eliminating WhatsApp per-message fees (₹0.75–₹0.90) and phone number ban risks. Includes statutory 50/50 CGST &amp; SGST billing, 0% commission dynamic UPI QR settlement, and real-time kitchen display.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link href="/signup">
                <Button size="lg" className="w-full sm:w-auto h-12 px-6 font-bold text-sm bg-[#B8402A] hover:bg-[#A03520] text-white shadow-sm">
                  Register Your Café (₹499/mo)
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/cafe-mocha" target="_blank">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-6 font-bold text-sm border-[#D5CABE] bg-white hover:bg-[#FAF7F2] text-ink">
                  <Coffee className="w-4 h-4 mr-2 text-primary" />
                  View Diner Menu (/cafe-mocha)
                </Button>
              </Link>
            </div>

            {/* Micro-trust indicators */}
            <div className="pt-4 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#6F655C]">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                Zero hardware to buy
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                No app install for diners
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ₹499/mo flat · 0% order commission
              </span>
            </div>
          </div>

          {/* Right: Interactive Phone Preview */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[320px] bg-[#121316] p-4 pt-6 pb-8 rounded-[40px] shadow-2xl border-4 border-[#25272E] text-white relative select-none">
              <div className="w-24 h-4 bg-black rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#1F2024] ml-8" />
              </div>

              <div className="text-center space-y-1 mb-8">
                <p className="text-[10px] text-white/60 font-medium tracking-wide">Lock-screen Web Push</p>
                <p className="font-display text-4xl font-light tracking-tight text-white/95">Rainy Afternoon Deal</p>
              </div>

              <div className="bg-white/95 backdrop-blur-md rounded-[18px] p-3.5 text-ink shadow-xl border border-white/30 space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-black/5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-[4px] bg-[#B8402A] flex items-center justify-center text-white">
                      <Bell className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-[10px] font-bold text-ink uppercase tracking-wider">
                      Cafe Mocha (demo)
                    </span>
                  </div>
                  <span className="text-[9px] text-[#6F655C] font-semibold">now</span>
                </div>

                <div className="space-y-1 pt-0.5">
                  <p className="text-xs font-bold text-ink leading-tight">
                    🌧️ Pouring outside? Hot Chocolate treat
                  </p>
                  <p className="text-[11px] text-[#554D47] leading-relaxed">
                    Get a free warm Belgian brownie with any manual brew or latte today. Tap to claim before 7 PM!
                  </p>
                </div>

                <div className="pt-1.5 border-t border-black/5 flex items-center justify-between text-[10px] text-[#B8402A] font-bold">
                  <span>View offer &amp; menu</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Answer-First Section: Why Web Push Over WhatsApp */}
      <section id="why-push" className="border-t border-[#E7DFD3] bg-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Answer-First Analysis
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Why should Indian cafés use Web Push notifications instead of WhatsApp marketing?
            </h2>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
            <p className="text-sm font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Web Push delivers promotional notifications directly to diner mobile lock-screens for ₹0 per message with zero risk of phone number bans. In contrast, WhatsApp Business API costs ₹0.75 to ₹0.90 per message in India and frequently suspends restaurant numbers when recipients mark broadcasts as spam.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="space-y-2 text-xs text-[#554D47]">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Zero Per-Message Cost
              </h3>
              <p>
                Sending 10,000 WhatsApp marketing messages costs between ₹7,500 and ₹9,000 every single campaign. With Cryemic, unlimited Web Push broadcasts are included in your flat ₹499/month fee.
              </p>
            </div>

            <div className="space-y-2 text-xs text-[#554D47]">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Immune to WhatsApp Bans
              </h3>
              <p>
                Meta enforces strict spam and quality rating algorithms on WhatsApp Business accounts. If customers flag broadcasts, your official number is suspended. Web Push runs on open W3C browser protocols with zero deplatforming risk.
              </p>
            </div>

            <div className="space-y-2 text-xs text-[#554D47]">
              <h3 className="font-bold text-sm text-[#1F1A17] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Real-Time ₹ Revenue Attribution
              </h3>
              <p>
                Cryemic measures the exact rupee sales resulting from each broadcast. When diners tap an alert and order within 24 hours, the order is attributed to that campaign so you know your exact ROI.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Semantic Comparison Table: Web Push vs WhatsApp vs SMS vs Email */}
      <section id="comparison" className="border-t border-[#E7DFD3] bg-[#FAF7F2] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Sourced Marketing Matrix
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Web Push vs. WhatsApp vs. SMS vs. Email for Indian Cafés
            </h2>
            <p className="text-xs text-[#6F655C]">
              Operational comparison based on public vendor documentation. Rates change, so confirm current pricing with each vendor.
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-[#E7DFD3] shadow-xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E7DFD3] bg-[#FAF7F2]">
                  <th className="p-3.5 font-bold text-[#1F1A17]">Dimension</th>
                  <th className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">Cryemic Web Push</th>
                  <th className="p-3.5 font-bold text-[#1F1A17]">WhatsApp Business API</th>
                  <th className="p-3.5 font-bold text-[#1F1A17]">Promotional SMS</th>
                  <th className="p-3.5 font-bold text-[#1F1A17]">Email Newsletters</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DFD3] text-[#554D47]">
                <tr>
                  <td className="p-3.5 font-semibold text-[#1F1A17]">Cost per 10,000 Messages</td>
                  <td className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">₹0 (Included in ₹499/mo)</td>
                  <td className="p-3.5">₹7,500 – ₹9,000 (Meta conversation rates)</td>
                  <td className="p-3.5">₹1,500 – ₹2,500 (SMS gateway + DLT fees)</td>
                  <td className="p-3.5">₹300 – ₹1,200 (Mailchimp/Brevo tiers)</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#1F1A17]">Pre-Approval / Template Gate</td>
                  <td className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">None (Instant custom broadcasts)</td>
                  <td className="p-3.5">Mandatory Meta 24–48h template review</td>
                  <td className="p-3.5">Mandatory TRAI DLT template registry</td>
                  <td className="p-3.5">Subject line spam scoring filters</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#1F1A17]">De-Platform / Ban Risk</td>
                  <td className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">Zero (Open W3C browser standard)</td>
                  <td className="p-3.5 text-rose-700 font-semibold">High (Number bans on user spam reports)</td>
                  <td className="p-3.5">Medium (DLT suspension on content mismatch)</td>
                  <td className="p-3.5">Domain blacklisting / spam folder</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#1F1A17]">Delivery Surface</td>
                  <td className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">Phone lock-screen &amp; notification shade</td>
                  <td className="p-3.5">WhatsApp chat inbox (competes with friends)</td>
                  <td className="p-3.5">SMS app (buried under OTPs &amp; spam)</td>
                  <td className="p-3.5">Promotions tab / Junk folder</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#1F1A17]">Sales Revenue Attribution</td>
                  <td className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">Exact ₹ order tracking (24h window)</td>
                  <td className="p-3.5">Untracked unless manual coupon keyed</td>
                  <td className="p-3.5">Untracked unless manual coupon keyed</td>
                  <td className="p-3.5">Click-through tracking only</td>
                </tr>
                <tr>
                  <td className="p-3.5 font-semibold text-[#1F1A17]">DPDP Act 2023 Compliance</td>
                  <td className="p-3.5 font-bold text-[#B8402A] bg-[#B8402A]/5">Built-in browser consent &amp; Quiet Hours</td>
                  <td className="p-3.5">Requires separate opt-in record proof</td>
                  <td className="p-3.5">DND registry scrub mandatory</td>
                  <td className="p-3.5">Unsubscribe link required</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-[#6F655C] text-center">
            Sources: Meta Business Help Center (WhatsApp Business pricing for India), Apple Developer Web Push documentation, TRAI TCCCPR regulations. Pricing and rules change, so confirm current figures with each source.
          </p>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section id="interactive-demo" className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <InteractiveLandingDemo />
      </section>

      {/* POS & QR Ordering Answer-First Overview */}
      <section id="features" className="border-t border-[#E7DFD3] bg-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Operations Engine
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              How do table QR ordering, GST billing, and dynamic UPI work on Cryemic?
            </h2>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] space-y-2">
            <p className="text-sm font-semibold text-[#1F1A17] leading-relaxed">
              <strong>Direct Answer:</strong> Diners scan tabletop QR codes to customize dishes and place orders with zero app installs. The kitchen receives tickets on a real-time KDS screen with audio chimes. Counter staff bill the order with statutory 50/50 CGST &amp; SGST breakdown and a dynamic UPI QR code that deposits money directly into the café&apos;s bank account with 0% commission.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-5 rounded-2xl border border-[#E7DFD3] bg-white space-y-2.5 shadow-xs">
              <QrCode className="w-6 h-6 text-[#B8402A]" />
              <h3 className="font-bold text-sm text-[#1F1A17]">Frictionless QR Menus</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Fast loading on 4G networks. Guests customize milk choices, sweetness, and toppings without downloading any application.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-[#E7DFD3] bg-white space-y-2.5 shadow-xs">
              <Bell className="w-6 h-6 text-[#B8402A]" />
              <h3 className="font-bold text-sm text-[#1F1A17]">Real-Time KDS Board</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Two-tone audio chimes notify kitchen and baristas when orders arrive. 4-column kanban board tracks ticket progress.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-[#E7DFD3] bg-white space-y-2.5 shadow-xs">
              <Receipt className="w-6 h-6 text-[#B8402A]" />
              <h3 className="font-bold text-sm text-[#1F1A17]">Statutory GST Billing</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                50/50 CGST and SGST tax calculation, rupee round-off, fiscal-year sequential invoice numbering, and 80mm thermal receipts.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-[#E7DFD3] bg-white space-y-2.5 shadow-xs">
              <Smartphone className="w-6 h-6 text-[#B8402A]" />
              <h3 className="font-bold text-sm text-[#1F1A17]">Dynamic UPI QR Codes</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Generated per order on receipts for exact bill totals. Diners scan with GPay, PhonePe, or Paytm for 0% commission settlement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Note & Anti-Fake Stance */}
      <section className="border-t border-[#E7DFD3] bg-[#FAF7F2] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="bg-white border border-[#E7DFD3] rounded-3xl p-8 sm:p-10 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#B8402A] text-white flex items-center justify-center font-display font-bold text-lg">
                T
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[#1F1A17]">
                  A Direct Note from {APP_CONFIG.founder.name}, Founder
                </h3>
                <p className="text-xs text-[#6F655C]">
                  Independent Software Built in Pune, India
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-[#554D47] leading-relaxed">
              <p>
                Cryemic was built to give Indian cafés what big brands build custom apps for — an owned, private notification channel directly on diners&apos; phone screens. We don&apos;t have fake corporate logos or fabricated reviews to show you. We are launching with an exclusive founding cohort of independent cafés.
              </p>
              <p>
                When you register, you get direct access to our engineering team for setup assistance. Your data is isolated in your own tenant database via PostgreSQL RLS, your consent flows follow strict Indian privacy norms under the DPDP Act 2023, and your subscription can be cancelled in 1 click at any time.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#B8402A]">
              <a href={`mailto:${APP_CONFIG.supportEmail}`} className="hover:underline">
                ✉ {APP_CONFIG.supportEmail}
              </a>
              <span className="text-muted">·</span>
              <a href={`tel:${APP_CONFIG.supportPhoneHref}`} className="hover:underline">
                📞 {APP_CONFIG.supportPhone}
              </a>
              <span className="text-muted">·</span>
              <a
                href={APP_CONFIG.founder.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                LinkedIn
              </a>
              <span className="text-muted">·</span>
              <span className="text-[#6F655C]">Based in Pune, India</span>
            </div>
          </div>

          <TestimonialSlot />
        </div>
      </section>

      {/* Honest Pricing: Single ₹499 Plan */}
      <section id="pricing" className="border-t border-[#E7DFD3] bg-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Honest, Predictable Pricing
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
              One simple price. No surprises.
            </h2>
            <p className="text-xs sm:text-sm text-[#554D47]">
              No tiers. No per-message surcharges. No commission on food orders.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 sm:p-10 border-2 border-[#B8402A] shadow-lg max-w-xl mx-auto space-y-6">
            <div className="flex items-baseline justify-between border-b border-[#E7DFD3] pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B8402A]">
                  Cryemic Starter Plan
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-5xl font-black tabular-nums text-ink">
                    ₹499
                  </span>
                  <span className="text-xs font-semibold text-muted">/ month (GST-inclusive)</span>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                0% Commission
              </span>
            </div>

            <div className="space-y-3 text-xs text-ink">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Unlimited Web Push marketing campaigns &amp; broadcasts</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Campaign revenue attribution (track sales directly in ₹)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Unlimited QR table menus (fast on 4G, zero app download)</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Realtime Kitchen Display System (KDS) board with audio chimes</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Statutory Indian GST billing &amp; 80mm thermal receipts</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Dynamic NPCI UPI QR code generation on bills</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>0% commission on all food &amp; beverage sales</span>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <Link href="/signup" className="block">
                <Button size="lg" className="w-full h-12 text-sm font-bold bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                  Register Your Café (₹499/mo)
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <div className="flex items-center justify-center gap-4 text-[11px] text-muted">
                <span>✓ Cancel anytime with 1 click</span>
                <span>✓ GST invoice provided</span>
                <span>✓ Instant self-serve activation</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Expanded 18-Question FAQ Section */}
      <section id="faq" className="border-t border-[#E7DFD3] bg-[#FAF7F2] py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Operator Knowledge Base
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#554D47]">
              Factual, transparent answers for Indian café and restaurant operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {HOME_FAQS.map((faq, i) => (
              <div key={i} className="p-6 rounded-2xl border border-[#E7DFD3] bg-white space-y-2 shadow-xs">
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
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="border-t border-[#E7DFD3] bg-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
            Ready to turn one-time diners into regulars?
          </h2>
          <p className="text-sm sm:text-base text-[#554D47] max-w-xl mx-auto leading-relaxed">
            Join the founding cohort of cafés taking back control of their customer communication. Go live with table QR menus and GST billing in under 5 minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 font-bold text-sm bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                Register Your Café Station
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/cafe-mocha" target="_blank">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-6 font-bold text-sm border-line bg-white hover:bg-[#FAF7F2] text-ink">
                Test Live Customer Menu (/cafe-mocha)
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer with Semantic Internal Links */}
      <footer className="border-t border-[#E7DFD3] bg-white py-12 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs text-[#6F655C]">
            <div className="space-y-2">
              <span className="font-bold text-[#1F1A17] block">Product</span>
              <ul className="space-y-1.5">
                <li><Link href="#why-push" className="hover:text-[#B8402A]">Web Push Marketing</Link></li>
                <li><Link href="#features" className="hover:text-[#B8402A]">Table QR Ordering</Link></li>
                <li><Link href="#features" className="hover:text-[#B8402A]">Indian GST Invoicing</Link></li>
                <li><Link href="#features" className="hover:text-[#B8402A]">Dynamic UPI QR</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-[#1F1A17] block">Resources</span>
              <ul className="space-y-1.5">
                <li><Link href="/glossary" className="hover:text-[#B8402A]">Restaurant Tech Glossary</Link></li>
                <li><Link href="/cafe-mocha" target="_blank" className="hover:text-[#B8402A]">Live Diner Demo Menu</Link></li>
                <li><Link href="/pricing" className="hover:text-[#B8402A]">Pricing (₹499/mo)</Link></li>
                <li><Link href="/llms.txt" className="hover:text-[#B8402A]">llms.txt (AI Index)</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-[#1F1A17] block">Company</span>
              <ul className="space-y-1.5">
                <li><Link href="/about" className="hover:text-[#B8402A]">About Cryemic</Link></li>
                <li><Link href="/contact" className="hover:text-[#B8402A]">Contact Support</Link></li>
                <li><Link href="/login" className="hover:text-[#B8402A]">Staff Portal Login</Link></li>
                <li><Link href="/signup" className="hover:text-[#B8402A]">Register Outlet</Link></li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-[#1F1A17] block">Legal</span>
              <ul className="space-y-1.5">
                <li><Link href="/privacy" className="hover:text-[#B8402A]">Privacy Policy (DPDP)</Link></li>
                <li><Link href="/terms" className="hover:text-[#B8402A]">Terms of Service</Link></li>
                <li><Link href="/refund" className="hover:text-[#B8402A]">Refund Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-[#E7DFD3] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6F655C]">
            <div className="flex items-center gap-2.5 font-display font-bold text-[#1F1A17]">
              <div className="w-7 h-7 rounded-[8px] bg-[#B8402A] flex items-center justify-center text-white">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <span>{APP_CONFIG.name} Technologies</span>
            </div>
            <p>© 2026 Cryemic. Made in Pune, India.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}