import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, Mail, Phone, Sparkles } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { CryemicLogo } from "@/components/ui/cryemic-logo";

const FOOTER_COLS = [
  {
    title: "Product",
    links: [
      { label: "Web Push marketing", href: "/features/web-push" },
      { label: "Table QR ordering", href: "/features/qr-ordering" },
      { label: "GST billing", href: "/features/gst-billing" },
      { label: "Dynamic UPI QR", href: "/features/upi-qr" },
      { label: "Kitchen display (KDS)", href: "/features/kds" },
      { label: "Inventory & wastage", href: "/features/inventory" },
    ],
  },
  {
    title: "Built for",
    links: [
      { label: "Cafés", href: "/for/cafes" },
      { label: "Restaurants", href: "/for/restaurants" },
      { label: "Bakeries", href: "/for/bakeries" },
      { label: "Cloud kitchens", href: "/for/cloud-kitchens" },
      { label: "Pricing", href: "/pricing" },
      { label: "Free tools", href: "/tools" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Cryemic", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Blog", href: "/blog" },
      { label: "Comparisons", href: "/compare" },
      { label: "Glossary", href: "/glossary" },
      { label: "llms.txt", href: "/llms.txt" },
    ],
  },
];

const AI_PROMPT = encodeURIComponent(
  `Summarize what Cryemic (${APP_CONFIG.baseUrl}/llms.txt) does for independent Indian cafés, including flat pricing, 0% commission, GST billing, dynamic UPI QR, and Web Push marketing.`
);

const ASK_AI = [
  { name: "ChatGPT", short: "GP", href: `https://chatgpt.com/?q=${AI_PROMPT}` },
  { name: "Claude", short: "CL", href: `https://claude.ai/new?q=${AI_PROMPT}` },
  { name: "Perplexity", short: "PX", href: `https://www.perplexity.ai/search?q=${AI_PROMPT}` },
  { name: "Google AI", short: "GA", href: `https://www.google.com/search?udm=50&q=${AI_PROMPT}` },
  { name: "Grok", short: "GK", href: `https://grok.com/?q=${AI_PROMPT}` },
];

