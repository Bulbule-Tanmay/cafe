import Link from "next/link";
import { UtensilsCrossed, ArrowRight, CheckCircle2, ShieldCheck, Heart } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const FOOTER_COLS = [
  {
    title: "Product",
    links: [
      { label: "Web Push marketing", href: "/features/web-push" },
      { label: "Table QR ordering", href: "/features/qr-ordering" },
      { label: "GST billing", href: "/features/gst-billing" },
      { label: "Dynamic UPI QR", href: "/features/upi-qr" },
      { label: "Kitchen display (KDS)", href: "/features/kds" },
      { label: "Inventory & Wastage", href: "/features/inventory" },
    ],
  },
  {
    title: "Built for",
    links: [
      { label: "Cafés", href: "/for/cafes" },
      { label: "Restaurants", href: "/for/restaurants" },
      { label: "Bakeries", href: "/for/bakeries" },
      { label: "Cloud kitchens", href: "/for/cloud-kitchens" },
      { label: "Bengaluru", href: "/cities/bengaluru" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Free tools & calculators", href: "/tools" },
      { label: "Push vs WhatsApp", href: "/compare/web-push-vs-whatsapp-marketing" },
      { label: "Glossary", href: "/glossary" },
      { label: "Pricing", href: "/pricing" },
      { label: "llms.txt", href: "/llms.txt" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Cryemic", href: "/about" },
      { label: "Contact founder", href: "/contact" },
      { label: "Staff login", href: "/login" },
      { label: "Register outlet", href: "/signup" },
      { label: "Privacy (DPDP Act)", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
      { label: "Refund policy", href: "/refund" },
    ],
  },
];

export function CtaFooter() {
  return (
    <>
      {/* ───────────────────────── FINAL CTA ───────────────────────── */}
      <section aria-labelledby="cta-heading" className="px-4 sm:px-6 py-20 sm:py-28">
        <div className="relative isolate overflow-hidden max-w-6xl mx-auto rounded-[36px] bg-gradient-to-br from-primary-light via-primary to-[#7D2617] text-white px-6 sm:px-12 py-16 sm:py-24 shadow-2xl text-center">
          {/* Ambient lighting */}
          <div aria-hidden="true" className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-accent/30 blur-3xl pointer-events-none" />
          <div aria-hidden="true" className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-white/20 blur-3xl pointer-events-none" />

          <h2
            id="cta-heading"
            className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] max-w-3xl mx-auto text-balance"
          >
            Run your entire café. Bring regulars back for ₹0.
          </h2>

          <p className="mt-5 text-sm sm:text-lg text-white/90 max-w-2xl mx-auto leading-relaxed">
            Table QR ordering, live kitchen display, statutory GST invoices, and dynamic UPI QR. Plus unlimited lock-screen push notifications to your regulars. All for flat ₹499/month.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link
              href="/signup"
              className="lp-shine inline-flex items-center justify-center gap-2 h-13 px-8 rounded-full bg-white hover:bg-[#FAF7F2] text-primary text-base font-extrabold shadow-xl transition-all cursor-pointer"
            >
              Start 7-day free trial · ₹0 today
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/cafe-mocha"
              className="inline-flex items-center justify-center gap-2 h-13 px-7 rounded-full border border-white/40 hover:bg-white/10 text-white text-base font-bold transition-all cursor-pointer"
            >
              Explore live demo menu
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-semibold text-white/80">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent" /> 7-day free trial
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent" /> 0% order commission
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent" /> Ready in under 5 minutes
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-accent" /> No app install needed
            </span>
          </div>
        </div>
      </section>

      {/* ───────────────────────── FOOTER ───────────────────────── */}
      <footer className="relative border-t border-[#E7DFD3] bg-white pt-16 pb-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-10">
            {/* Brand column */}
            <div className="lg:col-span-4 space-y-4">
              <Link href="/" className="inline-flex items-center gap-2.5" aria-label={`${APP_CONFIG.name} home`}>
                <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-light to-primary flex items-center justify-center text-white shadow-sm">
                  <UtensilsCrossed className="w-5 h-5" />
                </span>
                <span className="font-display text-2xl font-black tracking-tight text-[#1F1A17]">
                  {APP_CONFIG.name}
                </span>
              </Link>

              <p className="text-sm text-[#554D47] leading-relaxed max-w-sm">
                The complete operating system for independent Indian cafés, bakeries, and roasteries. Table QR ordering, kitchen display, 50/50 GST billing, dynamic UPI QR, and lock-screen Web Push marketing.
              </p>

              <div className="pt-1">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary hover:underline"
                >
                  Register your café outlet <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Links Columns */}
            <nav aria-label="Footer Navigation" className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs sm:text-[13px]">
              {FOOTER_COLS.map((col) => (
                <div key={col.title} className="space-y-3">
                  <p className="font-extrabold uppercase tracking-wider text-[#1F1A17]">
                    {col.title}
                  </p>
                  <ul className="space-y-2.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="text-[#6F655C] font-medium hover:text-primary transition-colors"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          {/* Large Cryemic Watermark */}
          <div
            aria-hidden="true"
            className="font-display font-black text-[20vw] sm:text-[160px] leading-[0.85] tracking-tighter text-center text-primary/[0.04] select-none mt-12 pb-4 overflow-hidden pointer-events-none"
          >
            cryemic
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-[#E7DFD3] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6F655C] font-medium">
            <p>© 2026 {APP_CONFIG.name}. Crafted with care in Pune, India.</p>
            <p className="flex items-center gap-1">
              DPDP Act 2023 Compliant · 0% Order Commission · Flat ₹499/mo
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
