import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  UtensilsCrossed,
  CheckCircle2,
  Receipt,
  QrCode,
  Bell,
  Sparkles,
  Coffee,
  ScanLine,
  BellRing,
  Megaphone,
  Smartphone,
  Zap,
  Mail,
  Phone,
  UserRound,
  MapPin,
  ArrowUpRight,
  Boxes,
  Users,
  Wand2,
  MoonStar,
  ChefHat,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { TestimonialSlot } from "@/features/marketing/components/testimonial-slot";
import { SiteHeader } from "@/features/marketing/components/landing/site-header";
import { HeroPhone } from "@/features/marketing/components/landing/hero-phone";
import { Reveal } from "@/features/marketing/components/landing/reveal";
import { Faq } from "@/features/marketing/components/landing/faq";
import { HOME_FAQS } from "@/features/marketing/components/landing/data";
import {
  ButtonLink,
  Eyebrow,
  SectionHead,
  DirectAnswer,
} from "@/features/marketing/components/landing/ui";
import {
  CostBars,
  BanVisual,
  AttributionVisual,
  QrMenuMock,
  KdsMock,
  GstBill,
  UpiMock,
} from "@/features/marketing/components/landing/visuals";
import {
  JsonLd,
  SCHEMA_IDS,
  buildOrganizationSchema,
  buildWebSiteSchema,
  buildSoftwareApplicationSchema,
  buildFaqPageSchema,
  buildHowToSchema,
  type SchemaNode,
} from "@/lib/seo/schema";

const InteractiveLandingDemo = dynamic(
  () =>
    import("@/features/marketing/components/interactive-landing-demo").then(
      (mod) => mod.InteractiveLandingDemo
    ),
  {
    loading: () => (
      <div
        className="w-full rounded-[28px] bg-white/5 border border-white/10 min-h-[560px] flex items-center justify-center animate-pulse"
        role="status"
      >
        <span className="text-xs text-white/60 font-semibold">Loading interactive demo…</span>
      </div>
    ),
  }
);

const PAGE_TITLE = "Cryemic — Café POS, QR Ordering & Web Push Marketing for India";
const PAGE_DESC =
  "Message your regulars on their phone lock-screens for ₹0 per message — no WhatsApp bans. Table QR ordering, GST billing, dynamic UPI QR & KDS for Indian cafés. ₹499/month flat.";

export const metadata: Metadata = {
  title: { absolute: PAGE_TITLE },
  description: PAGE_DESC,
  keywords: [
    "cafe POS India",
    "restaurant POS software India",
    "QR code table ordering",
    "web push notifications for restaurants",
    "WhatsApp marketing alternative for cafes",
    "GST billing software for restaurants",
    "dynamic UPI QR code billing",
    "kitchen display system KDS India",
    "restaurant software 499 per month",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: APP_CONFIG.baseUrl,
    siteName: APP_CONFIG.name,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESC,
  },
};

const STEPS = [
  {
    icon: ScanLine,
    name: "Diner scans the table QR",
    text: "Guests point their camera at the tent card, open your digital menu in the browser, customise milk and sweetness, and order — no app to download.",
  },
  {
    icon: BellRing,
    name: "One tap to subscribe",
    text: "After ordering, a native browser prompt asks to receive your offers. It is voluntary, affirmative consent. On iPhone they add your page to the Home Screen in two taps.",
  },
  {
    icon: Megaphone,
    name: "Broadcast when it's quiet",
    text: "Quiet Tuesday or pouring rain? Type an offer and it lands on their lock-screen instantly for ₹0. Orders within 24 hours are attributed to the campaign in ₹.",
  },
];

const COMPARE_ROWS: Array<{ dim: string; cry: string; wa: string; sms: string; email: string; waBad?: boolean }> = [
  { dim: "Cost per 10,000 messages", cry: "₹0 (included in ₹499/mo)", wa: "₹7,500 – ₹9,000 (Meta conversation rates)", sms: "₹1,500 – ₹2,500 (SMS gateway + DLT fees)", email: "₹300 – ₹1,200 (Mailchimp/Brevo tiers)" },
  { dim: "Pre-approval / template gate", cry: "None — instant custom broadcasts", wa: "Mandatory Meta 24–48h template review", sms: "Mandatory TRAI DLT template registry", email: "Subject-line spam scoring filters" },
  { dim: "De-platform / ban risk", cry: "Zero — open W3C browser standard", wa: "High — number bans on user spam reports", sms: "Medium — DLT suspension on content mismatch", email: "Domain blacklisting / spam folder", waBad: true },
  { dim: "Delivery surface", cry: "Phone lock-screen & notification shade", wa: "WhatsApp chat inbox (competes with friends)", sms: "SMS app (buried under OTPs & spam)", email: "Promotions tab / junk folder" },
  { dim: "Sales revenue attribution", cry: "Exact ₹ order tracking (24h window)", wa: "Untracked unless manual coupon keyed", sms: "Untracked unless manual coupon keyed", email: "Click-through tracking only" },
  { dim: "DPDP Act 2023 compliance", cry: "Built-in browser consent & Quiet Hours", wa: "Requires separate opt-in record proof", sms: "DND registry scrub mandatory", email: "Unsubscribe link required" },
];

