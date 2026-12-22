import { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowLeft } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for Cryemic SaaS POS and QR ordering platform in India, compliant with the Digital Personal Data Protection (DPDP) Act, 2023.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: `Privacy Policy | ${APP_CONFIG.name}`,
    description: "Read Cryemic's privacy policy and data governance practices under the DPDP Act 2023.",
    url: `${APP_CONFIG.baseUrl}/privacy`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `Privacy Policy | ${APP_CONFIG.name}`,
    description: "Read Cryemic's privacy policy and data governance practices under the DPDP Act 2023.",
  },
};

export default function PrivacyPage() {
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
            Legal & Compliance
          </span>
          <h1 className="font-display text-3xl font-black text-[#0f1a0c]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[#3b4836]">
            Last Updated: November 19, 2026 • Compliant with Indian DPDP Act, 2023 • [TODO: confirm legal entity name, registered office address, and GSTIN with legal counsel]
          </p>
        </div>

        <div className="space-y-6 text-xs text-[#0f1a0c] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">1. Introduction</h2>
            <p className="text-[#3b4836]">
              Cryemic (&quot;Cryemic&quot;, &quot;we&quot;, &quot;our&quot;, or &quot;us&quot;), an independent software product run by Tanmay Bulbule in Pune, India, operates the Cryemic restaurant point-of-sale and QR table ordering web application. We are committed to safeguarding the privacy and digital personal data of both restaurant partners (&quot;Tenants&quot;) and café patrons (&quot;Diners&quot;).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-1 text-[#3b4836]">
              <li>
                <strong>Restaurant Business Information:</strong> Legal business name, trade name, GSTIN, registered address, official phone number, UPI ID (VPA), and staff login credentials.
              </li>
              <li>
                <strong>Diner Information:</strong> When diners place an order via QR, we collect optional customer names and phone numbers solely for order tracking and the restaurant&apos;s internal loyalty CRM. Diners can order anonymously without creating an account.
              </li>
              <li>
                <strong>Subscription Information:</strong> Monthly billing status and subscription identifiers processed securely via Razorpay.
              </li>
              <li>
                <strong>Technical Logs:</strong> IP address, browser type, device information, and request timestamps strictly for rate limiting, abuse prevention, and diagnostic security.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">3. Non-Custodial Diner Payment Architecture</h2>
            <p className="text-[#3b4836]">
              Cryemic does not operate as a payment aggregator or payment gateway for food orders. We never process, store, or transmit diner credit/debit card numbers, CVVs, net banking credentials, or UPI PINs. When a diner pays via UPI QR, the transaction is executed directly between the diner&apos;s banking app (BHIM, GPay, PhonePe, Paytm) and the restaurant&apos;s designated bank account via NPCI UPI.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">4. Multi-Tenant Data Isolation</h2>
            <p className="text-[#3b4836]">
              All tenant data is stored in Postgres databases equipped with PostgreSQL Row-Level Security (RLS) policies and server-side tenant isolation guards. Every query is scoped to the restaurant&apos;s unique identifier. Restaurant A staff can never read, modify, or inspect orders, menus, or customer records belonging to Restaurant B.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-bold text-[#0f1a0c]">5. Data Retention & Grievance Redressal</h2>
            <p className="text-[#3b4836]">
              Order and GST invoice records are retained in compliance with statutory Indian taxation records requirements. To request data deletion or raise a grievance under the Digital Personal Data Protection Act, please contact our Grievance Officer at <strong>{APP_CONFIG.privacyEmail}</strong>.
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
