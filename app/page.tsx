import type { Metadata } from "next";
import Link from "next/link";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/lib/config";
import { InteractiveLandingDemo } from "@/features/marketing/components/interactive-landing-demo";
import { TestimonialSlot } from "@/features/marketing/components/testimonial-slot";

export const metadata: Metadata = {
  title: "Cryemic — Own Your Regulars | Web Push & QR Ordering for Cafés",
  description:
    "Message your regulars directly on their phone screens. No WhatsApp bans, no per-message fees. Collect subscribers seamlessly via table QR ordering and GST billing. ₹499/month flat.",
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

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans selection:bg-[#B8402A]/20 selection:text-[#B8402A]">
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
                for Indian Cafés
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6F655C]">
            <Link href="#why-push" className="hover:text-[#1F1A17] transition-colors">
              Why Push
            </Link>
            <Link href="#how-it-works" className="hover:text-[#1F1A17] transition-colors">
              How it Works
            </Link>
            <Link href="#interactive-demo" className="hover:text-[#1F1A17] transition-colors">
              Live Demo
            </Link>
            <Link href="#features" className="hover:text-[#1F1A17] transition-colors">
              POS &amp; QR
            </Link>
            <Link href="#pricing" className="hover:text-[#1F1A17] transition-colors">
              Pricing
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
                Start Free Trial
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

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link href="/signup">
                <Button size="lg" className="w-full sm:w-auto h-12 px-6 font-bold text-sm bg-[#B8402A] hover:bg-[#A03520] text-white shadow-sm">
                  Start 14-Day Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/cafe-mocha" target="_blank">
                <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-6 font-bold text-sm border-[#D5CABE] bg-white hover:bg-[#FAF7F2] text-ink">
                  <Coffee className="w-4 h-4 mr-2 text-primary" />
                  View Diner Experience (/cafe-mocha)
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

          {/* Right: Phone Mockup Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[320px] bg-[#121316] p-4 pt-6 pb-8 rounded-[40px] shadow-2xl border-4 border-[#25272E] text-white relative select-none">
              {/* Dynamic Island / Speaker Pill */}
              <div className="w-24 h-4 bg-black rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#1F2024] ml-8" />
              </div>

              {/* Time display */}
              <div className="text-center space-y-1 mb-8">
                <p className="text-[10px] text-white/60 font-medium tracking-wide">Friday, 20 November</p>
                <p className="font-display text-5xl font-light tracking-tight text-white/95">16:42</p>
              </div>

              {/* Realistic Lockscreen Notification Card */}
              <div className="bg-white/95 backdrop-blur-md rounded-[18px] p-3.5 text-ink shadow-xl border border-white/30 space-y-2">
                <div className="flex items-center justify-between pb-1.5 border-b border-black/5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-[4px] bg-[#B8402A] flex items-center justify-center text-white">
                      <Bell className="w-2.5 h-2.5" />
                    </div>
                    <span className="text-[10px] font-bold text-ink uppercase tracking-wider">
                      Cafe Mocha · Indiranagar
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

              <div className="mt-14 text-center">
                <div className="w-32 h-1 bg-white/40 rounded-full mx-auto" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem / Solution: WhatsApp vs Owned Channel */}
      <section id="why-push" className="border-t border-[#E7DFD3] bg-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              The Marketing Reality
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
              Why Indian cafés struggle to retain regulars
            </h2>
            <p className="text-sm text-[#554D47] leading-relaxed">
              Food delivery aggregators keep your customer data and charge 20% to 30%. WhatsApp Business marketing charges per message and bans numbers unpredictably. Here is how Cryemic changes the game:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Old Way: WhatsApp Broadcasts */}
            <div className="p-8 rounded-[24px] border border-line bg-[#FDF8F6] space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">The WhatsApp Trap</h3>
                  <p className="text-xs text-muted">What most cafés rely on today</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-[#554D47]">
                <div className="flex items-start gap-3">
                  <span className="font-bold text-rose-600 text-sm">✕</span>
                  <p><strong>₹0.75 to ₹0.90 per message:</strong> Broadcasting to 1,000 customers costs ₹800+ every single time.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-bold text-rose-600 text-sm">✕</span>
                  <p><strong>Meta Template Approvals:</strong> You cannot spontaneously broadcast a rainy-day discount without pre-approval delays.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-bold text-rose-600 text-sm">✕</span>
                  <p><strong>Frequent Number Bans:</strong> Mark a few broadcasts as spam and Meta disables your official business line without recourse.</p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-bold text-rose-600 text-sm">✕</span>
                  <p><strong>Zero Attribution:</strong> You have no idea how many orders or ₹ revenue your broadcast actually drove.</p>
                </div>
              </div>
            </div>

            {/* The Cryemic Way: Owned Push Notifications */}
            <div className="p-8 rounded-[24px] border-2 border-primary bg-primary/5 space-y-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shadow-xs">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-ink">The Cryemic Push Channel</h3>
                  <p className="text-xs text-primary font-semibold">Your own unbannable audience</p>
                </div>
              </div>

              <div className="space-y-4 text-xs text-[#1F1A17]">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong>₹0 Per Send:</strong> Unlimited notifications included in your ₹499/month plan. Send 100 or 10,000 alerts with zero extra fees.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong>Instant Broadcasts:</strong> Write an offer in 30 seconds and send. Built-in IST Quiet Hours automatically protect customer sleep.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong>Zero Ban Risk:</strong> Uses standard W3C Web Push natively built into Chrome, Safari (iOS 16.4+), and Android. No third-party gatekeeper.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p><strong>Exact Revenue Attribution:</strong> See exactly how many clicks, orders, and ₹ revenue each campaign generates.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works: 3 Steps */}
      <section id="how-it-works" className="border-t border-[#E7DFD3] py-20 bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Simple 3-Step Engine
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
              Turn one-time diners into high-frequency regulars
            </h2>
            <p className="text-sm text-[#554D47]">
              You don’t have to push awkward signup sheets or ask for phone numbers at the billing counter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-[20px] border border-line space-y-4 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-display font-black text-lg flex items-center justify-center">
                1
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                Customer Scans &amp; Orders
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Guest scans the table QR tent or counter sticker. The menu loads instantly on 4G with Veg/Non-Veg filters, modifiers, and zero app download.
              </p>
            </div>

            <div className="bg-white p-7 rounded-[20px] border border-line space-y-4 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-display font-black text-lg flex items-center justify-center">
                2
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                One-Tap Push Opt-In
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Right after placing an order, a gentle bottom prompt asks: <em>“Get exclusive weekend offers from us?”</em> In one tap, the diner is subscribed.
              </p>
            </div>

            <div className="bg-white p-7 rounded-[20px] border border-line space-y-4 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary font-display font-black text-lg flex items-center justify-center">
                3
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                Broadcast &amp; Fill Slow Hours
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Launch a 20% off Happy Hour or new bakery drop. Tap Send. The notification lands right on their lock screen and routes back to your menu.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Demo */}
      <section id="interactive-demo" className="border-t border-[#E7DFD3] bg-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              Try It Live Right Now
            </Badge>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Compose a message and see the result
            </h2>
            <p className="text-xs sm:text-sm text-[#554D47]">
              This is 100% interactive. Type your café name and promo below to see what your regulars will see on their mobile phones.
            </p>
          </div>

          <InteractiveLandingDemo />
        </div>
      </section>

      {/* Supporting Superpowers: POS, KDS, GST Billing */}
      <section id="features" className="border-t border-[#E7DFD3] bg-[#FAF7F2] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
              The Supporting POS Engine
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
              Everything else you need to run your café smoothly
            </h2>
            <p className="text-xs sm:text-sm text-[#554D47]">
              Push notifications bring regulars back; our ultra-fast POS and ordering suite powers your daily operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-[20px] border border-line bg-white space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-line flex items-center justify-center text-primary">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                4G QR Ordering
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Optimized for mid-range Android and iPhones. Zero heavy scripts, instant load, Veg/Non-Veg toggles, and live bill calculations.
              </p>
            </div>

            <div className="p-6 rounded-[20px] border border-line bg-white space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-line flex items-center justify-center text-primary">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                Kitchen Display (KDS)
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Pleasant two-tone audio chime when orders arrive. 4-column kanban board to Accept, Prepare, and Mark Ready.
              </p>
            </div>

            <div className="p-6 rounded-[20px] border border-line bg-white space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-line flex items-center justify-center text-primary">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                Indian GST Invoicing
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                50/50 CGST &amp; SGST breakdown, round-off to nearest rupee, sequential FY bill numbering, and 80mm thermal receipts.
              </p>
            </div>

            <div className="p-6 rounded-[20px] border border-line bg-white space-y-3 shadow-2xs">
              <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-line flex items-center justify-center text-primary">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-ink">
                Direct NPCI UPI
              </h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Dynamic UPI QR generated on each bill for exact totals. Diners pay via GPay, PhonePe, or Paytm directly into your bank.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Without Fake Proof: Founder Note & Early Access */}
      <section className="border-t border-[#E7DFD3] bg-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
          {/* Founder Note Card */}
          <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-[24px] p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#B8402A] text-white flex items-center justify-center font-display font-bold text-lg">
                S
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-ink">A note from the founder</h3>
                <p className="text-xs text-muted">Satyajit · Founder &amp; Engineer, Cryemic</p>
              </div>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#443C36] leading-relaxed">
              <p>
                Every café owner I talk to in Indiranagar, Bandra, and Hauz Khas tells me the same two things: they are tired of food aggregators taking a 25% cut of their margins, and they are equally tired of getting their WhatsApp Business numbers banned when trying to send weekend specials to their regulars.
              </p>
              <p>
                Cryemic was built to give Indian cafés what big brands build custom apps for — an owned, private notification channel directly on diners’ phone screens. We don’t have fake corporate logos or fabricated reviews to show you. We are launching with an exclusive founding cohort of independent cafés.
              </p>
              <p>
                When you start your trial, you get my personal WhatsApp and email for setup assistance. Your data is isolated in your own tenant database, your consent flows follow strict Indian privacy norms, and your subscription can be cancelled in 1 click at any time.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-semibold text-primary">
              <a href="mailto:satyajit@cryemic.in" className="hover:underline">
                ✉ satyajit@cryemic.in
              </a>
              <span className="text-muted">·</span>
              <a href="tel:+919876543210" className="hover:underline">
                📞 +91 98765 43210 (Direct Support)
              </a>
              <span className="text-muted">·</span>
              <span className="text-[#6F655C]">Based in Bengaluru, India</span>
            </div>
          </div>

          {/* Reserved Testimonial Slot */}
          <TestimonialSlot />
        </div>
      </section>

      {/* Honest Pricing: Single ₹499 Plan */}
      <section id="pricing" className="border-t border-[#E7DFD3] bg-[#FAF7F2] py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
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

          <div className="bg-white rounded-[24px] p-8 sm:p-10 border-2 border-[#B8402A] shadow-lg max-w-xl mx-auto space-y-6">
            <div className="flex items-baseline justify-between border-b border-line pb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B8402A]">
                  Cryemic All-Access Plan
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-5xl font-black tabular-nums text-ink">
                    ₹499
                  </span>
                  <span className="text-xs font-semibold text-muted">/ month (GST-inclusive)</span>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                14-Day Free Trial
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
                <span>Realtime Kitchen Display System (KDS) board</span>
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
                  Start Your 14-Day Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <div className="flex items-center justify-center gap-4 text-[11px] text-muted">
                <span>✓ Cancel anytime with 1 click</span>
                <span>✓ GST invoice provided</span>
                <span>✓ No credit card for trial</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section id="faq" className="border-t border-[#E7DFD3] bg-white py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#554D47]">
              Straightforward answers about our push notifications and POS platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-6 rounded-[16px] border border-line bg-[#FAF7F2] space-y-2">
              <h3 className="text-sm font-bold text-ink">Does push notification work on iPhones (iOS)?</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Yes! Apple added standard W3C Web Push support in iOS 16.4. iPhone users tap “Add to Home Screen” once (our menu guide prompts them cleanly), and they receive lock-screen alerts just like an app installed from the App Store.
              </p>
            </div>

            <div className="p-6 rounded-[16px] border border-line bg-[#FAF7F2] space-y-2">
              <h3 className="text-sm font-bold text-ink">Is it spammy? What about customer consent?</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Push is strictly for marketing offers and promotions. We never send intrusive order-status alerts over push. Diners grant explicit browser permission, can unsubscribe in one tap, and built-in Quiet Hours (10 PM to 8 AM IST) prevent late-night sends.
              </p>
            </div>

            <div className="p-6 rounded-[16px] border border-line bg-[#FAF7F2] space-y-2">
              <h3 className="text-sm font-bold text-ink">How do customers opt in?</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Two easy ways: after placing an order on your table QR menu, a compact prompt invites them to subscribe. You can also print our ready-made tabletop tent cards or counter stickers that link directly to an opt-in page.
              </p>
            </div>

            <div className="p-6 rounded-[16px] border border-line bg-[#FAF7F2] space-y-2">
              <h3 className="text-sm font-bold text-ink">What happens to our customer data?</h3>
              <p className="text-xs text-[#554D47] leading-relaxed">
                Unlike third-party delivery aggregators, Cryemic operates on strict multi-tenant database isolation. Your customer subscriber list and order history belong 100% to your café and are never shared or resold.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="border-t border-[#E7DFD3] bg-[#FAF7F2] py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight">
            Ready to turn one-time diners into regulars?
          </h2>
          <p className="text-sm sm:text-base text-[#554D47] max-w-xl mx-auto leading-relaxed">
            Join the founding cohort of cafés taking back control of their customer communication. Start your 14-day free trial in under 3 minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 font-bold text-sm bg-[#B8402A] hover:bg-[#A03520] text-white shadow-xs">
                Start 14-Day Free Trial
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

      {/* Footer */}
      <footer className="border-t border-[#E7DFD3] bg-white py-12 mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-[#6F655C]">
          <div className="flex items-center gap-2.5 font-display font-bold text-[#1F1A17]">
            <div className="w-7 h-7 rounded-[8px] bg-[#B8402A] flex items-center justify-center text-white">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <span>{APP_CONFIG.name}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <Link href="/pricing" className="hover:text-ink transition-colors font-medium">Pricing</Link>
            <Link href="/cafe-mocha" target="_blank" className="hover:text-ink transition-colors font-medium">Sample Menu</Link>
            <Link href="/contact" className="hover:text-ink transition-colors font-medium">Contact</Link>
            <Link href="/privacy" className="hover:text-ink transition-colors font-medium">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-ink transition-colors font-medium">Terms of Service</Link>
            <Link href="/refund" className="hover:text-ink transition-colors font-medium">Refund Policy</Link>
          </div>

          <p>© 2026 Cryemic Technologies. Built with pride for Indian Cafés.</p>
        </div>
      </footer>
    </div>
  );
}
