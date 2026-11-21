import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight, Zap, HelpCircle } from "lucide-react";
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
  title: "Restaurant GST Invoicing Guide: 50/50 CGST & SGST Rules Explained | Cryemic",
  description:
    "Authoritative guide to Indian restaurant GST calculation: 5% vs 18% tax slabs, pre-GST trade discount rules, rupee round-off, sequential FY invoice numbering, and GSTR reporting.",
  alternates: {
    canonical: "/blog/restaurant-gst-bill-cgst-sgst-calculation-rules",
  },
  openGraph: {
    title: "Restaurant GST Invoicing Guide: 50/50 CGST & SGST Rules | Cryemic",
    description:
      "A complete guide for Indian café and restaurant owners on 50/50 GST splits, discount ordering, and compliant tax invoices.",
    url: `${APP_CONFIG.baseUrl}/blog/restaurant-gst-bill-cgst-sgst-calculation-rules`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "article",
  },
};

const FAQS = [
  {
    question: "Do standalone restaurants get Input Tax Credit (ITC) on 5% GST?",
    answer:
      "No. Standalone restaurants under the standard 5% GST rate (Notification 11/2017-CT) cannot claim Input Tax Credit on goods and commercial rent. The full 5% (2.5% CGST + 2.5% SGST) collected must be remitted to the government.",
  },
  {
    question: "How should discounts be ordered relative to GST on restaurant bills?",
    answer:
      "Discounts must be deducted from the gross item subtotal before computing CGST and SGST. Assessing tax on pre-discount amounts is illegal and violates Indian GST invoicing guidelines.",
  },
];

export default function RestaurantGstArticle() {
  const url = `${APP_CONFIG.baseUrl}/blog/restaurant-gst-bill-cgst-sgst-calculation-rules`;
  const breadcrumbItems = [
    { name: "Blog", href: "/blog" },
    { name: "Restaurant GST Invoicing Guide", href: "/blog/restaurant-gst-bill-cgst-sgst-calculation-rules" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildBlogPostingSchema({
            title: "Restaurant GST Invoicing Guide: 50/50 CGST & SGST Rules Explained",
            description:
              "Authoritative guide to Indian restaurant GST calculation, 50/50 splits, discount rules, and fiscal-year invoice numbers.",
            url,
            datePublished: "2026-11-18T08:00:00+05:30",
            dateModified: "2026-11-21T09:00:00+05:30",
          }),
          buildBreadcrumbSchema(breadcrumbItems, url),
          buildFaqPageSchema(FAQS, url),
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
            Statutory Indian Taxation
          </Badge>

          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#1F1A17] tracking-tight leading-tight">
            Restaurant GST Invoicing Guide: 50/50 CGST &amp; SGST Rules Explained
          </h1>

          <div className="flex items-center gap-4 text-xs text-[#6F655C] pb-2 border-b border-[#E7DFD3]">
            <span>By Satyajit, Founder &amp; Architect</span>
            <span>·</span>
            <span>Last updated: November 21, 2026</span>
            <span>·</span>
            <span>8 min read</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#E7DFD3] text-xs space-y-1.5 shadow-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#B8402A] uppercase tracking-wider text-[10px]">
              <Zap className="w-3.5 h-3.5" />
              <span>Article TL;DR</span>
            </div>
            <p className="text-[#554D47] leading-relaxed">
              Standalone restaurants in India are subject to <strong>5% GST (2.5% CGST + 2.5% SGST) without Input Tax Credit</strong>. Statutory compliance requires deducting trade discounts before calculating tax, rounding final bill amounts to the nearest rupee, and assigning sequential invoice numbers per financial year (April 1 to March 31).
            </p>
          </div>
        </header>

        <article className="space-y-8 text-sm text-[#554D47] leading-relaxed">
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              The 5% GST Framework for Standalone Indian Restaurants
            </h2>
            <p>
              Under Notification No. 11/2017-Central Tax (Rate), as amended, all food and beverage services provided by standalone restaurants, cafés, food trucks, and bakeries are taxed at a flat rate of 5%. This applies equally whether the establishment is air-conditioned or non-air-conditioned.
            </p>
            <p>
              By statutory requirement, this tax is split into two equal components:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>CGST (Central GST):</strong> 2.5%</li>
              <li><strong>SGST (State GST):</strong> 2.5% (or UTGST in Union Territories)</li>
            </ul>
            <p>
              Crucially, this 5% rate comes with a statutory restriction: restaurants cannot claim Input Tax Credit (ITC) on commercial rent, kitchen machinery, or raw ingredient purchases.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              Pre-GST Discount Ordering: Avoiding Costly Tax Audit Flags
            </h2>
            <p>
              A frequent error in legacy restaurant POS software is assessing tax on the gross dish price before applying promotional discounts or coupon codes. Under Section 15 of the CGST Act, trade discounts provided on the invoice must be deducted from the value of supply <em>before</em> calculating GST.
            </p>
            <p>
              For example, on an ₹800 food order with a ₹100 promotional coupon, the taxable value is ₹700. Tax is calculated as ₹17.50 CGST (2.5%) and ₹17.50 SGST (2.5%), producing a net bill of ₹735. In Cryemic, this sequence is enforced in deterministic server-side code.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              Rupee Round-Off Accounting
            </h2>
            <p>
              Because fractional percentage calculations often yield paise, Indian commercial accounting standards require rounding the final payable amount to the nearest integer rupee (greater than or equal to 50 paise rounds up; less than 50 paise rounds down).
            </p>
            <p>
              Cryemic logs the fractional difference in a dedicated <code>round_off</code> column, ensuring your monthly GSTR-1 filings match your physical till totals down to the rupee.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
              Sequential Fiscal Year Invoice Numbering
            </h2>
            <p>
              Under Rule 46 of the CGST Rules, tax invoices must carry a consecutive serial number unique for a financial year. Cryemic uses atomic database sequences (e.g. <code>CR/2627/0001</code>) that automatically reset at midnight IST on April 1, eliminating duplicate number notices during department scrutiny.
            </p>
          </section>
        </article>

        {/* FAQs */}
        <section className="space-y-6 pt-6 border-t border-[#E7DFD3]">
          <h2 className="font-display text-2xl font-bold text-[#1F1A17]">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {FAQS.map((faq, idx) => (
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

        {/* Article CTA */}
        <div className="bg-white p-8 rounded-3xl border border-[#E7DFD3] text-center space-y-4 shadow-xs">
          <h3 className="font-display text-2xl font-bold text-[#1F1A17]">
            Try our free Indian restaurant GST bill calculator
          </h3>
          <p className="text-xs text-[#6F655C] max-w-md mx-auto">
            Compute CGST, SGST, discounts, and round-off online in real-time.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/tools/gst-calculator">
              <Button className="text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Open GST Calculator
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="/signup">
              <Button variant="outline" className="text-xs font-bold border-[#E7DFD3]">
                Register Café Station (₹499/mo)
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made in India.
        </div>
      </footer>
    </div>
  );
}