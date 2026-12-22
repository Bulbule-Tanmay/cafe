import { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowLeft, ShieldAlert } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy",
  description: "Subscription cancellation terms, renewal schedules, and refund policy for Cryemic restaurant SaaS.",
  alternates: {
    canonical: "/refund",
  },
  openGraph: {
    title: `Cancellation & Refund Policy | ${APP_CONFIG.name}`,
    description: "Subscription cancellation terms, renewal schedules, and refund policy for Cryemic SaaS.",
    url: `${APP_CONFIG.baseUrl}/refund`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `Cancellation & Refund Policy | ${APP_CONFIG.name}`,
    description: "Subscription cancellation terms, renewal schedules, and refund policy for Cryemic SaaS.",
  },
};

export default function RefundPolicyPage() {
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
            Subscriptions & Billing
          </span>
          <h1 className="font-display text-3xl font-black text-[#0f1a0c]">
            Cancellation & Refund Policy
          </h1>
          <p className="text-xs text-[#3b4836]">
            Last Updated: November 19, 2026 • [TODO: confirm legal entity name, registered office address, and GSTIN with legal counsel]
          </p>
        </div>

        <div className="p-4 rounded-[10px] bg-warning/10 border border-warning/20 flex items-start gap-3 text-xs text-ink">
          <ShieldAlert className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <p>
            <strong>Notice for Restaurant Owners:</strong> Cryemic provides a 7-day free trial with full operational access upon authorizing a recurring autopay mandate (UPI Autopay or Card). The first subscription fee (Starter Plan at ₹499/month, 18% GST inclusive) is charged on Day 8 unless cancelled. Cancelling during the 7-day trial incurs ₹0 charge.
          </p>
        </div>

        <div className="space-y-6 text-xs text-[#0f1a0c] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">1. Trial & Subscription Cancellation</h2>
            <p className="text-[#3b4836]">
              You may cancel your trial or monthly recurring subscription at any time directly through your restaurant dashboard under <strong>Billing & Subscription</strong> with 1 click.
            </p>
            <p className="text-[#3b4836]">
              <strong>Cancellation during trial (Days 1–7):</strong> If cancelled during your 7-day trial, your payment method will NOT be charged on Day 8 (total cost: ₹0). Your restaurant station, POS terminal, and customer QR ordering will remain operational until the end of your 7-day trial period.
            </p>
            <p className="text-[#3b4836]">
              <strong>Cancellation after trial:</strong> Upon cancelling an active paid subscription, your subscription will not renew for subsequent billing cycles. Your account remains operational until the end of the currently paid billing period (30 days from last charge).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">2. Refund Policy</h2>
            <p className="text-[#3b4836]">
              Because Cryemic provides immediate access to digital infrastructure, POS software, and customer menu routing upon payment confirmation, <strong>monthly subscription fees are non-refundable</strong> once successfully billed.
            </p>
            <p className="text-[#3b4836]">
              We do not provide pro-rated refunds or credits for partial months of service, unused tables, or early cancellations.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">3. Payment Failures & Grace Period</h2>
            <p className="text-[#3b4836]">
              If an automated renewal charge fails (e.g. card expiry, insufficient bank balance, or mandate rejection), Cryemic applies an automatic <strong>3-day grace period</strong> during which your restaurant station continues to function normally.
            </p>
            <p className="text-[#3b4836]">
              If payment is not settled within the grace period, customer ordering and live POS operations will be paused until the subscription is renewed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">4. Billing Disputes & Support</h2>
            <p className="text-[#3b4836]">
              If you believe you have been charged in error due to a technical duplicate transaction, please contact us within 7 days of the charge at <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-primary underline font-medium">{APP_CONFIG.supportEmail}</a> with your Razorpay payment ID and restaurant name. Valid duplicate charges will be investigated and refunded within 5-7 business days.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
