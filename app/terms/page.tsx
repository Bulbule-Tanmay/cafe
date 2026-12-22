import { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowLeft } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for Cryemic Restaurant POS & QR Ordering platform. Governed under the laws of India.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: `Terms of Service | ${APP_CONFIG.name}`,
    description: "Terms of Service for Cryemic Restaurant POS & QR Ordering platform in India.",
    url: `${APP_CONFIG.baseUrl}/terms`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `Terms of Service | ${APP_CONFIG.name}`,
    description: "Terms of Service for Cryemic Restaurant POS & QR Ordering platform in India.",
  },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col">
      <header className="border-b border-[#d7e3d0] bg-white/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#167a00] flex items-center justify-center text-white">
              <UtensilsCrossed className="w-4 h-4" />
            </div>
            <span className="font-display text-lg font-bold text-[#0f1a0c]">{APP_CONFIG.name}</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-8">
        <div className="space-y-2 border-b border-[#d7e3d0] pb-6">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#167a00]">
            Terms & Conditions
          </span>
          <h1 className="font-display text-3xl font-black text-[#0f1a0c]">
            Terms of Service
          </h1>
          <p className="text-xs text-[#3b4836]">
            Effective Date: November 19, 2026 • Governed under the laws of India • [TODO: confirm legal entity name, registered office address, and GSTIN with legal counsel]
          </p>
        </div>

        <div className="space-y-6 text-xs text-[#0f1a0c] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">1. Service Scope</h2>
            <p className="text-[#3b4836]">
              Cryemic provides a cloud-hosted Software-as-a-Service (SaaS) web application designed for Indian restaurants, cafés, and bakeries. The software includes customer QR table ordering, a counter point-of-sale (POS) terminal, kitchen ticket management, and GST receipt generation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">2. 7-Day Free Trial & Subscription Fees</h2>
            <p className="text-[#3b4836]">
              Cryemic is offered on a monthly subscription basis (Starter Plan at ₹499/month, statutory 18% GST-inclusive). New accounts receive a 7-day free trial with full operational access (POS, live orders, customer QR ordering, and GST receipt generation).
            </p>
            <p className="text-[#3b4836]">
              To prevent abuse and ensure uninterrupted service, trial activation requires authorizing a recurring autopay mandate via Razorpay (UPI Autopay or Credit/Debit Card). No charge occurs on Day 0 (a nominal ₹1–₹5 pre-authorization hold may be temporarily placed by your bank/UPI app and automatically reversed). The first subscription fee of ₹499 is billed automatically on Day 8 unless cancelled prior to Day 8. You may cancel auto-renewal at any time with 1 click from your dashboard with zero charges. When a subscription expires without renewal, the dashboard switches to read-only mode and customer QR ordering is paused until renewed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">3. Non-Custodial Direct Payments</h2>
            <p className="text-[#3b4836]">
              Cryemic is not a payment gateway, payment aggregator, or financial intermediary for food orders. Diners pay restaurants directly by cash or by scanning the restaurant&apos;s own UPI QR code. Cryemic never holds, touches, or routes diner funds. All commercial disputes regarding food quality, refunds, chargebacks, or delivery are strictly between the diner and the restaurant.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">4. Statutory Tax & FSSAI Disclaimer</h2>
            <div className="bg-[#eef7e7] p-4 rounded-xl border border-[#d7e3d0] space-y-2 text-[#0f1a0c]">
              <p className="font-bold text-[#167a00]">
                Important Tax & Legal Notice:
              </p>
              <p className="text-xs text-[#3b4836]">
                Cryemic is a software calculation tool and does not provide legal, accounting, or tax advice. The restaurant is solely responsible for obtaining valid FSSAI food business licenses, ensuring statutory GSTIN registration, determining appropriate GST tax rates (e.g. 5% without ITC or 18% with ITC), issuing legal tax invoices, and filing GSTR-1 and GSTR-3B tax returns with the Government of India.
              </p>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">5. Jurisdiction</h2>
            <p className="text-[#3b4836]">
              These terms are governed by the laws of India. Any legal dispute or proceeding arising out of or related to Cryemic shall be subject to the exclusive jurisdiction of the competent courts in Pune, Maharashtra, India.
            </p>
          </section>
        </div>
      </main>

      <footer className="border-t border-[#d7e3d0] bg-white py-6">
        <div className="max-w-4xl mx-auto px-6 text-center text-xs text-[#3b4836]">
          © 2026 Cryemic. Made in India.
        </div>
      </footer>
    </div>
  );
}
