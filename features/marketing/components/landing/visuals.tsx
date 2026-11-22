import { Check, X, ShieldCheck, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

/** Decorative, deterministic QR-style pattern (not scannable). */
export function FauxQr({ className }: { className?: string }) {
  const size = 21;
  const cells: boolean[] = [];
  let seed = 7;
  for (let i = 0; i < size * size; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    cells.push(seed / 233280 > 0.52);
  }
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  const finder = (ox: number, oy: number) => (
    <g key={`${ox}${oy}`}>
      <rect x={ox} y={oy} width="7" height="7" fill="#1F1A17" />
      <rect x={ox + 1} y={oy + 1} width="5" height="5" fill="#fff" />
      <rect x={ox + 2} y={oy + 2} width="3" height="3" fill="#1F1A17" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} aria-hidden="true" shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      {cells.map((on, i) => {
        const x = i % size;
        const y = Math.floor(i / size);
        return on && !inFinder(x, y) ? <rect key={i} x={x} y={y} width="1" height="1" fill="#1F1A17" /> : null;
      })}
      {finder(0, 0)}
      {finder(size - 7, 0)}
      {finder(0, size - 7)}
    </svg>
  );
}

/** ₹ cost bars: WhatsApp API vs Cryemic (figures from the page's sourced comparison). */
export function CostBars() {
  return (
    <div className="space-y-5" role="img" aria-label="Cost to send 10,000 marketing messages: WhatsApp Business API ₹7,500 to ₹9,000; Cryemic Web Push ₹0 within the flat ₹499 per month plan">
      <div>
        <div className="flex items-baseline justify-between text-xs font-bold mb-2">
          <span className="text-muted uppercase tracking-wider">WhatsApp Business API</span>
          <span className="font-display text-lg text-ink tabular-nums">₹7,500 – ₹9,000</span>
        </div>
        <div className="h-4 rounded-full bg-cream-2 overflow-hidden">
          <div className="lp-bar h-full w-full rounded-full bg-gradient-to-r from-[#3a2f29] to-[#6b5a4f]" />
        </div>
      </div>
      <div>
        <div className="flex items-baseline justify-between text-xs font-bold mb-2">
          <span className="text-primary uppercase tracking-wider">Cryemic Web Push</span>
          <span className="font-display text-lg text-primary tabular-nums">₹0 / message</span>
        </div>
        <div className="h-4 rounded-full bg-cream-2 overflow-hidden">
          <div className="lp-bar h-full w-[3%] min-w-3 rounded-full bg-gradient-to-r from-primary to-accent" />
        </div>
      </div>
      <p className="text-[11px] text-muted font-medium">Per 10,000 marketing messages · Cryemic is included in ₹499/month</p>
    </div>
  );
}

export function BanVisual() {
  return (
    <div className="grid grid-cols-2 gap-3 text-center" aria-hidden="true">
      <div className="rounded-2xl bg-white/80 border border-line p-4">
        <ShieldAlert className="w-7 h-7 mx-auto text-danger" />
        <p className="text-[11px] font-bold text-muted mt-2 uppercase tracking-wider">WhatsApp</p>
        <p className="text-sm font-extrabold text-danger mt-0.5">Number suspended</p>
      </div>
      <div className="rounded-2xl bg-primary text-white p-4 shadow-[0_14px_30px_-14px_rgba(184,64,42,0.9)]">
        <ShieldCheck className="w-7 h-7 mx-auto text-accent" />
        <p className="text-[11px] font-bold text-white/70 mt-2 uppercase tracking-wider">Web Push</p>
        <p className="text-sm font-extrabold mt-0.5">Always reachable</p>
      </div>
    </div>
  );
}

export function AttributionVisual() {
  return (
    <div className="rounded-2xl bg-white border border-line p-4 space-y-3" aria-hidden="true">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted">Campaign · Rainy Afternoon</span>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-success/10 text-success">24h window</span>
      </div>
      <div className="flex items-end gap-1.5 h-16">
        {[28, 42, 36, 58, 72, 64, 88].map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-t-md bg-gradient-to-t from-primary to-accent/80"
            style={{ height: `${h}%`, opacity: 0.5 + i * 0.08 }}
          />
        ))}
      </div>
      <p className="text-[11px] text-muted font-medium">Sample view · every tap and order tracked in ₹</p>
    </div>
  );
}

/* ---- Feature mini UIs ---------------------------------------------------- */

