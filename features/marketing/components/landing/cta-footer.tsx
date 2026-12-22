import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, Mail, Phone, Sparkles } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { CryemicLogo } from "@/components/ui/cryemic-logo";
import { LazyVideo } from "./lazy-video";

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

const ASK_AI: { name: string; href: string; path: string; fillRule?: "evenodd" }[] = [
  {
    name: "ChatGPT",
    href: `https://chatgpt.com/?q=${AI_PROMPT}`,
    fillRule: "evenodd",
    path: "M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z",
  },
  {
    name: "Claude",
    href: `https://claude.ai/new?q=${AI_PROMPT}`,
    path: "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  },
  {
    name: "Perplexity",
    href: `https://www.perplexity.ai/search?q=${AI_PROMPT}`,
    path: "M22.3977 7.0896h-2.3106V.0676l-7.5094 6.3542V.1577h-1.1554v6.1966L4.4904 0v7.0896H1.6023v10.3976h2.8882V24l6.932-6.3591v6.2005h1.1554v-6.0469l6.9318 6.1807v-6.4879h2.8882V7.0896zm-3.4657-4.531v4.531h-5.355l5.355-4.531zm-13.2862.0676 4.8691 4.4634H5.6458V2.6262zM2.7576 16.332V8.245h7.8476l-6.1149 6.1147v1.9723H2.7576zm2.8882 5.0404v-3.8852h.0001v-2.6488l5.7763-5.7764v7.0111l-5.7764 5.2993zm12.7086.0248-5.7766-5.1509V9.0618l5.7766 5.7766v6.5588zm2.8882-5.0652h-1.733v-1.9723L13.3948 8.245h7.8478v8.087z",
  },
  {
    name: "Google AI",
    href: `https://www.google.com/search?udm=50&q=${AI_PROMPT}`,
    path: "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
  },
  {
    name: "Grok",
    href: `https://grok.com/?q=${AI_PROMPT}`,
    fillRule: "evenodd",
    path: "M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815",
  },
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
              <LazyVideo
                src="/mascot/chill.mp4"
                poster="/mascot/chill-poster.webp"
                width={1040}
                height={924}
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
                      className="w-11 h-11 rounded-[12px] bg-wash border border-[#2b9a0029] hover:bg-brand hover:border-brand-text text-ink flex items-center justify-center transition-colors"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        className="w-[18px] h-[18px] fill-current"
                        fillRule={ai.fillRule}
                      >
                        <path d={ai.path} />
                      </svg>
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
