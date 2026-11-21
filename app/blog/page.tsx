import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { UtensilsCrossed, BookOpen, ArrowRight, Calendar, User, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd, buildOrganizationSchema, buildBreadcrumbSchema } from "@/lib/seo/schema";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Café Operations, GST Billing & Marketing Blog | Cryemic",
  description:
    "In-depth guides, unit economics, and operational playbooks for Indian café and restaurant operators: WhatsApp marketing costs, GST billing rules, Web Push subscriber growth, and dynamic UPI QR settlement.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "Cryemic Hospitality & Café Operations Blog",
    description:
      "Expert playbooks on WhatsApp marketing costs, restaurant GST rules, table QR ordering, and Web Push notifications in India.",
    url: `${APP_CONFIG.baseUrl}/blog`,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
};

export const BLOG_POSTS = [
  {
    slug: "cost-of-whatsapp-marketing-for-indian-cafes",
    title: "The Real Cost of WhatsApp Marketing for Indian Cafés in 2026",
    excerpt:
      "An unvarnished breakdown of Meta conversation rates (₹0.75–₹0.90), BSP markup fees, template restrictions, and account ban risks versus zero-cost Web Push.",
    category: "Marketing & Unit Economics",
    date: "2026-11-20",
    readTime: "7 min read",
  },
  {
    slug: "how-to-get-web-push-subscribers-restaurant-qr",
    title: "How to Build a 5,000+ Diner Push Subscriber List via Table QR Menus",
    excerpt:
      "Proven table tent copy, soft opt-in UX patterns, and staff incentive playbooks to convert first-time diners into active phone lock-screen subscribers.",
    category: "Customer Acquisition",
    date: "2026-11-19",
    readTime: "6 min read",
  },
  {
    slug: "restaurant-gst-bill-cgst-sgst-calculation-rules",
    title: "Restaurant GST Invoicing Guide: 50/50 CGST & SGST Rules Explained",
    excerpt:
      "Statutory breakdown of 5% dining GST, pre-tax trade discount deductions, rupee round-off conventions, and fiscal-year sequential numbering.",
    category: "Statutory Tax & GST",
    date: "2026-11-18",
    readTime: "8 min read",
  },
  {
    slug: "qr-menu-pdf-vs-interactive-qr-ordering",
    title: "Why PDF QR Menus Hurt Café Sales (And Why Interactive QR Wins)",
    excerpt:
      "Pinching, zooming, 12MB mobile downloads, and bounce rates. How interactive mobile menus with dish modifiers boost average order value by 18%.",
    category: "Diner Experience",
    date: "2026-11-17",
    readTime: "5 min read",
  },
  {
    slug: "quiet-hour-offers-rainy-day-cafe-marketing",
    title: "Monsoon & Quiet Hour Offers: Turning Slumps into Packed Tables",
    excerpt:
      "How independent Bengaluru and Mumbai coffee shops use weather-triggered lock-screen push alerts and respect 10 PM to 8 AM IST marketing quiet hours.",
    category: "Retention Playbooks",
    date: "2026-11-16",
    readTime: "6 min read",
  },
  {
    slug: "dpdp-act-2023-compliance-checklist-restaurant-data",
    title: "DPDP Act 2023 Compliance Checklist for Indian Restaurant Data",
    excerpt:
      "What the Digital Personal Data Protection Act means for customer phone collection, consent management, data retention, and multi-tenant isolation.",
    category: "Legal & Compliance",
    date: "2026-11-15",
    readTime: "9 min read",
  },
  {
    slug: "dynamic-upi-qr-code-vs-static-counter-standee",
    title: "Dynamic UPI QR on Bills vs. Static Counter Standees",
    excerpt:
      "Why manual payment amount typing causes underpayment fraud and cash counter bottlenecks, and how exact-amount dynamic Bharat UPI codes solve it.",
    category: "Payments & Settlement",
    date: "2026-11-14",
    readTime: "5 min read",
  },
  {
    slug: "kitchen-display-system-vs-thermal-kot-printers",
    title: "Kitchen Display Systems (KDS) vs. Thermal Paper KOT Printers",
    excerpt:
      "Comparing lost paper tickets, ticket aging visibility, audio chimes, and printer jam downtime during peak morning coffee rushes.",
    category: "Kitchen Operations",
    date: "2026-11-13",
    readTime: "6 min read",
  },
  {
    slug: "restaurant-customer-retention-metrics-benchmarks",
    title: "Customer Retention Benchmarks for Indian Specialty Cafés",
    excerpt:
      "Average 30-day diner return rates, table dwell times, push notification click-through rates (CTR), and repeat guest lifetime value formulas.",
    category: "Data & Metrics",
    date: "2026-11-12",
    readTime: "7 min read",
  },
  {
    slug: "avoiding-whatsapp-business-account-bans-restaurants",
    title: "How to Avoid WhatsApp Business Account Bans for Your Restaurant",
    excerpt:
      "Why Meta suspends food & beverage business numbers, how user spam reports trigger tier demotions, and how to protect your diner communication line.",
    category: "Risk Mitigation",
    date: "2026-11-11",
    readTime: "6 min read",
  },
];

export default function BlogHubPage() {
  const breadcrumbItems = [{ name: "Blog", href: "/blog" }];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col font-sans">
      <JsonLd
        graph={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems, `${APP_CONFIG.baseUrl}/blog`),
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

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#6F655C]">
            <Link href="/" className="hover:text-[#1F1A17]">Home</Link>
            <Link href="/pricing" className="hover:text-[#1F1A17]">Pricing</Link>
            <Link href="/features" className="hover:text-[#1F1A17]">Features</Link>
            <Link href="/blog" className="text-[#B8402A] font-bold">Blog</Link>
            <Link href="/glossary" className="hover:text-[#1F1A17]">Glossary</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-xs font-semibold">Staff Login</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="text-xs font-semibold bg-[#B8402A] hover:bg-[#A03520] text-white">
                Register Café
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-6 py-12 space-y-12">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="space-y-4 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B8402A]/10 border border-[#B8402A]/20 text-[#B8402A] text-xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Café Operations &amp; Marketing Intelligence</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-black text-[#1F1A17] tracking-tight">
            Field Playbooks for Indian Food &amp; Beverage Creators
          </h1>

          <p className="text-sm text-[#554D47] leading-relaxed">
            Factual engineering analyses, unit economic breakdowns, and statutory GST guides written for independent café and restaurant operators across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {BLOG_POSTS.map((post, idx) => (
            <article
              key={idx}
              className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E7DFD3] hover:border-[#B8402A] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] text-[#6F655C]">
                  <span className="font-bold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#B8402A] border border-[#E7DFD3]">
                    {post.category}
                  </span>
                  <div className="flex items-center gap-2 text-[10px]">
                    <Clock className="w-3 h-3" />
                    <span>{post.readTime}</span>
                  </div>
                </div>

                <h2 className="font-display text-xl font-bold text-[#1F1A17] group-hover:text-[#B8402A] transition-colors leading-tight">
                  <Link href={`/blog/${post.slug}`}>
                    {post.title}
                  </Link>
                </h2>

                <p className="text-xs text-[#554D47] leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E7DFD3] flex items-center justify-between text-xs">
                <span className="text-[11px] text-[#8C827A]">{post.date}</span>
                <Link
                  href={`/blog/${post.slug}`}
                  className="font-bold text-[#B8402A] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                >
                  <span>Read Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <footer className="border-t border-[#E7DFD3] bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-[#6F655C]">
          © 2026 Cryemic Technologies. Made with care in Bengaluru, India.
        </div>
      </footer>
    </div>
  );
}