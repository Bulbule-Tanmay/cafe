"use client";

import Link from "next/link";
import { CheckCircle2, ArrowUpRight } from "lucide-react";
import { CostBars, BanVisual } from "./visuals";
import { ILLUSTRATIVE_SCENARIOS } from "./data";

const COMPARE_ROWS = [
  {
    dim: "Cost per 10,000 messages",
    cry: "₹0 (included in ₹499/mo)",
    wa: "₹7,500 – ₹9,000 (Meta conversation rates)",
    sms: "₹1,500 – ₹2,500 (SMS gateway + DLT fees)",
    email: "₹300 – ₹1,200 (Mailchimp/Brevo tiers)",
  },
  {
    dim: "Pre-approval / template gate",
    cry: "None — instant custom broadcasts",
    wa: "Mandatory Meta 24–48h template review",
    sms: "Mandatory TRAI DLT template registry",
    email: "Subject-line spam scoring filters",
  },
  {
    dim: "De-platform / ban risk",
    cry: "Zero — open W3C browser standard",
    wa: "High — number bans on user spam reports",
    sms: "Medium — DLT suspension on content mismatch",
    email: "Domain blacklisting / spam folder",
    waBad: true,
  },
  {
    dim: "Delivery surface",
    cry: "Phone lock-screen & notification shade",
    wa: "WhatsApp chat inbox (competes with friends)",
    sms: "SMS app (buried under OTPs & spam)",
    email: "Promotions tab / junk folder",
  },
  {
    dim: "Sales revenue attribution",
    cry: "Exact ₹ order tracking (24h window)",
    wa: "Untracked unless manual coupon keyed",
    sms: "Untracked unless manual coupon keyed",
    email: "Click-through tracking only",
  },
  {
    dim: "DPDP Act 2023 compliance",
    cry: "Built-in browser consent & Quiet Hours",
    wa: "Requires separate opt-in record proof",
    sms: "DND registry scrub mandatory",
    email: "Unsubscribe link required",
  },
];

