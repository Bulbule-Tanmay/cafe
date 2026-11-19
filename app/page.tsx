import Link from "next/link";
import {
  UtensilsCrossed,
  Smartphone,
  CheckCircle2,
  ArrowRight,
  Receipt,
  QrCode,
  LayoutGrid,
  BarChart3,
  Package,
  ShieldCheck,
  Sparkles,
  Phone,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col">
      {/* Navigation Header */}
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
            <Link href="#features" className="hover:text-[#1F1A17] transition-colors">
              Features
            </Link>
            <Link href="/pricing" className="hover:text-[#1F1A17] transition-colors">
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
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] shadow-xs">
                Live POS Demo
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-20">
        <div className="max-w-3xl space-y-6">
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Engineered for Indian Cafés & Quick-Bite Eateries
          </Badge>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#1F1A17] leading-[1.12]">
            Table QR ordering & billing POS. Zero hardware required.
          </h1>

          <p className="text-base sm:text-lg text-[#6F655C] max-w-2xl leading-relaxed">
            DineFlow lets your diners scan, customize, and order directly on mobile. Your counter staff gets a single, lightning-fast dashboard for kitchen tickets, GST bills, and direct UPI collections.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/cafe-mocha/table-1">
              <Button size="lg" className="font-bold text-xs bg-[#B8402A] hover:bg-[#A03520] shadow-sm">
                <Smartphone className="w-4 h-4 mr-2" />
                Test Customer QR Menu
              </Button>
            </Link>
            <Link href="/cafe-mocha/dashboard">
              <Button variant="outline" size="lg" className="font-bold text-xs border-[#E7DFD3] hover:bg-white">
                Open Staff POS Terminal
              </Button>
            </Link>
          </div>

          <div className="pt-6 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#6F655C]">
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              No app download for guests
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              0% commission (You keep 100% of diner payments)
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              CGST & SGST 50/50 tax compliant
            </span>
          </div>
        </div>
      </section>

      {/* 6 Modular Core Features */}
      <section id="features" className="border-t border-[#E7DFD3] bg-white py-20">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Everything your café needs to run smoothly
            </h2>
            <p className="text-xs sm:text-sm text-[#6F655C] mt-1.5">
              Built specifically for Indian food business workflows — from Indiranagar coffee bars to Bandra sourdough bakeries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 space-y-3 border-[#E7DFD3] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1F1A17]">
                Customer QR Ordering
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Fast on 4G, zero login. Diners filter Veg/Non-Veg, pick modifiers (e.g. Oat Milk, Sugar-Free), and send orders with kitchen instructions.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-[#E7DFD3] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1F1A17]">
                Live Kitchen Display (KDS)
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Pleasant two-tone chime when orders arrive. 4-column kanban board to Accept, Cook, and Mark Ready with high-priority waiter call banners.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-[#E7DFD3] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
                <Receipt className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1F1A17]">
                Indian GST Billing & Receipts
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Automatic 50/50 CGST & SGST split, round-off to nearest rupee, sequential FY bill numbering (e.g. CM/2026-27/000042), and browser 80mm thermal receipts.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-[#E7DFD3] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1F1A17]">
                Dynamic UPI QR & Split Pay
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Display a live NPCI QR code for exact bill totals so guests scan with GPay, PhonePe, or Paytm. Settle bills via 100% Cash, 100% UPI, or Split Cash/UPI.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-[#E7DFD3] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
                <LayoutGrid className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1F1A17]">
                Floor & Table Occupancy
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Visual floor map showing which tables are vacant, dining, or requesting bills. Live seated duration timers so staff can manage table turnover.
              </p>
            </Card>

            <Card className="p-6 space-y-3 border-[#E7DFD3] bg-[#FAF7F2]/50 hover:bg-[#FAF7F2] transition">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
                <Package className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-[#1F1A17]">
                Raw Materials & Reports
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Track coffee beans, dairy, and bakery ingredients with low-stock alerts. Access sales turnover, top dishes, tax summaries, and one-click Excel/CSV export.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="border-t border-[#E7DFD3] py-20 bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-6 space-y-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#1F1A17] tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="text-xs sm:text-sm text-[#6F655C] mt-1">
              ₹999 per month flat. No setup fees, no lock-in, and 0% commission on your food sales.
            </p>
          </div>

          <div className="max-w-md bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#B8402A] shadow-md space-y-5">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B8402A]">
                  All-Inclusive Plan
                </span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="font-display text-4xl font-black text-[#1F1A17] tabular-nums">
                    ₹999
                  </span>
                  <span className="text-xs text-[#6F655C] font-semibold">/ month</span>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                14-Day Free Trial
              </span>
            </div>

            <p className="text-xs text-[#6F655C]">
              Includes unlimited QR tables, counter POS terminal, KDS live orders board, GST billing, and inventory tracking.
            </p>

            <Link href="/pricing" className="block">
              <Button className="w-full py-5 text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-xs">
                View Full Pricing Details & Features
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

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
            <Link href="/admin" className="text-[#B8402A] font-semibold hover:underline">Admin Portal</Link>
          </div>
          <p>© 2026 DineFlow Technologies. Built for Indian Food & Beverage.</p>
        </div>
      </footer>
    </div>
  );
}
