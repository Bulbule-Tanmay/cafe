"use client";

import Link from "next/link";
import { CheckCircle2, ArrowUpRight, ShieldAlert, ShieldCheck, Zap } from "lucide-react";
import { CostBars, BanVisual, AttributionVisual } from "./visuals";
import { ILLUSTRATIVE_SCENARIOS } from "./data";
import { Reveal } from "./reveal";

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
    <section id="comparison" aria-labelledby="compare-heading" className="py-20 sm:py-28 bg-white border-y border-[#E7DFD3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="compare-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            Why Indian cafés choose Web Push over WhatsApp marketing
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            WhatsApp charges per conversation and suspends numbers when diners flag promotions. Cryemic gives you an owned lock-screen channel for ₹0 per message.
          </p>
        </div>

        {/* Feature Cards Grid (Cost, Ban visual, Attribution visual) */}
        <div className="grid md:grid-cols-6 gap-5">
          <article className="md:col-span-4 rounded-[28px] bg-[#FAF7F2] border border-[#E7DFD3] p-7 sm:p-9 grid sm:grid-cols-2 gap-8 items-center shadow-sm">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                ₹0
              </span>
              <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                Zero per-message fee
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Sending 10,000 WhatsApp marketing messages costs between ₹7,500 and ₹9,000 every single broadcast. With Cryemic, unlimited Web Push broadcasts are included in your flat ₹499/month fee.
              </p>
              <Link href="/tools/whatsapp-vs-push-calculator" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                Open full calculator <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <CostBars />
          </article>

          <article className="md:col-span-2 rounded-[28px] bg-gradient-to-br from-[#FFF1E3] to-[#FBE3D6] border border-primary/20 p-7 space-y-4 shadow-sm flex flex-col justify-between">
            <BanVisual />
            <div className="space-y-2">
              <h3 className="font-display text-xl font-extrabold tracking-tight text-[#1F1A17]">
                Immune to WhatsApp bans
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Meta enforces strict spam scoring. If a few customers flag broadcasts, your official business number is frozen. Web Push runs on open W3C browser standards with zero ban risk.
              </p>
            </div>
          </article>
        </div>

        {/* Full Comparison Matrix */}
        <div className="space-y-4">
          <div className="rounded-[28px] border border-[#E7DFD3] bg-[#FAF7F2] shadow-sm overflow-hidden">
            <div className="overflow-x-auto lp-hide-scroll" tabIndex={0} role="region" aria-label="Messaging channel comparison table">
              <table className="w-full min-w-[820px] text-left text-xs sm:text-[13px] border-separate border-spacing-0">
                <caption className="sr-only">
                  Cost, approval, ban risk, delivery, attribution and DPDP compliance comparison
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-20 bg-[#FAF7F2] p-4 pl-6 font-extrabold text-[#1F1A17] border-b border-[#E7DFD3] w-[200px]">
                      Dimension
                    </th>
                    <th scope="col" className="p-4 font-extrabold text-white bg-primary border-b border-primary rounded-t-2xl">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-accent" /> Cryemic Web Push
                      </span>
                    </th>
                    <th scope="col" className="p-4 font-extrabold text-[#1F1A17] border-b border-[#E7DFD3]">
                      WhatsApp Business API
                    </th>
                    <th scope="col" className="p-4 font-extrabold text-[#1F1A17] border-b border-[#E7DFD3]">
                      Promotional SMS
                    </th>
                    <th scope="col" className="p-4 font-extrabold text-[#1F1A17] border-b border-[#E7DFD3]">
                      Email Newsletters
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[#554D47]">
                  {COMPARE_ROWS.map((r, i) => {
                    const last = i === COMPARE_ROWS.length - 1;
                    const b = last ? "" : "border-b border-[#E7DFD3]";
                    return (
                      <tr key={r.dim} className="hover:bg-white/80 transition-colors">
                        <th scope="row" className={`sticky left-0 z-10 bg-[#FAF7F2] p-4 pl-6 font-bold text-[#1F1A17] ${b}`}>
                          {r.dim}
                        </th>
                        <td className={`p-4 font-bold text-primary bg-primary/[0.08] ${b} ${last ? "rounded-b-2xl" : ""}`}>
                          <span className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-success" />
                            {r.cry}
                          </span>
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
            <p className="sm:hidden text-center text-[11px] font-semibold text-[#6F655C] py-2 border-t border-[#E7DFD3]">
              ← Swipe sideways to compare channels →
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6F655C]">
            <p>
              Sources: Meta Business Help Center (WhatsApp Business Pricing India), Apple Developer W3C Web Push, TRAI TCCCPR regulations.
            </p>
            <Link href="/compare/web-push-vs-whatsapp-marketing" className="font-bold text-primary inline-flex items-center gap-1 shrink-0">
              Read in-depth matrix <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* 3 Illustrative Scenarios (Clearly labeled as illustrative examples) */}
        <div className="pt-6 space-y-6">
          <div className="text-center space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full inline-block">
              Illustrative Scenarios
            </span>
            <h3 className="font-display text-2xl font-extrabold text-[#1F1A17]">
              Real-world scenarios: how cafés use ₹0 push campaigns
            </h3>
            <p className="text-xs text-[#6F655C]">
              *Note: These are illustrative operational workflows, not fabricated customer performance metrics.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {ILLUSTRATIVE_SCENARIOS.map((sc) => (
              <div
                key={sc.id}
                className="rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-accent bg-accent/15 px-2 py-0.5 rounded">
                      {sc.tag}
                    </span>
                  </div>
                  <h4 className="font-display font-extrabold text-lg text-[#1F1A17]">{sc.title}</h4>
                  <p className="text-xs text-[#554D47] leading-relaxed">
                    <strong>Situation:</strong> {sc.context}
                  </p>
                  <p className="text-xs text-primary font-medium leading-relaxed bg-white/70 p-2.5 rounded-xl border border-[#E7DFD3]">
                    <strong>Action:</strong> {sc.action}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E7DFD3] space-y-1 text-xs">
                  <div className="flex justify-between text-[#6F655C]">
                    <span>Broadcast Cost:</span>
                    <strong className="text-success">{sc.result.broadcastCost}</strong>
                  </div>
                  <div className="flex justify-between text-[#6F655C]">
                    <span>Attributed Sales:</span>
                    <strong className="text-[#1F1A17]">{sc.result.revenue}</strong>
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
