"use client";

/**
 * Client-side Analytics & UTM Tracking Utilities
 * Supports Google Analytics 4 (gtag), Plausible, and UTM attribution persistence.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (eventName: string, options?: { props?: Record<string, unknown> }) => void;
  }
}

const UTM_STORAGE_KEY = "cryemic_utm_attribution";

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer?: string;
  first_touch?: string;
}

/**
 * Capture and store UTM parameters from current URL to sessionStorage
 * Preserves first-touch attribution for the user's session.
 */
export function captureUtmParams(): UtmParams | null {
  if (typeof window === "undefined") return null;

  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    const utmMedium = params.get("utm_medium");
    const utmCampaign = params.get("utm_campaign");
    const utmTerm = params.get("utm_term");
    const utmContent = params.get("utm_content");

    // Only capture if at least one UTM param is present
    if (utmSource || utmMedium || utmCampaign) {
      const attribution: UtmParams = {
        ...(utmSource ? { utm_source: utmSource } : {}),
        ...(utmMedium ? { utm_medium: utmMedium } : {}),
        ...(utmCampaign ? { utm_campaign: utmCampaign } : {}),
        ...(utmTerm ? { utm_term: utmTerm } : {}),
        ...(utmContent ? { utm_content: utmContent } : {}),
        referrer: document.referrer || "direct",
        first_touch: new Date().toISOString(),
      };

      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(attribution));
      return attribution;
    }

    // Check existing stored UTMs
    const existing = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (existing) {
      return JSON.parse(existing) as UtmParams;
    }
  } catch {
    // Graceful fallback if sessionStorage is restricted (e.g. private mode)
  }

  return null;
}

/**
 * Get currently stored UTM parameters
 */
export function getStoredUtmParams(): UtmParams | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmParams) : null;
  } catch {
    return null;
  }
}

/**
 * Track custom event across active analytics providers
 */
export function trackEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  const utms = getStoredUtmParams();
  const payload = {
    ...params,
    ...(utms || {}),
    timestamp: new Date().toISOString(),
    path: window.location.pathname,
  };

  // Google Analytics 4
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, payload);
  }

  // Plausible Analytics
  if (typeof window.plausible === "function") {
    window.plausible(eventName, { props: payload });
  }

  // Custom DOM event for developer extensibility
  window.dispatchEvent(
    new CustomEvent("cryemic:analytics", {
      detail: { eventName, payload },
    })
  );
}

/**
 * Specific helper to track signup CTA interactions
 */
export function trackSignupClick(location: string, label: string) {
  trackEvent("signup_cta_click", {
    cta_location: location,
    cta_label: label,
  });
}
