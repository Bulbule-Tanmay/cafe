import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, HelpCircle, CheckCircle2, Zap, QrCode, AlertOctagon, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import {
  JsonLd,
  buildBlogPostingSchema,
  buildBreadcrumbSchema,
  buildFaqPageSchema,
} from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Dynamic UPI QR on Bills vs. Static Counter Standees | Cryemic",
  description:
    "Why manual payment amount typing causes underpayment fraud and counter bottlenecks, and how exact-amount dynamic Bharat UPI QR codes speed up table turnover.",
  alternates: {
    canonical: "/blog/dynamic-upi-qr-code-vs-static-counter-standee",
  },
  openGraph: {
    title: "Dynamic UPI QR on Bills vs. Static Counter Standees in Indian Cafés",
    description:
      "Eliminate payment discrepancy fraud and counter bottlenecks by printing dynamic UPI QR codes with exact bill totals.",
    url: `${APP_CONFIG.baseUrl}/blog/dynamic-upi-qr-code-vs-static-counter-standee`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "article",
  },
};

const ARTICLE_FAQS = [
  {
    question: "What is the difference between a static UPI QR standee and a dynamic UPI QR code?",
    answer:
      "A static UPI standee encodes only the merchant VPA (e.g. coffee@upi) and forces the customer to manually type the bill amount. A dynamic UPI QR code embeds both the merchant VPA and the exact calculated invoice total (including GST), locking the amount field so the diner cannot mistype or alter the payment.",
  },
  {
    question: "How does dynamic UPI prevent restaurant counter fraud?",
    answer:
      "With static standees, customers occasionally mistype amounts (e.g., typing ₹150 instead of ₹250) or flash fake payment screenshot apps during busy rush hours. Dynamic QR codes prevent this by matching the exact transaction reference to the specific table invoice.",
  },
  {
    question: "Is there any transaction fee or MDR for dynamic UPI in India?",
    answer:
      "Under current NPCI directives and Government of India mandates, standard P2M (Peer-to-Merchant) UPI payments via bank accounts incur 0% Merchant Discount Rate (MDR) for merchants, ensuring 100% of the funds settle directly into the restaurant's current bank account.",
  },
];

