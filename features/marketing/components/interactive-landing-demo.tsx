"use client";

import { useEffect, useState } from "react";
import { Bell, Send, ArrowRight, RotateCcw, Wifi, BatteryFull, Signal } from "lucide-react";
import { cn } from "@/lib/utils";

const TEMPLATES = [
  {
    label: "☕ Rainy Day",
    title: "☕ Rainy Day Offer",
    message: "Pouring outside? Free warm Cinnamon Roll with any Cappuccino or Cold Brew today!",
  },
  {
    label: "🍕 Weekend",
    title: "🍕 Weekend Special",
    message: "Our sourdough wood-fired Margherita is back on tap. Show this alert for 15% off!",
  },
  {
    label: "⚡ Happy Hour",
    title: "⚡ Happy Hour (4-7 PM)",
    message: "Buy 1 Artisanal Iced Latte, Get 1 on the house. Drop in before 7 PM!",
  },
];

const inputCls =
  "w-full px-4 py-3 text-sm rounded-xl border border-line bg-bg text-ink placeholder:text-muted/70 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 transition";

export function InteractiveLandingDemo() {
  const [cafeName, setCafeName] = useState("Cafe Mocha");
  const [title, setTitle] = useState("🌧️ Rainy Afternoon Treat");
  const [message, setMessage] = useState(
    "Free handmade cookie with any pour-over order before 6 PM today! Tap to view menu."
  );
  const [sent, setSent] = useState(0);
  const [now, setNow] = useState<{ date: string; time: string } | null>(null);

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setNow({
        date: d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }),
        time: d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
      });
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
      {/* Controls */}
      <div className="lg:col-span-7 rounded-[28px] bg-white p-6 sm:p-8 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] space-y-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">1 · Pick a starter</span>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setTitle(tpl.title);
                  setMessage(tpl.message);
                  setSent((n) => n + 1);
                }}
                className={cn(
                  "px-4 py-2 rounded-full text-[13px] font-bold border transition-all cursor-pointer",
                  title === tpl.title
                    ? "bg-primary text-white border-primary shadow-[0_8px_20px_-8px_rgba(184,64,42,0.8)]"
                    : "bg-bg border-line text-ink hover:border-primary/60"
                )}
              >
                {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">2 · Write your own</span>
          <div>
            <label htmlFor="demo-cafe" className="block text-xs font-bold text-ink mb-1.5">Café name</label>
            <input id="demo-cafe" type="text" value={cafeName} onChange={(e) => setCafeName(e.target.value)} maxLength={30} className={inputCls} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5">
              <label htmlFor="demo-title" className="block text-xs font-bold text-ink">Headline</label>
              <span className="text-[11px] text-muted font-semibold tabular-nums">{title.length}/45</span>
            </div>
            <input id="demo-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={45} className={inputCls} />
          </div>
          <div>
            <div className="flex justify-between mb-1.5">
              <label htmlFor="demo-body" className="block text-xs font-bold text-ink">Message</label>
              <span className="text-[11px] text-muted font-semibold tabular-nums">{message.length}/120</span>
            </div>
            <textarea id="demo-body" value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={120} className={cn(inputCls, "resize-none")} />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setSent((n) => n + 1)}
            className="lp-shine inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full bg-primary hover:bg-primary-hover text-white text-sm font-bold shadow-[0_10px_26px_-10px_rgba(184,64,42,0.85)] transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send test broadcast
          </button>
          <p className="text-xs text-muted font-medium flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            Preview only — no template approval, ₹0 per message.
          </p>
        </div>
      </div>

      {/* Phone */}
      <div className="lg:col-span-5 flex justify-center">
        <div className="relative w-full max-w-[310px]" role="img" aria-label={`Lock-screen preview: ${cafeName || "Your Café"} — ${title}`}>
          <div className="absolute -inset-8 rounded-full bg-primary/40 blur-3xl" />
          <div className="relative rounded-[44px] bg-[#0d0c0b] p-[10px] shadow-[0_50px_90px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.1)_inset]">
            <div className="relative rounded-[36px] overflow-hidden bg-gradient-to-b from-[#3a2018] via-[#2a1712] to-[#120a08] min-h-[480px] px-4 pt-4 pb-6 text-white">
              <div className="absolute -top-14 -right-10 w-56 h-56 rounded-full bg-primary/50 blur-3xl" />
              <div className="relative flex items-center justify-between text-[11px] font-semibold text-white/80 px-2">
                <span className="tabular-nums">{now?.time ?? "--:--"}</span>
                <span className="absolute left-1/2 -translate-x-1/2 -top-0.5 w-24 h-6 rounded-full bg-black" />
                <span className="flex items-center gap-1"><Signal className="w-3 h-3" /><Wifi className="w-3 h-3" /><BatteryFull className="w-3.5 h-3.5" /></span>
              </div>
              <div className="relative text-center mt-8 mb-8">
                <p className="text-[12px] font-medium text-white/70 min-h-[18px]">{now?.date ?? " "}</p>
                <p className="font-display text-[68px] leading-none font-light tracking-tight tabular-nums">{now?.time ?? "--:--"}</p>
              </div>

              <div key={sent} className={cn("relative rounded-[22px] bg-white/92 backdrop-blur-xl p-3.5 text-ink shadow-xl border border-white/40", sent > 0 && "lp-notif-in")}>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-black/5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-[18px] h-[18px] rounded-[5px] bg-primary flex items-center justify-center text-white shrink-0"><Bell className="w-2.5 h-2.5" /></span>
                    <span className="text-[10px] font-bold uppercase tracking-wider truncate max-w-[150px]">{cafeName || "Your Café"}</span>
                  </div>
                  <span className="text-[10px] text-muted font-semibold">just now</span>
                </div>
                <p className="text-[13px] font-bold leading-snug break-words">{title || "Special Offer for You"}</p>
                <p className="text-[12px] text-[#3b4836] leading-snug mt-1 break-words">{message || "Tap to view today's special offer and order from your table."}</p>
                <div className="mt-3 pt-2 border-t border-black/5 flex items-center justify-between text-[11px] text-primary font-bold">
                  <span>Tap to view offer</span><ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="absolute bottom-3 inset-x-0 flex justify-center"><span className="w-28 h-1.5 rounded-full bg-white/50" /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
