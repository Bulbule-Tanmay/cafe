"use client";

import Link from "next/link";
import {
  Bell,
  QrCode,
  ChefHat,
  Receipt,
  Smartphone,
  Boxes,
  Users,
  Wand2,
  ArrowUpRight,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { FauxQr } from "./visuals";
import { cn } from "@/lib/utils";

export function BentoGrid() {
  return (
    <section id="features" aria-labelledby="bento-heading" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2
            id="bento-heading"
            className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#1F1A17] text-balance"
          >
            Push is how you grow. The rest is how you run.
          </h2>
          <p className="text-base sm:text-lg text-[#554D47] leading-relaxed">
            One flat ₹499/month system running table ordering, kitchen flow, GST invoices, and inventory — while bringing your guests back for ₹0.
          </p>
        </div>

        {/* 8-Tile Responsive Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Tile 1: Web Push Marketing (Large 8-col on desktop) */}
          <article data-spotlight className="md:col-span-8 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-8 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Bell className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-primary/10 text-primary">
                  ₹0 per message
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1F1A17]">
                Lock-Screen Web Push Marketing
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed max-w-xl">
                Broadcast seasonal drinks, quiet Tuesday offers, and event invites straight to your customers&apos; phone lock-screens. No Meta 48-hour approvals, zero per-message charges, and 100% immune to WhatsApp number bans.
              </p>
            </div>

            {/* Live Visual inside Tile 1 */}
            <div className="mt-6 pt-6 border-t border-[#E7DFD3]/80 grid sm:grid-cols-2 gap-4 items-center">
              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6F655C]">24h Order Attribution</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-success">
                    <TrendingUp className="w-3.5 h-3.5" /> +₹6,320
                  </span>
                </div>
                <div className="h-3 rounded-full bg-[#E7DFD3] overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-primary to-accent" />
                </div>
                <p className="text-[11px] text-[#6F655C]">14 diner orders traced to &apos;Rainy Treat&apos; campaign</p>
              </div>

              <div className="rounded-2xl bg-[#181210] text-white p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                  <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Instant Broadcast</span>
                </div>
                <p className="text-xs font-bold leading-tight">Rain pouring outside? 20% off Belgian cocoa!</p>
                <p className="text-[10px] text-white/70">Lands in 2 seconds · Delivered via W3C Push Protocol</p>
              </div>
            </div>

            <div className="mt-5">
              <Link href="/features/web-push" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                Explore Web Push engine <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </article>

          {/* Tile 2: Table QR Ordering (4-col on desktop) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-accent/20 text-[#9E6E00] flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                Tabletop QR Ordering
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Fast on 4G networks. Diners pick oat milk, choose sweetness, and add toppings with zero app downloads.
              </p>
            </div>

            {/* Mini Visual: Table Card */}
            <div className="my-5 p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center gap-3">
              <FauxQr className="w-14 h-14 rounded-lg bg-white p-1 border border-[#E7DFD3] shrink-0" />
              <div className="space-y-0.5 min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-primary">Table 4 Tent Card</p>
                <p className="text-xs font-bold text-[#1F1A17] truncate">Scan to browse & order</p>
                <span className="inline-block text-[10px] font-semibold text-success bg-success/10 px-2 py-0.5 rounded-full">
                  Veg / Non-veg marks
                </span>
              </div>
            </div>

            <Link href="/features/qr-ordering" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              View diner ordering <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Tile 3: Realtime KDS Board (4-col on desktop) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <ChefHat className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                Kitchen Display (KDS)
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                4-column ticket flow (Pending, Preparing, Ready, Paid) with web audio chimes so baristas never miss an order.
              </p>
            </div>

            {/* Mini Visual: 3-column ticket cards */}
            <div className="my-5 grid grid-cols-2 gap-2 text-[10px]">
              <div className="p-2 rounded-xl bg-warning/10 border border-warning/20">
                <p className="font-extrabold text-warning uppercase text-[9px]">Preparing</p>
                <p className="font-bold text-[#1F1A17] mt-0.5">T4 · 2× Mocha</p>
                <span className="text-[#6F655C] text-[9px]">3m elapsed</span>
              </div>
              <div className="p-2 rounded-xl bg-success/10 border border-success/20">
                <p className="font-extrabold text-success uppercase text-[9px]">Ready</p>
                <p className="font-bold text-[#1F1A17] mt-0.5">T2 · Croissant</p>
                <span className="text-success text-[9px]">Chimed</span>
              </div>
            </div>

            <Link href="/features/kds" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              See live KDS <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Tile 4: Statutory GST Billing (4-col on desktop) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                50/50 Statutory GST
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Automatic 2.5% CGST + 2.5% SGST calculation, rupee rounding, fiscal sequence numbering, and 80mm thermal receipts.
              </p>
            </div>

            {/* Mini Visual: Tax breakdown */}
            <div className="my-5 p-3 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] font-mono text-[11px] space-y-1">
              <div className="flex justify-between text-[#6F655C]">
                <span>CGST (2.5%)</span>
                <span className="tabular-nums">₹10.50</span>
              </div>
              <div className="flex justify-between text-[#6F655C]">
                <span>SGST (2.5%)</span>
                <span className="tabular-nums">₹10.50</span>
              </div>
              <div className="flex justify-between font-sans font-bold text-[#1F1A17] pt-1 border-t border-[#E7DFD3]">
                <span>Total Tax</span>
                <span className="tabular-nums text-primary font-black">₹21.00</span>
              </div>
            </div>

            <Link href="/features/gst-billing" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              GST compliance details <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Tile 5: Dynamic Bharat UPI QR (4-col on desktop) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-success/15 text-success flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                Dynamic UPI QR (0% Fee)
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Bill-specific dynamic NPCI Bharat UPI QR codes. Diners scan via GPay, PhonePe, or Paytm; funds settle straight into your bank.
              </p>
            </div>

            {/* Mini Visual: UPI settlement badge */}
            <div className="my-5 p-3 rounded-2xl bg-success/5 border border-success/20 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-success">Direct to Bank</p>
                <p className="font-display text-lg font-black text-[#1F1A17] tabular-nums mt-0.5">₹441.00</p>
              </div>
              <span className="text-[11px] font-bold text-success bg-white px-2.5 py-1 rounded-full border border-success/30 shadow-sm">
                0% Gateway Cut
              </span>
            </div>

            <Link href="/features/upi-qr" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              UPI payment setup <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Tile 6: Recipe Inventory & Low-Stock Alerts (4-col) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Boxes className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                Inventory &amp; Wastage
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Link menu items to raw ingredients with automated depletion upon order settlement and instant low-stock warning banners.
              </p>
            </div>

            {/* Mini Visual: Low stock alert */}
            <div className="my-5 p-2.5 rounded-2xl bg-[#FFF6EE] border border-warning/30 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
              <div className="text-[10px] min-w-0">
                <p className="font-bold text-[#1F1A17]">Oat Milk (Barista Blend)</p>
                <p className="text-warning font-semibold">Stock: 2.1 L (Re-order threshold: 3 L)</p>
              </div>
            </div>

            <Link href="/features/inventory" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              Inventory tools <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Tile 7: 5 Staff Roles & Granular Permissions (4-col) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Users className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                5 Staff Roles
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Keep counter cashiers focused on settlement, kitchen staff on tickets, and managers on inventory — with strict RLS isolation.
              </p>
            </div>

            {/* Mini Visual: Staff pills */}
            <div className="my-5 flex flex-wrap gap-1.5 text-[10px] font-bold">
              {["Owner", "Manager", "Cashier", "Waiter", "Admin"].map((role, i) => (
                <span
                  key={role}
                  className={cn(
                    "px-2.5 py-1 rounded-full border",
                    i === 0
                      ? "bg-primary text-white border-primary"
                      : "bg-[#FAF7F2] text-[#1F1A17] border-[#E7DFD3]"
                  )}
                >
                  {role}
                </span>
              ))}
            </div>

            <Link href="/features" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              Staff permissions <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>

          {/* Tile 8: AI Bulk Menu Import (4-col) */}
          <article data-spotlight className="md:col-span-4 rounded-[28px] bg-white border border-[#E7DFD3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_-20px_rgba(31,26,23,0.06)] hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_30px_60px_-25px_rgba(184,64,42,0.18)] transition-all duration-300">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-xl bg-accent/20 text-[#9E6E00] flex items-center justify-center">
                <Wand2 className="w-5 h-5" />
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#1F1A17]">
                AI Menu Digitization
              </h3>
              <p className="text-sm text-[#554D47] leading-relaxed">
                Paste your raw physical menu text or let ChatGPT/Claude extract dishes, modifier groups, and prices in one atomic commit.
              </p>
            </div>

            {/* Mini Visual: AI parser */}
            <div className="my-5 p-2.5 rounded-2xl bg-[#FAF7F2] border border-[#E7DFD3] text-[10px] space-y-1">
              <div className="flex items-center gap-1.5 text-primary font-bold">
                <Sparkles className="w-3.5 h-3.5" /> Parsed 32 items in 4 seconds
              </div>
              <p className="text-[#6F655C]">Auto-categorized: Hot Brews, Bakery, Toasties</p>
            </div>

            <Link href="/features" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">
              Bulk menu wizard <ArrowUpRight className="w-4 h-4" />
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}
