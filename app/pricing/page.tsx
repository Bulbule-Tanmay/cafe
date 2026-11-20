import { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, CheckCircle2, ArrowRight, Bell, Smartphone, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: `Pricing — ${APP_CONFIG.name} | ₹499/month Flat`,
  description:
    "One flat plan: ₹499/month (GST-inclusive) with a 14-day free trial. Your café's own push notification marketing channel, QR ordering, and GST billing. 0% commission.",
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
          <Badge variant="primary" className="text-xs font-semibold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            One Plan. Zero Surprises.
          </Badge>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            ₹499 per month. Everything included.
          </h1>
          <p className="text-sm sm:text-base text-[#6F655C] leading-relaxed">
            No per-message WhatsApp charges. No percentage cuts from your food sales. Software you own with zero lock-in and a 14-day free trial.
          </p>
        </div>

        {/* The Single Pricing Card */}
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border-2 border-[#B8402A] shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-[#B8402A] text-white text-[10px] font-black uppercase tracking-wider px-4 py-1.5 rounded-bl-xl shadow-xs">
            14-Day Free Trial
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B8402A] block">
                All-in-One Café Operating System
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-5xl sm:text-6xl font-black tabular-nums text-[#1F1A17]">
                  ₹499
                </span>
                <span className="text-sm font-semibold text-[#6F655C]">
                  / month (GST-inclusive)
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
                  <span className="font-medium">Statutory Indian GST billing (50/50 CGST & SGST)</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Dynamic NPCI UPI QR code generation on bills</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Thermal 80mm print receipts & digital WhatsApp sharing</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Inventory & ingredient deduction with low-stock alerts</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="font-medium">Tenant data isolation & exportable GST reports</span>
                </div>
              </div>
            </div>

            <div className="pt-6 space-y-3">
              <Link href="/signup" className="block">
                <Button className="w-full py-6 text-sm font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-sm">
                  Start 14-Day Free Trial
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <div className="flex items-center justify-center gap-4 text-[11px] text-[#6F655C]">
                <span>✓ No credit card required to start</span>
                <span>✓ Cancel anytime with 1 click</span>
                <span>✓ GST invoice provided</span>
              </div>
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
              Honest answers for café owners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Why web push instead of WhatsApp Business?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                WhatsApp charges ₹0.75 to ₹0.90 per marketing message, requires template pre-approvals, and frequently bans café business numbers when broadcast volumes grow. Web push sends directly to your diners’ phone screens for ₹0 per message with zero ban risk.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Does push work on iPhones (iOS)?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                Yes! Since iOS 16.4, Apple Safari supports standard W3C Web Push notifications. Diners on iPhone add your café to their home screen in 2 taps, and they receive lock-screen alerts just like an app from the App Store.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Do I need to buy expensive POS hardware or printers?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                No. Cryemic runs entirely in the browser on any smartphone, iPad, tablet, or counter laptop. Thermal 80mm receipts print over standard browser print or USB/Bluetooth, and digital receipts can be sent directly via WhatsApp.
              </p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E7DFD3] space-y-2">
              <h3 className="text-xs font-bold text-[#1F1A17]">
                Do you charge commission on food orders?
              </h3>
              <p className="text-xs text-[#6F655C] leading-relaxed">
                0% commission, always. Diners pay you directly via cash or UPI to your own VPA/QR code. You keep 100% of your earnings.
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
            <Link href="/" className="hover:text-[#1F1A17]">Home</Link>
            <Link href="/pricing" className="hover:text-[#1F1A17]">Pricing</Link>
            <Link href="/contact" className="hover:text-[#1F1A17]">Contact</Link>
            <Link href="/privacy" className="hover:text-[#1F1A17]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-[#1F1A17]">Terms of Service</Link>
            <Link href="/refund" className="hover:text-[#1F1A17]">Refund Policy</Link>
          </div>
          <p>© 2026 Cryemic Technologies. Built for Indian Food & Beverage.</p>
        </div>
      </footer>
    </div>
  );
}