export function ComparisonSection() {
  return (
    <section
      id="comparison"
      aria-labelledby="compare-heading"
      className="py-20 sm:py-28 bg-white border-y border-rule"
    >
      <div className="mp-container space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <p className="mp-eyebrow">Push vs WhatsApp</p>
          <h2
            id="compare-heading"
            className="mp-display text-[clamp(2rem,4.8vw,3.9rem)] text-balance"
          >
            Why Indian cafés pick Web Push over <em>WhatsApp fees.</em>
          </h2>
          <p className="text-[15px] sm:text-[17px] text-ink-soft leading-[1.55]">
            WhatsApp charges per conversation and freezes numbers when diners flag promos. Cryemic gives you an owned lock-screen channel for ₹0 per message.
          </p>
        </div>

        <div className="grid md:grid-cols-6 gap-5">
          <article className="md:col-span-4 rounded-[28px] bg-wash/65 border border-[#2b9a0029] p-7 sm:p-9 grid sm:grid-cols-2 gap-8 items-center">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-[12px] bg-brand text-ink flex items-center justify-center font-display font-extrabold">
                ₹0
              </span>
              <h3 className="mp-display text-2xl sm:text-3xl">Zero per-message fee</h3>
              <p className="text-sm text-ink-soft leading-relaxed">
                Sending 10,000 WhatsApp marketing messages costs ₹7,500–₹9,000 every single broadcast. Unlimited Web Push broadcasts are included in your flat ₹499/month plan.
              </p>
              <Link
                href="/tools/whatsapp-vs-push-calculator"
                className="inline-flex items-center gap-1 text-sm font-bold text-brand-deep hover:underline"
              >
                Open full calculator <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <CostBars />
          </article>

          <article className="md:col-span-2 rounded-[28px] bg-white border border-rule p-7 space-y-4 flex flex-col justify-between shadow-[0_1px_2px_#0f1a0c0a,0_18px_40px_-30px_#0f1a0c47]">
            <BanVisual />
            <div className="space-y-2">
              <h3 className="mp-display text-xl sm:text-2xl">Immune to number bans</h3>
              <p className="text-sm text-ink-soft leading-relaxed">
                Web Push runs on open W3C browser standards—no Meta quality rating, no template gate, no surprise suspension.
              </p>
            </div>
          </article>
        </div>

        <div className="space-y-4">
          <div className="rounded-[24px] border border-rule bg-white overflow-hidden shadow-[0_1px_2px_#0f1a0c0a,0_18px_40px_-30px_#0f1a0c38]">
            <div
              className="overflow-x-auto lp-hide-scroll"
              tabIndex={0}
              role="region"
              aria-label="Messaging channel comparison table"
            >
              <table className="w-full min-w-[820px] text-left text-xs sm:text-[13px] border-separate border-spacing-0">
                <caption className="sr-only">
                  Cost, approval, ban risk, delivery, attribution and DPDP compliance comparison
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="sticky left-0 z-20 bg-white p-4 pl-6 font-extrabold text-ink border-b border-rule w-[210px]"
                    >
                      Dimension
                    </th>
                    <th
                      scope="col"
                      className="p-4 font-extrabold text-ink bg-brand border-b border-brand-text"
                    >
                      Cryemic Web Push
                    </th>
                    <th
                      scope="col"
                      className="p-4 font-extrabold text-ink border-b border-rule"
                    >
                      WhatsApp Business API
                    </th>
                    <th
                      scope="col"
                      className="p-4 font-extrabold text-ink border-b border-rule"
                    >
                      Promotional SMS
                    </th>
                    <th
                      scope="col"
                      className="p-4 font-extrabold text-ink border-b border-rule"
                    >
                      Email Newsletters
                    </th>
                  </tr>
                </thead>
                <tbody className="text-ink-soft">
                  {COMPARE_ROWS.map((r, i) => {
                    const last = i === COMPARE_ROWS.length - 1;
                    const b = last ? "" : "border-b border-rule";
                    return (
                      <tr key={r.dim} className="hover:bg-wash/35 transition-colors">
                        <th
                          scope="row"
                          className={`sticky left-0 z-10 bg-white p-4 pl-6 font-bold text-ink ${b}`}
                        >
                          {r.dim}
                        </th>
                        <td
                          className={`p-4 font-bold text-brand-deep bg-wash/80 ${b}`}
                        >
                          <span className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-brand-text" />
                            {r.cry}
                          </span>
                        </td>
                        <td className={`p-4 ${b} ${r.waBad ? "text-danger font-bold" : ""}`}>
                          {r.wa}
                        </td>
                        <td className={`p-4 ${b}`}>{r.sms}</td>
                        <td className={`p-4 ${b}`}>{r.email}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="sm:hidden text-center text-[11px] font-semibold text-ink-soft py-2 border-t border-rule">
              ← Swipe sideways to compare channels →
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-soft">
            <p>
              Sources: Meta Business Help Center (WhatsApp Business Pricing India), Apple Developer W3C Web Push, TRAI TCCCPR regulations.
            </p>
            <Link
              href="/compare/web-push-vs-whatsapp-marketing"
              className="font-bold text-brand-deep inline-flex items-center gap-1 shrink-0 hover:underline"
            >
              Read in-depth matrix <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 3 Illustrative Scenarios */}
        <div className="pt-4 space-y-6">
          <div className="text-center space-y-1.5">
            <p className="mp-eyebrow">Illustrative scenarios</p>
            <h3 className="mp-display text-2xl sm:text-3xl">
              How cafés use ₹0 push campaigns
            </h3>
            <p className="text-xs text-ink-soft">
              *Operational examples only—not fabricated customer metrics.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {ILLUSTRATIVE_SCENARIOS.map((sc) => (
              <div
                key={sc.id}
                className="rounded-[24px] bg-wash/55 border border-[#2b9a0024] p-6 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-brand-deep bg-white border border-[#2b9a0029] px-2.5 py-0.5 rounded-full inline-block">
                    {sc.tag}
                  </span>
                  <h4 className="mp-display text-xl">{sc.title}</h4>
                  <p className="text-xs text-ink-soft leading-relaxed">
                    <strong className="text-ink">Situation:</strong> {sc.context}
                  </p>
                  <p className="text-xs text-ink font-medium leading-relaxed bg-white p-3 rounded-[14px] border border-rule">
                    <strong className="text-brand-deep">Action:</strong> {sc.action}
                  </p>
                </div>

                <div className="pt-3 border-t border-rule space-y-1 text-xs">
                  <div className="flex justify-between text-ink-soft">
                    <span>Broadcast cost:</span>
                    <strong className="text-brand-deep">{sc.result.broadcastCost}</strong>
                  </div>
                  <div className="flex justify-between text-ink-soft">
                    <span>Attributed sales:</span>
                    <strong className="text-ink">{sc.result.revenue}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