const PRICE_FEATURES = [
  "Unlimited Web Push marketing campaigns & broadcasts",
  "Campaign revenue attribution (track sales directly in ₹)",
  "Unlimited QR table menus (fast on 4G, zero app download)",
  "Realtime Kitchen Display System (KDS) board with audio chimes",
  "Statutory Indian GST billing & 80mm thermal receipts",
  "Dynamic NPCI UPI QR code generation on bills",
  "0% commission on all food & beverage sales",
];

const MARQUEE = [
  "Lock-screen Web Push",
  "50/50 CGST & SGST invoices",
  "Dynamic UPI QR · 0% commission",
  "Realtime KDS with audio chimes",
  "80mm thermal receipts",
  "DPDP Act 2023 ready",
  "No app install for diners",
  "Razorpay auto-billing",
];

const FOOTER_COLS: Array<{ title: string; links: Array<[string, string]> }> = [
  {
    title: "Product",
    links: [
      ["Web Push marketing", "/features/web-push"],
      ["Table QR ordering", "/features/qr-ordering"],
      ["GST billing", "/features/gst-billing"],
      ["Dynamic UPI QR", "/features/upi-qr"],
      ["Kitchen display (KDS)", "/features/kds"],
      ["Inventory", "/features/inventory"],
    ],
  },
  {
    title: "Built for",
    links: [
      ["Cafés", "/for/cafes"],
      ["Restaurants", "/for/restaurants"],
      ["Bakeries", "/for/bakeries"],
      ["Cloud kitchens", "/for/cloud-kitchens"],
      ["Bengaluru", "/cities/bengaluru"],
    ],
  },
  {
    title: "Resources",
    links: [
      ["Blog", "/blog"],
      ["Free tools", "/tools"],
      ["Push vs WhatsApp", "/compare/web-push-vs-whatsapp-marketing"],
      ["Glossary", "/glossary"],
      ["Pricing", "/pricing"],
      ["llms.txt", "/llms.txt"],
    ],
  },
  {
    title: "Company",
    links: [
      ["About Cryemic", "/about"],
      ["Contact", "/contact"],
      ["Staff login", "/login"],
      ["Register outlet", "/signup"],
      ["Privacy (DPDP)", "/privacy"],
      ["Terms", "/terms"],
      ["Refunds", "/refund"],
    ],
  },
];

