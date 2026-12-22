"use client";

import { useState } from "react";
import { ArrowRight, Loader2, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signupAction } from "@/features/auth/actions";
import { slugify } from "@/lib/slug";
import { APP_CONFIG } from "@/lib/config";
import { trackEvent } from "@/lib/analytics";

export function SignupForm() {
  const [restaurantName, setRestaurantName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const previewSlug = customSlug ? slugify(customSlug) : slugify(restaurantName) || "your-cafe";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!restaurantName || !email || !password) {
      setError("Please complete all required fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setIsLoading(true);
    trackEvent("signup_form_submitted", { slug: previewSlug });
    const result = await signupAction({
      restaurantName,
      email,
      password,
      slug: customSlug || undefined,
    });

    if (!result.success) {
      setIsLoading(false);
      setError(result.error || "Failed to register restaurant.");
      trackEvent("signup_form_failed", { error: result.error });
      return;
    }

    trackEvent("signup_form_success", { slug: previewSlug });

    // Redirect to newly provisioned dashboard
    if (result.data?.returnUrl) {
      window.location.href = result.data.returnUrl;
    } else {
      window.location.href = "/login";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium text-center">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium text-ink mb-1">
          Restaurant or Café Name *
        </label>
        <Input
          type="text"
          value={restaurantName}
          onChange={(e) => setRestaurantName(e.target.value)}
          placeholder="e.g. Brew & Bean Roasters"
          required
          disabled={isLoading}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-ink mb-1">
          Menu URL Path
        </label>
        <div className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-line bg-surface text-xs text-muted">
          <span>{APP_CONFIG.domain}/</span>
          <input
            type="text"
            value={customSlug}
            onChange={(e) => setCustomSlug(slugify(e.target.value))}
            placeholder={previewSlug}
            className="flex-1 bg-transparent text-ink font-semibold focus:outline-none"
            disabled={isLoading}
          />
        </div>
        <p className="text-[10px] text-muted mt-1">
          Your customer QR menu will be live at: <span className="font-mono text-ink">https://{APP_CONFIG.domain}/{previewSlug}</span>
        </p>
      </div>

      <div>
        <label className="block text-xs font-medium text-ink mb-1">
          Owner Email Address *
        </label>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="owner@yourcafe.in"
          required
          disabled={isLoading}
          autoComplete="email"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-ink mb-1">
          Master Password *
        </label>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Min. 8 characters"
          required
          disabled={isLoading}
          autoComplete="new-password"
        />
      </div>

      <div className="p-3 rounded-[8px] bg-[#eef7e7] border border-line text-[11px] text-muted space-y-1">
        <p className="font-semibold text-ink flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 text-primary" />
          Starter Plan Activation
        </p>
        <p>
          New restaurants start in <span className="font-semibold text-ink">pending</span> status. Complete your menu and table setup, then activate your monthly subscription via Razorpay to go live.
        </p>
      </div>

      <Button type="submit" disabled={isLoading} className="w-full">
        {isLoading ? (
          <>
            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            <span>Provisioning Station...</span>
          </>
        ) : (
          <>
            <span>Create Restaurant Account</span>
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </>
        )}
      </Button>
    </form>
  );
}
