import { Plus, Mail, Phone } from "lucide-react";
import { APP_CONFIG } from "@/lib/config";
import { FAQ_CATEGORIES, HOME_FAQS } from "./data";
import { Reveal } from "./reveal";

/** Grouped FAQ with sticky category rail. Native <details> keeps every answer in the HTML. */
export function Faq() {
  return (
    <div className="grid lg:grid-cols-12 gap-10 lg:gap-14">
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-28 space-y-5">
          <nav aria-label="FAQ categories" className="flex lg:flex-col gap-2 overflow-x-auto lp-hide-scroll -mx-4 px-4 lg:mx-0 lg:px-0 pb-1">
            {FAQ_CATEGORIES.map((c, i) => (
              <a
                key={c.id}
                href={`#faq-${c.id}`}
                className="group shrink-0 lg:shrink flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 hover:border-primary/50 hover:shadow-[0_10px_30px_-18px_rgba(184,64,42,0.6)] transition-all"
              >
                <span className="w-7 h-7 rounded-lg bg-primary/10 text-primary text-xs font-black flex items-center justify-center tabular-nums">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-[13px] font-bold text-ink whitespace-nowrap lg:whitespace-normal">{c.label}</span>
                  <span className="hidden lg:block text-[11px] text-muted font-medium leading-snug">{c.blurb}</span>
                </span>
              </a>
            ))}
          </nav>

          <div className="hidden lg:block rounded-3xl bg-ink text-white p-6 relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-primary/50 blur-3xl" />
            <p className="relative font-display text-xl font-extrabold leading-tight">Still have a question?</p>
            <p className="relative text-sm text-white/70 mt-1.5">Talk to the founder directly — we reply fast.</p>
            <div className="relative mt-4 grid gap-2 text-[13px] font-bold">
              <a href={`mailto:${APP_CONFIG.supportEmail}`} className="flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors px-4 py-2.5">
                <Mail className="w-4 h-4 text-accent" /> {APP_CONFIG.supportEmail}
              </a>
              <a href={`tel:${APP_CONFIG.supportPhoneHref}`} className="flex items-center gap-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors px-4 py-2.5">
                <Phone className="w-4 h-4 text-accent" /> {APP_CONFIG.supportPhone}
              </a>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:col-span-8 space-y-12">
        {FAQ_CATEGORIES.map((cat, ci) => (
          <section key={cat.id} id={`faq-${cat.id}`} aria-labelledby={`faq-h-${cat.id}`} className="scroll-mt-28">
            <h3 id={`faq-h-${cat.id}`} className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-ink mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-primary text-white text-sm font-black flex items-center justify-center tabular-nums">
                {ci + 1}
              </span>
              {cat.label}
            </h3>
            <div className="space-y-3">
              {HOME_FAQS.filter((f) => f.category === cat.id).map((faq, i) => (
                <Reveal key={faq.question} delay={i * 40}>
                  <details className="lp-faq group rounded-2xl border border-line bg-white transition-all" {...(ci === 0 && i === 0 ? { open: true } : {})}>
                    <summary className="flex items-center gap-4 p-5 sm:p-6">
                      <h4 className="flex-1 text-[15px] sm:text-base font-bold text-ink leading-snug">{faq.question}</h4>
                      <span className="lp-faq-icon mt-0.5 w-8 h-8 shrink-0 rounded-full bg-cream-2 text-primary flex items-center justify-center">
                        <Plus className="w-4 h-4" />
                      </span>
                    </summary>
                    <p className="px-5 sm:px-6 pb-5 sm:pb-6 -mt-1 text-sm sm:text-[15px] text-[#3b4836] leading-relaxed max-w-3xl">
                      {faq.answer}
                    </p>
                  </details>
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
