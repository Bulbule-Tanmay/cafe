"use client";

import React, { useState } from "react";
import { joinCityWaitlistAction } from "../actions";
import { Mail, Bell, CheckCircle2, Loader2, Sparkles } from "lucide-react";

interface WaitlistCardProps {
  city: string;
  onCityPickerOpen?: () => void;
}

export function WaitlistCard({ city, onCityPickerOpen }: WaitlistCardProps) {
  const [email, setEmail] = useState("");
  const [area, setArea] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setErrorMsg(null);
    const res = await joinCityWaitlistAction({
      email: email.trim(),
      city: city || "Unknown",
      area: area.trim() || undefined,
    });
    setSubmitting(false);

    if (res.success) {
      setSubmitted(true);
    } else {
      setErrorMsg(res.error || "Failed to submit. Please try again.");
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-[16px] bg-surface border border-line text-center max-w-lg mx-auto space-y-4 shadow-xs">
      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary mx-auto flex items-center justify-center">
        <Sparkles className="w-6 h-6" />
      </div>

      <div className="space-y-1.5">
        <h3 className="text-base sm:text-lg font-bold text-ink">
          No Cafes Found in {city || "Your Area"} Yet
        </h3>
        <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
          We&apos;re onboarding independent cafes across India daily! Enter your email to get notified the minute takeaway ordering goes live in your neighborhood.
        </p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-[12px] bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>You&apos;re on the list! We&apos;ll notify you when cafes launch here.</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 pt-2 text-left">
          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Your Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2 rounded-[8px] bg-bg border border-line text-xs sm:text-sm text-ink focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink mb-1">
              Neighborhood / Area (Optional)
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Koregaon Park, Indiranagar, Bandra"
              className="w-full px-3 py-2 rounded-[8px] bg-bg border border-line text-xs sm:text-sm text-ink focus:outline-none focus:border-primary"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-danger font-medium">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[8px] bg-primary text-white font-semibold text-xs sm:text-sm hover:bg-primary-hover active:scale-[0.99] transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving your spot...</span>
              </>
            ) : (
              <>
                <Bell className="w-4 h-4" />
                <span>Notify Me When Cafes Open</span>
              </>
            )}
          </button>
        </form>
      )}

      {onCityPickerOpen && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onCityPickerOpen}
            className="text-xs text-primary font-semibold hover:underline cursor-pointer"
          >
            Explore cafes in another city (e.g. Pune, Mumbai, Bengaluru) →
          </button>
        </div>
      )}
    </div>
  );
}
