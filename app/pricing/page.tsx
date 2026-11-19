import { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, CheckCircle2, ArrowRight, HelpCircle, Phone, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Pricing — DineFlow Restaurant POS & QR Ordering",
  description:
    "Simple, transparent pricing for Indian cafés and restaurants. ₹999/month flat with 14-day free trial. Zero commission on food orders.",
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
              DineFlow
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
            <Link href="/cafe-mocha/dashboard">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520]">
                Live Demo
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
            Honest & Transparent
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            One flat plan. Zero commission on food orders.
          </h1>
          <p className="text-sm sm:text-base text-[#6F655C] leading-relaxed">
            Unlike aggregators that charge 15% to 30% on your hard work, DineFlow is independent software. You collect 100% of diner cash and UPI directly into your bank.
          </p>
        </div>

        {/* Pricing Card */}
        <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border-2 border-[#B8402A] shadow-lg space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#B8402A] text-white text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-bl-xl">
            14 Days Free
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-black text-[#1F1A17] font-display">
              All-Inclusive Restaurant Plan
            </h2>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-black tabular-nums text-[#1F1A17]">
                ₹999
              </span>
              <span className="text-xs font-semibold text-[#6F655C]">
                / month per restaurant
              </span>
            </div>
            <p className="text-xs text-[#6F655C]">
              Billed monthly via direct UPI or bank transfer. No automatic credit card debits.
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
              "Split cash and UPI payment settlement",
              "Print-ready 80mm thermal receipt & Save as PDF",
              "Inventory & raw materials tracking with low-stock alerts",
              "Sales analytics, top dishes, and Excel/CSV export",
              "Public Google-indexable menu page (e.g. dineflow.in/your-cafe)",
              "14-day free trial on signup with no card required",
            ].map((feature, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="font-medium">{feature}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-2">
            <Link href="/login" className="block">
              <Button className="w-full py-6 text-sm font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-sm">
                Start 14-Day Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <p className="text-[11px] text-center text-[#6F655C]">
              No credit card required. Setup takes under 5 minutes.
            </p>
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto space-y-6 pt-6">
          <div className="text-center space-y-1">
            <h2 className="text-2xl font-bold font-display text-[#1F1A17]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-[#6F655C]">
              Everything you need to know about DineFlow subscriptions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Do I need to buy thermal printers or specialized hardware?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                No. DineFlow runs completely in the browser on any phone, tablet, laptop, or desktop computer you already own. You can print receipts using standard browser print or save them as PDFs.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Do you charge commission on diner food bills?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Never. Diners pay your restaurant directly via your own UPI QR code or cash at the counter. DineFlow never touches your money and charges 0% transaction commission.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                How do I pay the monthly subscription?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Subscriptions are paid outside the app via direct UPI or bank transfer. When paid, the platform administrator extends your plan active date in the portal.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Is DineFlow GST compliant for Indian restaurants?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Yes. Bills strictly follow Indian GST rules with a 50/50 CGST and SGST split, sequential financial year numbering (e.g. CM/2026-27/000042), and automatic round-off to the nearest rupee.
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
            DineFlow
          </div>
          <div className="flex items-center gap-4">
            <Link href="/pricing" className="hover:text-[#1F1A17]">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1F1A17]">Contact</Link>
            <Link href="/privacy" className="hover:text-[#1F1A17]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#1F1A17]">Terms of Service</Link>
          </div>
          <p>© 2026 DineFlow Technologies. Made in India.</p>
        </div>
      </footer>
    </div>
  );
}