export function QrMenuMock() {
  return (
    <div className="rounded-3xl bg-white border border-line shadow-lg p-4 w-full max-w-[260px] mx-auto" aria-hidden="true">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-primary">Table 4</span>
        <span className="text-[10px] font-semibold text-muted">Café Mocha</span>
      </div>
      <p className="font-display font-extrabold text-base leading-tight">Flat White</p>
      <p className="text-[11px] text-muted mb-3">Double ristretto, silky milk</p>
      <div className="space-y-2.5">
        <div>
          <p className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1.5">Milk</p>
          <div className="flex gap-1.5 flex-wrap">
            {["Whole", "Oat", "Almond"].map((m, i) => (
              <span key={m} className={cn("text-[11px] font-bold px-2.5 py-1 rounded-full border", i === 1 ? "bg-primary text-white border-primary" : "bg-bg border-line text-ink")}>{m}</span>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1.5">Sweetness</p>
          <div className="flex gap-1.5 flex-wrap">
            {["None", "Less", "Regular"].map((m, i) => (
              <span key={m} className={cn("text-[11px] font-bold px-2.5 py-1 rounded-full border", i === 1 ? "bg-primary text-white border-primary" : "bg-bg border-line text-ink")}>{m}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 h-10 rounded-full bg-ink text-white text-[12px] font-bold flex items-center justify-center">
        Add to order
      </div>
    </div>
  );
}

export function KdsMock() {
  const cols = [
    { name: "Pending", tone: "bg-warning/15 text-warning", tickets: ["T4 · 2× Flat White", "T7 · Cold Brew"] },
    { name: "Preparing", tone: "bg-primary/15 text-primary", tickets: ["T2 · Cappuccino"] },
    { name: "Ready", tone: "bg-success/15 text-success", tickets: ["T9 · Brownie"] },
    { name: "Paid", tone: "bg-ink/10 text-ink", tickets: ["T1 · Latte"] },
  ];
  return (
    <div className="grid grid-cols-4 gap-2 text-[10px]" aria-hidden="true">
      {cols.map((c) => (
        <div key={c.name} className="rounded-xl bg-white/70 border border-line p-2 space-y-1.5 min-w-0">
          <span className={cn("inline-block font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md", c.tone)}>{c.name}</span>
          {c.tickets.map((t) => (
            <div key={t} className="rounded-lg bg-white border border-line px-1.5 py-1.5 font-bold leading-tight text-ink shadow-[0_1px_0_rgba(31,26,23,0.05)]">
              {t}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function GstBill() {
  const rows = [
    ["Subtotal", "₹420.00"],
    ["CGST 2.5%", "₹10.50"],
    ["SGST 2.5%", "₹10.50"],
    ["Round-off", "₹0.00"],
  ];
  return (
    <div className="rounded-2xl bg-white border border-line shadow-lg p-4 font-mono text-[12px] w-full max-w-[280px] mx-auto relative" aria-hidden="true">
      <p className="text-center font-sans font-extrabold text-[11px] uppercase tracking-[0.2em] text-muted">Tax Invoice</p>
      <p className="text-center text-[10px] text-muted mb-3">INV/2026-27/0042 · Sample</p>
      <div className="border-t border-dashed border-line pt-3 space-y-1.5">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between text-ink/80">
            <span>{k}</span>
            <span className="tabular-nums">{v}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-dashed border-line mt-3 pt-3 flex justify-between font-sans font-black text-base">
        <span>Total</span>
        <span className="tabular-nums text-primary">₹441</span>
      </div>
      <span className="absolute -right-3 -top-3 rotate-12 rounded-full bg-success text-white text-[10px] font-extrabold px-2.5 py-1 shadow-md">
        50/50 split
      </span>
    </div>
  );
}

export function UpiMock() {
  return (
    <div className="rounded-3xl bg-white border border-line shadow-lg p-4 w-full max-w-[220px] mx-auto text-center" aria-hidden="true">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">Scan to pay</p>
      <FauxQr className="w-36 h-36 mx-auto my-2 rounded-lg" />
      <p className="font-display font-black text-xl text-ink tabular-nums">₹441.00</p>
      <p className="text-[10px] font-semibold text-muted mt-0.5">GPay · PhonePe · Paytm · BHIM</p>
    </div>
  );
}

export function Tick({ on = true }: { on?: boolean }) {
  return on ? <Check className="w-4 h-4 text-success" /> : <X className="w-4 h-4 text-danger" />;
}