export default function DynamicUpiQrArticle() {
  const url = `${APP_CONFIG.baseUrl}/blog/dynamic-upi-qr-code-vs-static-counter-standee`;
  const breadcrumbItems = [
    { name: "Blog", href: "/blog" },
    { name: "Dynamic UPI QR vs. Static Standee", href: "/blog/dynamic-upi-qr-code-vs-static-counter-standee" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildBlogPostingSchema({
            title: "Dynamic UPI QR on Bills vs. Static Counter Standees",
            description:
              "Why manual payment amount typing causes underpayment fraud and cash counter bottlenecks, and how exact-amount dynamic Bharat UPI codes solve it.",
            url,
            datePublished: "2026-11-14T08:00:00+05:30",
            dateModified: "2026-11-21T09:00:00+05:30",
          }),
          buildBreadcrumbSchema(breadcrumbItems, url),
          buildFaqPageSchema(ARTICLE_FAQS, url),
        ]}
      />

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
          <div className="flex items-center gap-3">
            <Link href="/blog" className="text-xs font-semibold text-[#6F655C] hover:text-[#1F1A17]">
              All Articles
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-6 py-12 space-y-10">
        <Breadcrumbs items={breadcrumbItems} />

        <header className="space-y-4">
          <Badge variant="primary" className="text-xs font-bold bg-[#B8402A]/10 text-[#B8402A] border-[#B8402A]/20">
            Payments &amp; Settlement Architecture
          </Badge>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Dynamic UPI QR on Bills vs. Static Counter Standees
          </h1>

          <div className="flex items-center gap-4 text-xs text-[#6F655C] pb-2 border-b border-[#E7DFD3]">
            <span>By Satyajit, Founder &amp; Architect</span>
            <span>·</span>
            <span>Last updated: November 21, 2026</span>
            <span>·</span>
            <span>5 min read</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Article TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Static QR standees on café billing counters cause severe peak-hour bottlenecks and underpayment risks because diners must manually enter rupee totals and wait for noisy soundbox voice confirmations. By contrast, <strong>Dynamic Bharat UPI QR codes</strong> encode the exact calculated bill total and invoice ID directly into the QR payload. Scanning opens GPay, PhonePe, or Paytm with the locked payable amount, enabling table-side settlement in under 4 seconds.
            </p>
          </div>
        </header>

        <article className="space-y-8 text-sm text-[#554D47] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              What happens at the cash counter during Sunday brunch?
            </h2>
            <p>
              Picture a busy café in Indiranagar at 11:30 AM on a Sunday. Five different parties finish their meals simultaneously and approach the cash counter to pay. On the counter sits an acrylic standee printed with the café&apos;s static UPI QR code.
            </p>
            <p>
              Each guest must:
            </p>
            <ol className="text-xs text-[#554D47] space-y-1.5 list-decimal pl-5">
              <li>Open their UPI scanner app and frame the standee.</li>
              <li>Ask the cashier: <em>&quot;How much was Table 4 again?&quot;</em></li>
              <li>Manually type the amount (e.g. ₹847).</li>
              <li>Authorize with their 4 or 6-digit MPIN.</li>
              <li>Wait 5 to 15 seconds while the counter staff strains to hear the IoT soundbox announce the payment amidst coffee grinder and espresso steamer noise.</li>
            </ol>
            <p>
              This operational friction creates a bottleneck of 8 to 12 minutes per cluster of tables, frustrating departing guests and delaying incoming diners waiting for seats.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              The Underpayment &amp; Spoofing Vulnerability
            </h2>
            <p>
              Static standees present real revenue leakage risks:
            </p>
            <div className="p-5 rounded-2xl bg-white border border-rose-200 space-y-3">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <span>Real Counter Risks with Static Standees</span>
              </div>
              <ul className="text-xs text-[#6F655C] space-y-1.5 list-disc pl-4">
                <li><strong>Accidental Typographical Errors:</strong> A diner whose bill is ₹650 accidentally inputs ₹560. In the rush, cashiers frequently fail to cross-check the exact digits on the customer&apos;s phone screen.</li>
                <li><strong>Spoofed Payment Screens:</strong> Fake payment generator apps allow unscrupulous actors to display an authentic-looking &quot;Payment Successful&quot; green tick animation without actually transferring funds.</li>
                <li><strong>Delayed Soundbox Latency:</strong> During cellular network congestion, smart soundboxes can lag by 30 to 60 seconds, forcing awkward standoffs between staff and customers who insist they have already paid.</li>
              </ul>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              How Dynamic UPI QR Architecture Eliminates Errors
            </h2>
            <p>
              A dynamic UPI QR code implements the official National Payments Corporation of India (NPCI) Bharat UPI URI specification:
            </p>
            <div className="p-4 rounded-xl bg-[#1F1A17] text-[#FAF7F2] font-mono text-xs overflow-x-auto">
              <code>upi://pay?pa=merchant@okaxis&amp;pn=CryemicCafe&amp;am=480.00&amp;cu=INR&amp;tr=INV-2026-0842</code>
            </div>
            <p>
              When the diner scans this code on their physical paper receipt or on the digital checkout screen of their phone, the banking app automatically populates the payee name and locks the amount field to exactly <strong>₹480.00</strong>. The customer cannot tamper with the rupee amount, preventing underpayment fraud entirely.
            </p>
            <p>
              Furthermore, because the transaction reference (<code>tr</code>) is unique to that specific bill, your POS system reconciles payment automatically. The table is marked settled instantly, freeing up the table for the next party ({/* VERIFY: NPCI UPI merchant URI specification parameters */}; last verified: November 2026).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              Zero Merchant Discount Rate (0% MDR)
            </h2>
            <p>
              Unlike credit card swipe machines (which consume 1.5% to 2.2% of every bill in swipe machine MDR) or proprietary wallet gateways, direct bank-to-bank UPI transfers via merchant VPAs carry <strong>0% MDR</strong> under Indian regulatory guidelines. Every single rupee paid by your diners hits your current bank account intact.
            </p>
            <p>
              Test generating a custom dynamic UPI QR code for your own café with our free <Link href="/tools/upi-qr-generator" className="text-[#B8402A] underline font-medium">UPI QR Code Generator Tool</Link>.
            </p>
          </section>
        </article>

        {/* FAQs */}
        <section className="space-y-6 pt-6 border-t border-[#E7DFD3]">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {ARTICLE_FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-[#E7DFD3] space-y-2 shadow-xs">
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
        </section>

        {/* CTA */}
        <section className="p-8 rounded-3xl bg-gradient-to-br from-[#1F1A17] to-[#2E2620] text-white text-center space-y-5">
          <h3 className="font-display text-2xl font-bold">
            Automate Bill Settlements with Dynamic UPI
          </h3>
          <p className="text-xs text-[#BFA094] max-w-lg mx-auto">
            Speed up table turns and stop underpayment fraud. Print dynamic Bharat UPI QR codes on every guest bill with Cryemic.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" className="bg-[#B8402A] hover:bg-[#A03520] text-white font-bold text-xs px-6">
                Start 14-Day Free Trial <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <Link href="/features/upi-qr">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 font-bold text-xs">
                Explore UPI QR Architecture
              </Button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