export default function HomePage() {
  const base = APP_CONFIG.baseUrl;
  const schemaGraph: SchemaNode[] = [
    buildOrganizationSchema(),
    buildWebSiteSchema(),
    buildSoftwareApplicationSchema(),
    {
      "@type": "WebPage",
      "@id": `${base}/#webpage`,
      url: base,
      name: PAGE_TITLE,
      description: PAGE_DESC,
      inLanguage: "en-IN",
      isPartOf: { "@id": SCHEMA_IDS.website },
      about: { "@id": SCHEMA_IDS.software },
      primaryImageOfPage: { "@type": "ImageObject", url: `${base}/opengraph-image.png`, width: 1200, height: 630 },
    },
    {
      "@type": "SiteNavigationElement",
      "@id": `${base}/#nav`,
      name: ["Why Push", "Compare", "How it works", "Features", "Pricing", "FAQ", "Blog", "Glossary"],
      url: ["#why-push", "#comparison", "#how-it-works", "#features", "#pricing", "#faq", "/blog", "/glossary"].map((u) => (u.startsWith("#") ? `${base}/${u}` : `${base}${u}`)),
    },
    buildHowToSchema({
      name: "How to start messaging café regulars with Web Push",
      description:
        "Collect lock-screen subscribers through table QR ordering and broadcast offers for ₹0 per message.",
      url: `${base}/#how-it-works`,
      totalTime: "PT5M",
      steps: STEPS.map((s) => ({ name: s.name, text: s.text })),
    }),
    buildFaqPageSchema(HOME_FAQS, base),
  ];

  return (
    <div className="relative min-h-screen bg-bg text-ink font-sans selection:bg-primary/20 selection:text-primary overflow-x-clip">
      <JsonLd graph={schemaGraph} />
      <SiteHeader brand={APP_CONFIG.name} />

      <main id="main">
        {/* ───────────────────────── HERO ───────────────────────── */}
        <section aria-labelledby="hero-title" className="lp-grain relative isolate overflow-hidden pt-32 sm:pt-40 pb-28 sm:pb-36">
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[#FFF3E6] via-bg to-bg" />
          <div aria-hidden className="absolute inset-0 -z-10 lp-dots opacity-60 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div aria-hidden className="lp-blob absolute -top-24 -right-24 -z-10 w-[520px] h-[520px] rounded-full bg-primary/25 blur-3xl" />
          <div aria-hidden className="lp-blob absolute top-40 -left-32 -z-10 w-[420px] h-[420px] rounded-full bg-accent/25 blur-3xl [animation-delay:-6s]" />

          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-6 sm:space-y-7">
              <Reveal>
                <Eyebrow icon={<Sparkles className="w-3.5 h-3.5" />}>Café POS · QR ordering · Web Push</Eyebrow>
              </Reveal>

              <Reveal delay={80}>
                <h1 id="hero-title" className="font-display font-black tracking-tight leading-[1.04] text-[32px] min-[380px]:text-[40px] sm:text-6xl lg:text-[72px] text-balance">
                  Message your regulars <span className="relative inline-block sm:whitespace-nowrap">directly.<svg aria-hidden viewBox="0 0 300 14" className="absolute left-0 -bottom-2 w-full h-3 text-accent" preserveAspectRatio="none"><path d="M2 9 C 60 1, 120 13, 180 5 S 270 9, 298 3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg></span>{" "}
                  <span className="lp-gradient-text sm:whitespace-nowrap">No WhatsApp bans.</span>{" "}
                  <span className="sm:whitespace-nowrap">No per-message fees.</span>
                </h1>
              </Reveal>

              <Reveal delay={160}>
                <p className="text-base sm:text-xl text-[#554D47] leading-relaxed max-w-xl">
                  A guest scans your table QR, orders, and subscribes in one tap. When Tuesday is quiet or rain pours, broadcast a warm offer straight to their lock-screen — for <strong className="text-ink">₹0</strong>.
                </p>
              </Reveal>

              <Reveal delay={240} className="flex flex-col sm:flex-row gap-3">
                <ButtonLink href="/signup" size="lg" arrow>Start 7-day free trial · ₹0 today</ButtonLink>
                <ButtonLink href="/cafe-mocha" variant="outline" size="lg" external>
                  <Coffee className="w-4 h-4 text-primary" /> See the diner menu
                </ButtonLink>
              </Reveal>

              <Reveal delay={300}>
                <ul className="flex flex-wrap gap-x-5 sm:gap-x-6 gap-y-2 text-[12px] sm:text-[13px] font-semibold text-[#554D47]">
                  {["7-day free trial, cancel anytime", "Zero hardware to buy", "No app install for diners"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" /> {t}
                    </li>
                  ))}
                </ul>
              </Reveal>

              <Reveal delay={360}>
                <aside aria-label="Executive summary" className="max-w-xl rounded-2xl border border-line bg-white/80 backdrop-blur p-4 sm:p-5 flex gap-3.5">
                  <span className="mt-0.5 w-9 h-9 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">TL;DR</p>
                    <p className="text-[13px] text-[#554D47] leading-relaxed mt-1">
                      <strong className="text-ink">Cryemic</strong> is an Indian café POS and QR table-ordering platform (₹499/month flat) with built-in Web Push marketing. Broadcast to regulars&apos; lock-screens for ₹0 per message — no WhatsApp fees (₹0.75–₹0.90) or number-ban risk. Includes statutory 50/50 CGST &amp; SGST billing, 0% commission dynamic UPI QR and a real-time kitchen display.
                    </p>
                  </div>
                </aside>
              </Reveal>
            </div>

            <div className="lg:col-span-5 px-0 sm:px-0 mt-6 lg:mt-0">
              <HeroPhone />
            </div>
          </div>

          {/* Stat band */}
          <div className="absolute inset-x-0 bottom-0 translate-y-1/2 z-10 px-4 sm:px-6 hidden sm:block">
            <StatBand />
          </div>
        </section>

        <div className="sm:hidden px-4 -mt-10 relative z-10 pb-6">
          <StatBand />
        </div>

        {/* Marquee */}
        <div aria-hidden className="lp-marquee mt-0 sm:mt-24 bg-ink text-white overflow-hidden border-y border-white/10">
          <div className="lp-marquee-track flex items-center gap-10 py-4 whitespace-nowrap">
            {[...MARQUEE, ...MARQUEE].map((m, i) => (
              <span key={i} className="flex items-center gap-10 text-sm font-bold tracking-wide">
                {m}
                <span className="text-accent">✦</span>
              </span>
            ))}
          </div>
        </div>

        {/* ───────────────────── WHY PUSH ───────────────────── */}
        <section id="why-push" aria-labelledby="why-title" className="py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
            <Reveal>
              <SectionHead id="why-title" eyebrow="Own your audience" eyebrowIcon={<Bell className="w-3.5 h-3.5" />} title={<>Why should Indian cafés use Web Push instead of WhatsApp marketing?</>} />
            </Reveal>
            <Reveal delay={80}>
              <DirectAnswer>
                Web Push delivers promotional notifications directly to diner mobile lock-screens for ₹0 per message with zero risk of phone number bans. In contrast, WhatsApp Business API costs ₹0.75 to ₹0.90 per message in India and frequently suspends restaurant numbers when recipients mark broadcasts as spam.
              </DirectAnswer>
            </Reveal>

            <div className="grid md:grid-cols-6 gap-5">
              <Reveal className="md:col-span-4">
                <article className="h-full rounded-[28px] bg-white border border-line p-7 sm:p-9 shadow-[0_1px_0_rgba(31,26,23,0.04)] grid sm:grid-cols-2 gap-8 items-center">
                  <div className="space-y-3">
                    <span className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center"><CheckCircle2 className="w-5 h-5" /></span>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight">Zero per-message cost</h3>
                    <p className="text-sm text-[#554D47] leading-relaxed">
                      Sending 10,000 WhatsApp marketing messages costs between ₹7,500 and ₹9,000 every single campaign. With Cryemic, unlimited Web Push broadcasts are included in your flat ₹499/month fee.
                    </p>
                    <Link href="/tools/whatsapp-vs-push-calculator" className="group inline-flex items-center gap-1 text-sm font-bold text-primary">
                      Try the savings calculator <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </div>
                  <CostBars />
                </article>
              </Reveal>

              <Reveal delay={100} className="md:col-span-2">
                <article className="h-full rounded-[28px] bg-gradient-to-br from-[#FFF1E3] to-[#FBE3D6] border border-primary/15 p-7 space-y-4">
                  <BanVisual />
                  <h3 className="font-display text-xl font-extrabold tracking-tight">Immune to WhatsApp bans</h3>
                  <p className="text-sm text-[#554D47] leading-relaxed">
                    Meta enforces strict spam and quality-rating algorithms. If customers flag broadcasts, your official number is suspended. Web Push runs on open W3C browser protocols with zero deplatforming risk.
                  </p>
                </article>
              </Reveal>

              <Reveal className="md:col-span-6">
                <article className="rounded-[28px] bg-white border border-line p-7 sm:p-9 grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-3">
                    <span className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center"><Megaphone className="w-5 h-5" /></span>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight">Real-time ₹ revenue attribution</h3>
                    <p className="text-sm text-[#554D47] leading-relaxed max-w-md">
                      Cryemic measures the exact rupee sales resulting from each broadcast. When diners tap an alert and order within 24 hours, the order is attributed to that campaign so you know your exact ROI.
                    </p>
                  </div>
                  <AttributionVisual />
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ───────────────────── COMPARISON ───────────────────── */}
        <section id="comparison" aria-labelledby="compare-title" className="relative py-24 sm:py-32 bg-white border-y border-line">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <Reveal>
              <SectionHead align="center" id="compare-title" eyebrow="Sourced marketing matrix" title="Web Push vs. WhatsApp vs. SMS vs. Email for Indian cafés">
                Operational comparison based on public vendor documentation. Rates change, so confirm current pricing with each vendor.
              </SectionHead>
            </Reveal>

            <Reveal delay={80}>
              <div className="relative rounded-[28px] border border-line bg-bg shadow-[0_30px_70px_-40px_rgba(31,26,23,0.35)] overflow-hidden">
                <div className="overflow-x-auto lp-hide-scroll" tabIndex={0} role="region" aria-label="Messaging channel comparison table, scrollable">
                  <table className="w-full min-w-[860px] text-left text-[13px] border-separate border-spacing-0">
                    <caption className="sr-only">Cost, approval, ban risk, delivery, attribution and DPDP compliance for Web Push, WhatsApp Business API, SMS and Email in India</caption>
                    <thead>
                      <tr>
                        <th scope="col" className="sticky left-0 z-20 bg-bg p-4 pl-6 font-extrabold text-ink border-b border-line w-[190px]">Dimension</th>
                        <th scope="col" className="p-4 font-extrabold text-white bg-primary border-b border-primary rounded-t-2xl">
                          <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-accent" /> Cryemic Web Push</span>
                        </th>
                        <th scope="col" className="p-4 font-extrabold text-ink border-b border-line">WhatsApp Business API</th>
                        <th scope="col" className="p-4 font-extrabold text-ink border-b border-line">Promotional SMS</th>
                        <th scope="col" className="p-4 font-extrabold text-ink border-b border-line">Email newsletters</th>
                      </tr>
                    </thead>
                    <tbody className="text-[#554D47]">
                      {COMPARE_ROWS.map((r, i) => {
                        const last = i === COMPARE_ROWS.length - 1;
                        const b = last ? "" : "border-b border-line";
                        return (
                          <tr key={r.dim} className="hover:bg-white/70 transition-colors">
                            <th scope="row" className={`sticky left-0 z-10 bg-bg p-4 pl-6 font-bold text-ink ${b}`}>{r.dim}</th>
                            <td className={`p-4 font-bold text-primary bg-primary/[0.07] ${b} ${last ? "rounded-b-2xl" : ""}`}>
                              <span className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-success" />{r.cry}</span>
                            </td>
                            <td className={`p-4 ${b} ${r.waBad ? "text-danger font-bold" : ""}`}>{r.wa}</td>
                            <td className={`p-4 ${b}`}>{r.sms}</td>
                            <td className={`p-4 ${b}`}>{r.email}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="sm:hidden text-center text-[11px] font-semibold text-muted py-2.5 border-t border-line">← Swipe to compare →</p>
              </div>
            </Reveal>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-[12px] text-muted text-center sm:text-left max-w-xl">
                Sources: Meta Business Help Center (WhatsApp Business pricing for India), Apple Developer Web Push documentation, TRAI TCCCPR regulations. Pricing and rules change, so confirm current figures with each source.
              </p>
              <Link href="/compare/web-push-vs-whatsapp-marketing" className="group inline-flex items-center gap-1.5 text-sm font-bold text-primary shrink-0">
                Read the full comparison <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ───────────────────── HOW IT WORKS ───────────────────── */}
        <section id="how-it-works" aria-labelledby="how-title" className="py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
            <Reveal>
              <SectionHead align="center" id="how-title" eyebrow="Live in 5 minutes" eyebrowIcon={<Zap className="w-3.5 h-3.5" />} title="From a first-time guest to a regular — in three steps">
                No new hardware, no app store. Register, print your table QR cards and you&apos;re collecting subscribers from the very next order.
              </SectionHead>
            </Reveal>

            <ol className="relative grid md:grid-cols-3 gap-6">
              <span aria-hidden className="hidden md:block absolute top-[52px] left-[16%] right-[16%] h-px border-t-2 border-dashed border-primary/30" />
              {STEPS.map((s, i) => (
                <Reveal as="li" key={s.name} delay={i * 110} className="relative">
                  <div id={`step-${i + 1}`} className="h-full rounded-[28px] bg-white border border-line p-7 pt-9 text-center space-y-4 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(184,64,42,0.45)] hover:border-primary/40 transition-all duration-300">
                    <div className="relative mx-auto w-[72px] h-[72px] rounded-3xl bg-gradient-to-br from-primary-light to-primary text-white flex items-center justify-center shadow-[0_18px_36px_-14px_rgba(184,64,42,0.8)] -rotate-3">
                      <s.icon className="w-8 h-8" />
                      <span className="absolute -top-2.5 -right-2.5 w-7 h-7 rounded-full bg-ink text-white text-xs font-black flex items-center justify-center ring-4 ring-white">{i + 1}</span>
                    </div>
                    <h3 className="font-display text-xl font-extrabold tracking-tight">{s.name}</h3>
                    <p className="text-sm text-[#554D47] leading-relaxed">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ───────────────────── LIVE DEMO ───────────────────── */}
        <section id="demo" aria-labelledby="demo-title" className="relative isolate overflow-hidden py-24 sm:py-32 bg-ink text-white">
          <div aria-hidden className="absolute inset-0 -z-10 lp-dots-light [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div aria-hidden className="absolute -top-40 left-1/2 -translate-x-1/2 -z-10 w-[900px] h-[500px] rounded-full bg-primary/30 blur-[120px]" />
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
            <Reveal>
              <SectionHead dark align="center" id="demo-title" eyebrow="Interactive live preview" eyebrowIcon={<Sparkles className="w-3.5 h-3.5" />} title="Type an offer. See how your regulars receive it.">
                No WhatsApp template approvals. No per-message fees. Your alert appears instantly on their lock-screen like a native app.
              </SectionHead>
            </Reveal>
            <Reveal delay={100}>
              <InteractiveLandingDemo />
            </Reveal>
          </div>
        </section>

        {/* ───────────────────── FEATURES ───────────────────── */}
        <section id="features" aria-labelledby="features-title" className="py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
            <Reveal>
              <SectionHead id="features-title" eyebrow="Operations engine" eyebrowIcon={<UtensilsCrossed className="w-3.5 h-3.5" />} title="How do table QR ordering, GST billing and dynamic UPI work on Cryemic?" />
            </Reveal>
            <Reveal delay={80}>
              <DirectAnswer>
                Diners scan tabletop QR codes to customise dishes and place orders with zero app installs. The kitchen receives tickets on a real-time KDS screen with audio chimes. Counter staff bill the order with a statutory 50/50 CGST &amp; SGST breakdown and a dynamic UPI QR code that deposits money directly into the café&apos;s bank account with 0% commission.
              </DirectAnswer>
            </Reveal>

            <div className="grid md:grid-cols-6 gap-5">
              <FeatureCard className="md:col-span-3" icon={QrCode} title="Frictionless QR menus" href="/features/qr-ordering" visual={<QrMenuMock />} tint="from-[#FFF1E3] to-[#FFF8F0]">
                Fast loading on 4G networks. Guests customise milk choices, sweetness and toppings without downloading any application.
              </FeatureCard>
              <FeatureCard className="md:col-span-3" icon={Bell} title="Real-time KDS board" href="/features/kds" visual={<KdsMock />} tint="from-[#F1EBDD] to-[#FAF7F2]" wide>
                Two-tone audio chimes notify the kitchen and baristas when orders arrive. A 4-column board tracks ticket progress from Pending to Paid.
              </FeatureCard>
              <FeatureCard className="md:col-span-3" icon={Receipt} title="Statutory GST billing" href="/features/gst-billing" visual={<GstBill />} tint="from-[#FBE3D6] to-[#FFF1E3]">
                50/50 CGST and SGST calculation, rupee round-off, fiscal-year sequential invoice numbering and 80mm thermal receipts.
              </FeatureCard>
              <FeatureCard className="md:col-span-3" icon={Smartphone} title="Dynamic UPI QR codes" href="/features/upi-qr" visual={<UpiMock />} tint="from-[#FFF4D6] to-[#FFF9EA]">
                Generated per order on receipts for exact bill totals. Diners scan with GPay, PhonePe or Paytm for 0% commission settlement.
              </FeatureCard>
            </div>

            <Reveal>
              <ul className="flex flex-wrap justify-center gap-2.5" aria-label="More included features">
                {[
                  { i: Boxes, t: "Recipe inventory & low-stock alerts", h: "/features/inventory" },
                  { i: Users, t: "5 staff roles & permissions", h: "/features" },
                  { i: Wand2, t: "AI bulk menu import", h: "/features" },
                  { i: MoonStar, t: "Quiet Hours 10 PM – 8 AM", h: "/features/web-push" },
                  { i: ChefHat, t: "Counter POS for walk-ins", h: "/features" },
                ].map(({ i: Icon, t, h }) => (
                  <li key={t}>
                    <Link href={h} className="inline-flex items-center gap-2 rounded-full bg-white border border-line px-4 py-2.5 text-[13px] font-bold hover:border-primary/50 hover:-translate-y-0.5 hover:shadow-md transition-all">
                      <Icon className="w-4 h-4 text-primary" /> {t}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        {/* ───────────────────── FOUNDER ───────────────────── */}
        <section id="about" aria-labelledby="founder-title" className="py-24 sm:py-28 bg-cream-2/70 border-y border-line">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
            <Reveal>
              <article className="relative overflow-hidden rounded-[32px] bg-white border border-line p-8 sm:p-12 shadow-[0_30px_70px_-40px_rgba(31,26,23,0.35)]">
                <span aria-hidden className="absolute -top-6 right-6 font-display text-[200px] leading-none font-black text-primary/[0.07] select-none">“</span>
                <div className="relative flex items-center gap-4">
                  <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-light to-primary text-white flex items-center justify-center font-display font-black text-2xl rotate-3 shadow-lg">T</span>
                  <div>
                    <h2 id="founder-title" className="font-display font-extrabold text-xl sm:text-2xl tracking-tight">A direct note from {APP_CONFIG.founder.name}, Founder</h2>
                    <p className="text-sm text-muted font-medium">Independent software, built in Pune, India</p>
                  </div>
                </div>
                <div className="relative mt-6 space-y-4 text-[15px] text-[#554D47] leading-relaxed max-w-3xl">
                  <p>Cryemic was built to give Indian cafés what big brands build custom apps for — an owned, private notification channel directly on diners&apos; phone screens. We don&apos;t have fake corporate logos or fabricated reviews to show you. We are launching with an exclusive founding cohort of independent cafés.</p>
                  <p>When you register, you get direct access to our engineering team for setup assistance. Your data is isolated in your own tenant database via PostgreSQL RLS, your consent flows follow strict Indian privacy norms under the DPDP Act 2023, and your subscription can be cancelled in 1 click at any time.</p>
                </div>
                <div className="relative mt-7 flex flex-wrap gap-2.5 text-[13px] font-bold">
                  <a href={`mailto:${APP_CONFIG.supportEmail}`} className="inline-flex items-center gap-2 rounded-full bg-bg border border-line px-4 py-2.5 hover:border-primary/50 transition-colors"><Mail className="w-4 h-4 text-primary" />{APP_CONFIG.supportEmail}</a>
                  <a href={`tel:${APP_CONFIG.supportPhoneHref}`} className="inline-flex items-center gap-2 rounded-full bg-bg border border-line px-4 py-2.5 hover:border-primary/50 transition-colors"><Phone className="w-4 h-4 text-primary" />{APP_CONFIG.supportPhone}</a>
                  <a href={APP_CONFIG.founder.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-bg border border-line px-4 py-2.5 hover:border-primary/50 transition-colors"><UserRound className="w-4 h-4 text-primary" />LinkedIn</a>
                  <span className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-muted"><MapPin className="w-4 h-4" />Pune, India</span>
                </div>
              </article>
            </Reveal>
            <Reveal delay={100}><TestimonialSlot /></Reveal>
          </div>
        </section>

        {/* ───────────────────── PRICING ───────────────────── */}
        <section id="pricing" aria-labelledby="pricing-title" className="py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
            <Reveal>
              <SectionHead align="center" id="pricing-title" eyebrow="Honest, predictable pricing" title="One simple price. No surprises.">
                No tiers. No per-message surcharges. No commission on food orders.
              </SectionHead>
            </Reveal>

            <Reveal delay={100}>
              <div className="relative max-w-3xl mx-auto">
                <div aria-hidden className="absolute -inset-1 rounded-[40px] bg-gradient-to-br from-primary via-accent to-primary-light opacity-70 blur-xl" />
                <div className="relative overflow-hidden rounded-[36px] bg-ink text-white p-8 sm:p-12">
                  <div aria-hidden className="absolute inset-0 lp-dots-light opacity-60" />
                  <div aria-hidden className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-primary/50 blur-3xl" />
                  <div className="relative flex flex-wrap items-start justify-between gap-4 pb-8 border-b border-white/10">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent">Cryemic Starter Plan · 7-Day Free Trial</p>
                      <p className="mt-2 flex flex-wrap items-baseline gap-2">
                        <span className="font-display text-5xl sm:text-7xl lg:text-8xl font-black tabular-nums tracking-tight">₹499</span>
                        <span className="text-xs sm:text-sm font-semibold text-white/70">/ month · GST-inclusive after 7-day trial</span>
                      </p>
                    </div>
                    <span className="rounded-full bg-success/20 text-[#8FE0B0] border border-success/40 px-3.5 py-1 text-xs font-extrabold">0% commission</span>
                  </div>

                  <ul className="relative grid sm:grid-cols-2 gap-x-8 gap-y-3.5 py-8 text-sm">
                    {PRICE_FEATURES.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-white/90">
                        <CheckCircle2 className="w-[18px] h-[18px] mt-px text-accent shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="relative space-y-4">
                    <ButtonLink href="/signup" variant="primary" size="lg" arrow className="w-full">Start 7-day free trial · ₹0 today</ButtonLink>
                    <ul className="flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-6 gap-y-1.5 text-[12px] font-semibold text-white/70">
                      <li>✓ 7 days full access</li>
                      <li>✓ Cancel anytime with 1 click</li>
                      <li>✓ First charge on day 8 (₹499)</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ───────────────────── FAQ ───────────────────── */}
        <section id="faq" aria-labelledby="faq-title" className="py-24 sm:py-32 bg-white border-t border-line">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
            <Reveal>
              <SectionHead id="faq-title" eyebrow="Operator knowledge base" title="Frequently asked questions">
                Factual, transparent answers for Indian café and restaurant operators — grouped so you can jump straight to what matters.
              </SectionHead>
            </Reveal>
            <Faq />
          </div>
        </section>

        {/* ───────────────────── FINAL CTA ───────────────────── */}
        <section aria-labelledby="cta-title" className="px-4 sm:px-6 py-20 sm:py-28">
          <Reveal>
            <div className="lp-grain relative isolate overflow-hidden max-w-6xl mx-auto rounded-[40px] bg-gradient-to-br from-primary-light via-primary to-[#8E2E1D] text-white text-center px-6 py-16 sm:py-24">
              <div aria-hidden className="absolute inset-0 -z-10 lp-dots-light opacity-70" />
              <div aria-hidden className="lp-blob absolute -top-20 -left-20 -z-10 w-80 h-80 rounded-full bg-accent/40 blur-3xl" />
              <div aria-hidden className="lp-blob absolute -bottom-24 -right-16 -z-10 w-96 h-96 rounded-full bg-white/20 blur-3xl [animation-delay:-5s]" />
              <h2 id="cta-title" className="font-display text-4xl sm:text-6xl font-black tracking-tight leading-[1.04] max-w-3xl mx-auto text-balance">
                Ready to turn one-time diners into regulars?
              </h2>
              <p className="mt-5 text-base sm:text-lg text-white/85 max-w-xl mx-auto leading-relaxed">
                Join the founding cohort of cafés taking back control of their customer communication. Go live with table QR menus and GST billing in under 5 minutes.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
                <ButtonLink href="/signup" variant="light" size="lg" arrow>Start 7-day free trial</ButtonLink>
                <ButtonLink href="/cafe-mocha" variant="outline" size="lg" external className="!bg-transparent !text-white !border-white/40 hover:!bg-white/10">
                  Test the live customer menu
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* ───────────────────── FOOTER ───────────────────── */}
      <footer className="relative overflow-hidden border-t border-line bg-white pt-16 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-4">
              <Link href="/" className="inline-flex items-center gap-2.5" aria-label={`${APP_CONFIG.name} home`}>
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-light to-primary flex items-center justify-center text-white"><UtensilsCrossed className="w-5 h-5" /></span>
                <span className="font-display text-2xl font-extrabold tracking-tight">{APP_CONFIG.name}</span>
              </Link>
              <p className="text-sm text-muted leading-relaxed max-w-xs">
                Café POS, QR table ordering, statutory GST billing and lock-screen Web Push marketing — for independent Indian cafés. ₹499/month flat.
              </p>
              <ButtonLink href="/signup" size="sm" arrow>Register your café</ButtonLink>
            </div>
            <nav aria-label="Footer" className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
              {FOOTER_COLS.map((col) => (
                <div key={col.title}>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink mb-3">{col.title}</p>
                  <ul className="space-y-2">
                    {col.links.map(([label, href]) => (
                      <li key={label}>
                        <Link href={href} className="text-muted font-medium hover:text-primary transition-colors">{label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div aria-hidden className="font-display font-black text-[22vw] sm:text-[170px] leading-[0.95] tracking-tighter text-center text-primary/[0.07] select-none mt-12 pb-6 overflow-hidden">
            cryemic
          </div>

          <div className="pt-6 border-t border-line flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted font-medium">
            <p>© 2026 {APP_CONFIG.name}. Made in Pune, India.</p>
            <p>{APP_CONFIG.name} Technologies · DPDP-ready · 0% order commission</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function StatBand() {
  const stats = [
    { v: "₹0", l: "per push message" },
    { v: "₹499", l: "flat per month, GST incl." },
    { v: "0%", l: "commission on food orders" },
    { v: "<5 min", l: "to go live" },
  ];
  return (
    <dl className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 rounded-[28px] bg-white border border-line shadow-[0_30px_70px_-30px_rgba(31,26,23,0.4)] divide-x divide-y md:divide-y-0 divide-line overflow-hidden">
      {stats.map((s) => (
        <div key={s.l} className="px-4 py-5 sm:py-6 text-center">
          <dt className="sr-only">{s.l}</dt>
          <dd className="font-display text-3xl sm:text-4xl font-black tracking-tight text-primary tabular-nums">{s.v}</dd>
          <p aria-hidden className="text-[11px] sm:text-xs font-bold text-muted mt-1">{s.l}</p>
        </div>
      ))}
    </dl>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  href,
  visual,
  tint,
  children,
  className = "",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  href: string;
  visual: React.ReactNode;
  tint: string;
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <Reveal className={className}>
      <article className="group h-full flex flex-col rounded-[28px] bg-white border border-line overflow-hidden hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_40px_80px_-40px_rgba(184,64,42,0.5)] transition-all duration-300">
        <div className={`relative p-6 sm:p-8 bg-gradient-to-br ${tint} h-[340px] flex items-center justify-center`}>
          <div aria-hidden className="absolute inset-0 lp-dots opacity-40" />
          <div className="relative w-full">{visual}</div>
        </div>
        <div className="p-6 sm:p-8 space-y-2.5 flex-1 flex flex-col">
          <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Icon className="w-[18px] h-[18px]" /></span>
            {title}
          </h3>
          <p className="text-sm text-[#554D47] leading-relaxed flex-1">{children}</p>
          <Link href={href} className="inline-flex items-center gap-1 text-sm font-bold text-primary pt-1">
            Learn more <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </article>
    </Reveal>
  );
}
