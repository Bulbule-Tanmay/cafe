import { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: `Pricing — ${APP_CONFIG.name} Restaurant POS & QR Ordering`,
  description:
    "Simple, transparent monthly subscription for Indian cafés and restaurants. ₹499/month flat (GST-inclusive). Zero commission on food orders.",
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col">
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
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520]">
                Register Café
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 max-w-5xl mx-auto px-6 py-16 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Badge variant="primary" className="text-xs font-semibold">
            Predictable Pricing
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            One flat plan. Zero commission on food orders.
          </h1>
          <p className="text-sm sm:text-base text-[#6F655C] leading-relaxed">
            Unlike aggregators that take 15% to 30% from every ticket, Cryemic provides software you own. You collect 100% of diner cash and UPI directly into your bank.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          {/* Starter Plan (Active Launch Plan) */}
          <div className="bg-white rounded-3xl p-8 border-2 border-[#B8402A] shadow-lg flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#B8402A] text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-bl-xl">
              Monthly Subscription
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-xl font-black text-[#1F1A17] font-display">
                  Starter Plan
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-5xl font-black tabular-nums text-[#1F1A17]">
                    ₹499
                  </span>
                  <span className="text-xs font-semibold text-[#6F655C]">
                    / month (GST-inclusive)
                  </span>
                </div>
                <p className="text-xs text-[#6F655C]">
                  Full access to live ordering, counter POS, kitchen display, table QR menus, and billing.
                </p>
              </div>

              {/* Features Checklist */}
              <div className="space-y-3 text-xs text-[#1F1A17] border-t border-[#E7DFD3] pt-6">
                {[
                  "Unlimited QR code tables & customer mobile menus",
                  "Realtime kitchen display (KDS) board with audio chimes",
                  "Touch-friendly POS counter order terminal",
                  "Indian GST compliant billing (CGST & SGST 50/50 split)",
                  "Dynamic NPCI UPI QR generation on bills (GPay, PhonePe, Paytm)",
                  "Print-ready 80mm thermal receipt & WhatsApp share",
                  "Inventory tracking with raw material deduction",
                  "Sales analytics, item reports, and CSV export",
                  `Public Google-indexable menu (${APP_CONFIG.domain}/your-cafe)`,
                  "Secure Razorpay recurring autopay billing",
                ].map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6 space-y-2">
              <Link href="/signup" className="block">
                <Button className="w-full py-6 text-sm font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-sm">
                  Register Your Restaurant
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <p className="text-[11px] text-center text-[#6F655C]">
                Setup takes under 5 minutes. Go live instantly upon subscription.
              </p>
            </div>
          </div>

          {/* Pro Plan (Placeholder / Coming Soon) */}
          <div className="bg-white/60 rounded-3xl p-8 border border-[#E7DFD3] shadow-xs flex flex-col justify-between opacity-75 relative">
            <div className="absolute top-0 right-0 bg-[#6F655C] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-bl-xl">
              Coming Soon
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="text-xl font-black text-[#1F1A17] font-display">
                  Pro Plan
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-5xl font-black tabular-nums text-muted">
                    ₹1,499
                  </span>
                  <span className="text-xs font-semibold text-muted">
                    / month
                  </span>
                </div>
                <p className="text-xs text-muted">
                  Advanced multi-outlet management, customer loyalty rewards, and automated aggregator sync.
                </p>
              </div>

              {/* Features Checklist */}
              <div className="space-y-3 text-xs text-muted border-t border-[#E7DFD3] pt-6">
                {[
                  "Everything in Starter Plan",
                  "Multi-outlet chain management from single login",
                  "Customer loyalty points & discount vouchers",
                  "Swiggy & Zomato order consolidation",
                  "Raw material recipe cost optimization",
                  "Priority WhatsApp support line",
                ].map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-muted shrink-0 mt-0.5" />
                    <span className="font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <Button disabled variant="secondary" className="w-full py-6 text-sm font-bold cursor-not-allowed">
                Available Later in 2026
              </Button>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto space-y-6 pt-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold font-display text-[#1F1A17]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-[#6F655C]">
              Everything you need to know about Cryemic subscriptions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Do I need to buy thermal printers or specialized hardware?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                No. Cryemic runs completely in the browser on any phone, tablet, laptop, or desktop computer you already own. You can print receipts using standard browser print or save them as PDFs.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Do you charge commission on diner food bills?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Never. Diners pay your restaurant directly via your own UPI QR code or cash at the counter. Cryemic never touches your money and charges 0% transaction commission.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                How does the monthly subscription work?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                You subscribe conveniently online via Razorpay. Your subscription renews monthly with automatic invoices and GST breakdowns.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Is Cryemic GST compliant for Indian restaurants?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Yes. Bills follow statutory Indian GST requirements with automatic 50/50 CGST and SGST allocation, sequential financial year numbering (e.g. CR/2026-27/000042), and round-off to the nearest rupee.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E7DFD3] bg-white py-10 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6F655C]">
          <div className="flex items-center gap-2 font-display font-bold text-[#1F1A17]">
            <div className="w-6 h-6 rounded-[6px] bg-[#B8402A] flex items-center justify-center text-white">
              <UtensilsCrossed className="w-3.5 h-3.5" />
            </div>
            {APP_CONFIG.name}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-[#1F1A17]">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1F1A17]">Contact</Link>
            <Link href="/privacy" className="hover:text-[#1F1A17]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#1F1A17]">Terms of Service</Link>
          </div>
          <p>© 2026 Cryemic Technologies. Made in India.</p>
        </div>
      </footer>
    </div>
  );
}
