"use client";

import { useEffect, useState } from "react";
import { Sparkles, Bell, Send, ArrowRight } from "lucide-react";

const TEMPLATES = [
  {
    title: "☕ Rainy Day Offer",
    message: "Pouring outside? Free warm Cinnamon Roll with any Cappuccino or Cold Brew today!",
  },
  {
    title: "🍕 Weekend Special",
    message: "Our sourdough wood-fired Margherita is back on tap. Show this alert for 15% off!",
  },
  {
    title: "⚡ Happy Hour (4-7 PM)",
    message: "Buy 1 Artisanal Iced Latte, Get 1 on the house. Drop in before 7 PM!",
  },
];

export function InteractiveLandingDemo() {
  const [cafeName, setCafeName] = useState("Cafe Mocha");
  const [title, setTitle] = useState("🌧️ Rainy Afternoon Treat");
  const [message, setMessage] = useState("Free handmade cookie with any pour-over order before 6 PM today! Tap to view menu.");
  // Real local date/time, set after mount so server and client markup match.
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
    <div className="w-full bg-surface border border-line rounded-[20px] p-6 sm:p-8 shadow-sm">
      <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
        {/* Left: Interactive Controls */}
        <div className="w-full lg:w-1/2 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Live Preview
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-black text-ink tracking-tight">
              Type an offer. See how your regulars receive it.
            </h3>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              No WhatsApp template approvals. No per-message fees. Your alert appears instantly on their phone lock-screen like a native app.
            </p>
          </div>

          {/* Quick Preset Buttons */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-muted block">Or click a sample prompt:</span>
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATES.map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setTitle(tpl.title);
                    setMessage(tpl.message);
                  }}
                  className="px-2.5 py-1 rounded-[6px] text-xs bg-bg border border-line hover:border-primary/50 text-ink font-medium transition-colors"
                >
                  {tpl.title}
                </button>
              ))}
            </div>
          </div>

          {/* Input Fields */}
          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Café Name</label>
              <input
                type="text"
                value={cafeName}
                onChange={(e) => setCafeName(e.target.value)}
                maxLength={30}
                className="w-full px-3 py-2 text-xs rounded-[8px] border border-line bg-surface text-ink focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Notification Headline</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={45}
                className="w-full px-3 py-2 text-xs rounded-[8px] border border-line bg-surface text-ink focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Message Body</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                maxLength={120}
                className="w-full px-3 py-2 text-xs rounded-[8px] border border-line bg-surface text-ink focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
          </div>
        </div>

        {/* Right: Realistic Phone Lock Screen Mock */}
        <div className="w-full lg:w-1/2 flex justify-center">
          <div className="w-full max-w-[320px] bg-[#0E0F12] p-4 pt-6 pb-8 rounded-[36px] shadow-2xl border-4 border-[#282A30] relative text-white select-none">
            {/* Phone Speaker & Camera Pill */}
            <div className="w-24 h-4 bg-black rounded-full mx-auto mb-4 flex items-center justify-center">
              <div className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A] ml-8" />
            </div>

            {/* Lock Screen Clock */}
            <div className="text-center space-y-1 mb-8">
              <p className="text-[10px] text-white/60 font-medium tracking-wide">{now?.date ?? "\u00a0"}</p>
              <p className="font-display text-4xl font-light tracking-tight text-white/95">{now?.time ?? "--:--"}</p>
            </div>

            {/* Lock Screen Notification Card */}
            <div className="bg-white/95 backdrop-blur-md rounded-[16px] p-3 text-ink shadow-lg border border-white/20 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between pb-1.5 border-b border-black/5">
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded-[4px] bg-primary flex items-center justify-center text-white">
                    <Bell className="w-2.5 h-2.5" />
                  </div>
                  <span className="text-[11px] font-bold text-ink uppercase tracking-wider truncate max-w-[140px]">
                    {cafeName || "Your Café"}
                  </span>
                </div>
                <span className="text-[9px] text-muted font-medium">just now</span>
              </div>

              <div className="pt-2 space-y-1">
                <p className="text-xs font-bold text-ink leading-snug">
                  {title || "Special Offer for You"}
                </p>
                <p className="text-[11px] text-[#554D47] leading-relaxed">
                  {message || "Tap to view today's special offer and order from your table."}
                </p>
              </div>

              <div className="mt-2.5 pt-1.5 border-t border-black/5 flex items-center justify-between text-[10px] text-primary font-bold">
                <span>Tap to view offer</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </div>

            {/* Bottom Swipe Indicator */}
            <div className="mt-12 text-center">
              <div className="w-28 h-1 bg-white/40 rounded-full mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
