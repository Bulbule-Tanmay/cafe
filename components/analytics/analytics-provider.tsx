"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";
import { captureUtmParams } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

const CONSENT_STORAGE_KEY = "cryemic_analytics_consent";

export function AnalyticsProvider() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

  const [hasConsent, setHasConsent] = useState<boolean | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // 1. Capture and persist UTM parameters
    captureUtmParams();

    // 2. Check user consent status asynchronously to avoid cascading render lint flags
    try {
      const stored = localStorage.getItem(CONSENT_STORAGE_KEY);
      const isDnt = typeof navigator !== "undefined" && navigator.doNotTrack === "1";

      queueMicrotask(() => {
        if (stored === "granted") {
          setHasConsent(true);
        } else if (stored === "denied" || isDnt) {
          setHasConsent(false);
        } else if (gaId || plausibleDomain) {
          setShowBanner(true);
        }
      });
    } catch {
      // Graceful fallback
    }
  }, [gaId, plausibleDomain]);

  const handleConsent = (granted: boolean) => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, granted ? "granted" : "denied");
      setHasConsent(granted);
      setShowBanner(false);
    } catch {
      setShowBanner(false);
    }
  };

  return (
    <>
      {/* Google Analytics 4 (Loaded non-blocking after interactive only if consent granted or Plausible) */}
      {hasConsent && gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${gaId}', {
                page_path: window.location.pathname,
                anonymize_ip: true
              });
            `}
          </Script>
        </>
      )}

      {/* Plausible Analytics (Privacy-first, cookieless) */}
      {(hasConsent || plausibleDomain) && plausibleDomain && (
        <Script
          defer
          data-domain={plausibleDomain}
          src="https://plausible.io/js/script.tagged-events.js"
          strategy="afterInteractive"
        />
      )}

      {/* Lightweight non-blocking consent bar */}
      {showBanner && (
        <div
          role="region"
          aria-label="Privacy and Cookie Consent"
          className="fixed bottom-4 right-4 z-50 max-w-sm p-4 rounded-2xl bg-white border border-[#d7e3d0] shadow-lg text-xs space-y-3 font-sans animate-in fade-in slide-in-from-bottom-2 duration-300"
        >
          <p className="text-[#3b4836] leading-relaxed">
            We use privacy-friendly, non-identifying telemetry to measure website performance and improve restaurant operations tools.
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleConsent(false)}
              className="text-[11px] h-7 px-3 text-[#3b4836] hover:text-[#0f1a0c]"
            >
              Essential Only
            </Button>
            <Button
              size="sm"
              onClick={() => handleConsent(true)}
              className="text-[11px] h-7 px-3 bg-[#167a00] hover:bg-[#0f5c00] text-white"
            >
              Accept Analytics
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