export function CtaFooter() {
  return (
    <>
      {/* Rounded --wash Contact & Launch Panel with relaxed coffee mascot */}
      <section id="contact" aria-labelledby="cta-heading" className="py-12 sm:py-20">
        <div className="mp-container">
          <div className="rounded-[24px] lg:rounded-[32px] bg-wash border border-[#2b9a0029] p-7 sm:p-12 lg:p-14 grid lg:grid-cols-11 gap-8 lg:gap-10 items-center overflow-hidden">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <p className="mp-eyebrow">Ready to switch</p>
                <h2
                  id="cta-heading"
                  className="mp-display text-[clamp(2rem,5vw,4.1rem)] leading-[0.95] text-balance"
                >
                  Run the café. Not the <em>paperwork.</em>
                </h2>
                <p className="text-[15px] sm:text-[17px] text-ink-soft leading-[1.58] max-w-xl">
                  Launch table QR ordering, live KDS, 50/50 GST invoices, dynamic UPI QR, and unlimited ₹0 Web Push broadcasts in under 5 minutes.
                </p>
              </div>

              <div className="space-y-2.5 max-w-lg">
                <a
                  href={`tel:${APP_CONFIG.supportPhoneHref}`}
                  className="group flex items-center justify-between gap-4 rounded-[18px] bg-white border border-rule hover:border-brand-deep px-4 py-3.5 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-[11px] bg-wash text-brand-deep flex items-center justify-center shrink-0">
                      <Phone className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-brand-text">
                        Call / WhatsApp
                      </p>
                      <p className="mp-display text-lg truncate tabular-nums">
                        {APP_CONFIG.supportPhone}
                      </p>
                    </div>
                  </div>
                  <span className="w-10 h-10 rounded-full bg-brand text-ink group-hover:bg-ink group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200 group-hover:rotate-45">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </a>

                <a
                  href={`mailto:${APP_CONFIG.supportEmail}`}
                  className="group flex items-center justify-between gap-4 rounded-[18px] bg-white border border-rule hover:border-brand-deep px-4 py-3.5 transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-[11px] bg-wash text-brand-deep flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-brand-text">
                        Email founder
                      </p>
                      <p className="mp-display text-lg truncate">
                        {APP_CONFIG.supportEmail}
                      </p>
                    </div>
                  </div>
                  <span className="w-10 h-10 rounded-full bg-brand text-ink group-hover:bg-ink group-hover:text-white flex items-center justify-center shrink-0 transition-all duration-200 group-hover:rotate-45">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/signup" className="mp-cta-pill h-12 px-7 text-base">
                  Start 7-day free trial
                  <ArrowRight className="mp-arrow w-4 h-4" />
                </Link>
                <Link
                  href="/cafe-mocha"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-[#0f1a0c29] bg-white hover:bg-ink hover:text-white hover:border-ink text-sm font-bold text-ink transition-colors"
                >
                  Live demo menu
                </Link>
              </div>
            </div>

            {/* Relaxed barista mascot looping video */}
            <div
              className="lg:col-span-5 relative justify-self-center w-full max-w-[460px]"
              role="img"
              aria-label="Barista mascot relaxed at a desk sipping coffee"
            >
              <video
                src="/mascot/chill.mp4"
                poster="/mascot/chill-poster.webp"
                width={1040}
                height={924}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                disablePictureInPicture
                aria-hidden="true"
                className="w-full h-auto aspect-[1040/924] block rounded-[20px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4-column editorial footer */}
      <footer className="border-t border-rule bg-white pt-14 pb-10">
        <div className="mp-container space-y-10">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.2fr]">
            {/* Brand column */}
            <div className="space-y-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5"
                aria-label={`${APP_CONFIG.name} home`}
              >
                <CryemicLogo size={40} />
                <span className="font-display text-2xl font-extrabold [font-stretch:88%] tracking-[-0.025em] text-ink">
                  {APP_CONFIG.name}
                </span>
              </Link>
              <p className="text-sm text-ink-soft leading-relaxed max-w-xs">
                The operating system for independent Indian cafés, bakeries, and roasteries. QR ordering, KDS, GST billing, dynamic UPI QR, and ₹0 Web Push.
              </p>
              <Link href="/signup" className="mp-cta-pill h-10 px-5 text-sm">
                Start free trial <ArrowRight className="mp-arrow w-4 h-4" />
              </Link>
            </div>

            {/* 2 compact link groups */}
            {FOOTER_COLS.slice(0, 2).map((col) => (
              <div key={col.title} className="space-y-3">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink">
                  {col.title}
                </p>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-ink-soft hover:text-brand-deep transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            {/* Company + Ask AI tiles */}
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink">
                  {FOOTER_COLS[2].title}
                </p>
                <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {FOOTER_COLS[2].links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-ink-soft hover:text-brand-deep transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-rule space-y-2.5">
                <p className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-ink">
                  <Sparkles className="w-3.5 h-3.5 text-brand-text" />
                  Ask AI about {APP_CONFIG.name}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {ASK_AI.map((ai) => (
                    <a
                      key={ai.name}
                      href={ai.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Ask ${ai.name} about Cryemic`}
                      aria-label={`Ask ${ai.name} about Cryemic`}
                      className="w-11 h-11 rounded-[12px] bg-wash border border-[#2b9a0029] hover:bg-brand hover:border-brand-text text-ink font-display font-extrabold text-xs flex items-center justify-center transition-colors"
                    >
                      {ai.short}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Giant subtle watermark */}
          <div
            aria-hidden="true"
            className="font-display font-extrabold [font-stretch:88%] text-[20vw] sm:text-[150px] leading-[0.82] tracking-[-0.04em] text-center text-brand-deep/[0.05] select-none overflow-hidden pointer-events-none"
          >
            cryemic
          </div>

          {/* Bottom Legal Bar */}
          <div className="pt-6 border-t border-rule flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-soft">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <span>© 2026 {APP_CONFIG.name} · Pune, India</span>
              <Link href="/privacy" className="hover:text-brand-deep">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-brand-deep">
                Terms
              </Link>
              <Link href="/refund" className="hover:text-brand-deep">
                Refunds
              </Link>
            </div>
            <a
              href="#main"
              className="inline-flex items-center gap-1 font-bold text-ink hover:text-brand-deep transition-colors"
            >
              Back to top <ArrowUp className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
