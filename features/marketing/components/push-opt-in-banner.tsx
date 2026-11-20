"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  BellRing,
  Sparkles,
  X,
  Share,
  PlusSquare,
  Check,
  ChefHat,
  ShieldCheck,
  Loader2,
  BellOff,
} from "lucide-react";
import { subscribePushAction } from "../actions";

interface PushOptInBannerProps {
  slug: string;
  restaurantName: string;
  customerPhone?: string | null;
}

export function urlBase64ToUint8Array(base64String: string) {
  const clean = base64String.trim().replace(/^["']|["']$/g, "");
  const padding = "=".repeat((4 - (clean.length % 4)) % 4);
  const base64 = (clean + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isSameApplicationServerKey(
  existingSub: PushSubscription,
  targetVapidKey: string
): boolean {
  if (!existingSub.options?.applicationServerKey) return false;
  const existingBytes = new Uint8Array(existingSub.options.applicationServerKey);
  const targetBytes = urlBase64ToUint8Array(targetVapidKey);
  if (existingBytes.length !== targetBytes.length) return false;
  for (let i = 0; i < existingBytes.length; i++) {
    if (existingBytes[i] !== targetBytes[i]) return false;
  }
  return true;
}

export function PushOptInBanner({
  slug,
  restaurantName,
  customerPhone,
}: PushOptInBannerProps) {
  const [visible, setVisible] = useState(false);
  const [isIOSWeb, setIsIOSWeb] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    // 1. Check browser push notification support
    if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
      return;
    }

    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) {
      return;
    }

    // 2. Auto-heal: If permission already granted, ensure subscription is registered with active VAPID key
    if (Notification.permission === "granted") {
      const storedKey = localStorage.getItem(`push_vapid_key_${slug}`);
      if (storedKey !== vapidKey) {
        navigator.serviceWorker.register("/sw.js").then(async (reg) => {
          await navigator.serviceWorker.ready;
          try {
            const existingSub = await reg.pushManager.getSubscription();
            let subscription: PushSubscription;
            if (existingSub && isSameApplicationServerKey(existingSub, vapidKey)) {
              subscription = existingSub;
            } else {
              if (existingSub) {
                await existingSub.unsubscribe();
              }
              subscription = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapidKey),
              });
            }

            const jsonSub = subscription.toJSON();
            if (jsonSub.endpoint && jsonSub.keys?.p256dh && jsonSub.keys?.auth) {
              await subscribePushAction(slug, {
                endpoint: jsonSub.endpoint,
                p256dh: jsonSub.keys.p256dh,
                auth: jsonSub.keys.auth,
                customer_phone: customerPhone || null,
                marketing_consent: true,
                user_agent: navigator.userAgent,
              });
              localStorage.setItem(`push_vapid_key_${slug}`, vapidKey);
              localStorage.setItem(`push_subscribed_${slug}`, "true");
            }
          } catch (err) {
            console.error("Auto push subscription sync failed:", err);
          }
        });
      }
      // Note: We deliberately do NOT return here so the modal/option always shows even if previously granted.
    }

    // 3. Detect iOS Safari outside standalone PWA
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(userAgent);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone;

    if (isIOS && !isStandalone) {
      const iosTimer = setTimeout(() => {
        setIsIOSWeb(true);
        setVisible(true);
      }, 1000);
      return () => clearTimeout(iosTimer);
    }

    // 4. Always show the allow notification prompt after a slight delay
    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, [slug, customerPhone]);

  const handleDismiss = () => {
    setVisible(false);
  };

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        if (permission === "denied") {
          setPermissionDenied(true);
          setTimeout(() => setVisible(false), 4500);
        } else {
          setVisible(false);
        }
        setIsSubscribing(false);
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        console.error("Push notifications cannot be enabled: NEXT_PUBLIC_VAPID_PUBLIC_KEY is not defined.");
        setVisible(false);
        setIsSubscribing(false);
        return;
      }

      // Register or get service worker
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      // Reuse if existing subscription already uses current VAPID key; otherwise clean unsubscribe
      const existingSub = await reg.pushManager.getSubscription();
      let subscription: PushSubscription;
      if (existingSub && isSameApplicationServerKey(existingSub, vapidKey)) {
        subscription = existingSub;
      } else {
        if (existingSub) {
          await existingSub.unsubscribe();
        }
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
      }

      const jsonSub = subscription.toJSON();
      if (!jsonSub.endpoint || !jsonSub.keys?.p256dh || !jsonSub.keys?.auth) {
        throw new Error("Invalid push subscription returned by browser.");
      }

      await subscribePushAction(slug, {
        endpoint: jsonSub.endpoint,
        p256dh: jsonSub.keys.p256dh,
        auth: jsonSub.keys.auth,
        customer_phone: customerPhone || null,
        marketing_consent: true,
        user_agent: navigator.userAgent,
      });

      localStorage.setItem(`push_vapid_key_${slug}`, vapidKey);
      localStorage.setItem(`push_subscribed_${slug}`, "true");
      setSubscribed(true);
      setTimeout(() => setVisible(false), 3500);
    } catch (err) {
      console.error("Push subscription failed:", err);
      setVisible(false);
    } finally {
      setIsSubscribing(false);
    }
  };

  // Persistent floating trigger button if modal is closed (always accessible)
  if (!visible) {
    return (
      <button
        type="button"
        onClick={() => {
          setSubscribed(false);
          setPermissionDenied(false);
          setVisible(true);
        }}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-white dark:bg-zinc-900 border border-[#E7DFD3] dark:border-zinc-800 text-ink text-xs font-bold shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition group cursor-pointer"
        title="Enable or view VIP food alerts"
        aria-label="Open notifications prompt"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
        </span>
        <Bell className="w-4 h-4 text-primary group-hover:rotate-12 transition-transform" />
        <span>Allow Notifications</span>
      </button>
    );
  }

  return (
    <>
      {/* Dimmed backdrop covering the whole screen to emphasize USP modal */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 animate-in fade-in duration-300"
        onClick={handleDismiss}
        aria-hidden="true"
      />

      {/* Modal Container: Docked bottom-sheet on mobile (~50% screen height) / Centered dialog on larger screens */}
      <div className="fixed inset-x-0 bottom-0 sm:inset-0 z-50 flex items-end sm:items-center justify-center pointer-events-none p-0 sm:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="push-optin-title"
          className="pointer-events-auto w-full sm:max-w-md md:max-w-lg bg-[#FAF7F2] dark:bg-zinc-900 border-t sm:border border-[#E7DFD3] dark:border-zinc-800 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col justify-between animate-in slide-in-from-bottom duration-300 min-h-[50vh] max-h-[90vh] p-5 sm:p-7 text-ink"
        >
          {/* Mobile Sheet Handle */}
          <div className="w-12 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto -mt-1 mb-2 sm:hidden shrink-0" />

          {/* Subscribed Success State */}
          {subscribed ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-4 animate-in zoom-in-95 duration-300">
              <div className="w-18 h-18 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border-2 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                <Check className="w-10 h-10 stroke-[3]" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl sm:text-2xl font-black font-display text-ink tracking-tight">
                  You&apos;re on the VIP List! 🎉
                </h3>
                <p className="text-xs sm:text-sm text-muted max-w-xs sm:max-w-sm mx-auto leading-relaxed">
                  We&apos;ll notify you directly on your phone with live order updates and exclusive deals from{" "}
                  <strong className="text-ink font-semibold">{restaurantName}</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="w-full max-w-xs mt-3 h-12 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition active:scale-[0.98] cursor-pointer"
              >
                Awesome, Got It!
              </button>
            </div>
          ) : permissionDenied ? (
            /* Permission Denied State */
            <div className="flex-1 flex flex-col items-center justify-center text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/60 text-amber-700 dark:text-amber-400 flex items-center justify-center">
                <BellOff className="w-8 h-8" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-xl font-bold font-display text-ink">
                  Notifications are Blocked
                </h3>
                <p className="text-xs text-muted max-w-xs sm:max-w-sm mx-auto leading-relaxed">
                  Your browser blocked notifications. To get live food alerts later, tap the <strong>lock/tune icon</strong> in your browser address bar and switch Notifications to <strong>Allow</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="w-full max-w-xs h-11 bg-neutral-800 text-white font-semibold text-xs rounded-xl shadow-sm hover:bg-neutral-900 transition"
              >
                Close
              </button>
            </div>
          ) : isIOSWeb ? (
            /* iOS Safari Home Screen Guide (Occupying ~50% Screen Space) */
            <div className="flex-1 flex flex-col justify-between space-y-4 py-1">
              <div>
                {/* Header row */}
                <div className="flex items-center justify-between pb-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 text-[11px] font-bold tracking-wide uppercase">
                    <Share className="w-3.5 h-3.5 text-blue-500" />
                    <span>iPhone iOS Setup</span>
                  </div>
                  <button
                    onClick={handleDismiss}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-neutral-200/50 dark:hover:bg-zinc-800 transition"
                    aria-label="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Hero Title */}
                <div className="text-center space-y-1 mt-2">
                  <h3 id="push-optin-title" className="text-lg sm:text-xl font-black font-display text-ink tracking-tight">
                    Enable Live Order Updates on iOS
                  </h3>
                  <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">
                    Apple requires saving to Home Screen to send notifications for {restaurantName}:
                  </p>
                </div>

                {/* Steps List */}
                <div className="grid grid-cols-1 gap-2.5 my-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-zinc-800/80 border border-[#E7DFD3] dark:border-zinc-800 shadow-2xs">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                      1
                    </div>
                    <div className="text-xs text-ink leading-tight flex-1">
                      Tap the <strong className="text-primary">Share</strong> button{" "}
                      <Share className="inline w-3.5 h-3.5 mx-0.5 text-primary" /> at the bottom of Safari.
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-zinc-800/80 border border-[#E7DFD3] dark:border-zinc-800 shadow-2xs">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                      2
                    </div>
                    <div className="text-xs text-ink leading-tight flex-1">
                      Scroll down and tap <strong className="text-primary">&ldquo;Add to Home Screen&rdquo;</strong>{" "}
                      <PlusSquare className="inline w-3.5 h-3.5 mx-0.5 text-primary" />.
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white dark:bg-zinc-800/80 border border-[#E7DFD3] dark:border-zinc-800 shadow-2xs">
                    <div className="w-7 h-7 rounded-full bg-blue-50 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                      3
                    </div>
                    <div className="text-xs text-ink leading-tight flex-1">
                      Open <strong className="text-primary">{restaurantName}</strong> from your Home Screen to receive instant alerts!
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="w-full h-12 bg-primary hover:bg-primary/95 text-white font-bold text-sm rounded-xl shadow-md transition active:scale-[0.98] cursor-pointer"
                >
                  Got It
                </button>
              </div>
            </div>
          ) : (
            /* Main USP Soft Opt-In Modal (Taking ~50% of Screen Space) */
            <div className="flex-1 flex flex-col justify-between space-y-3 py-1">
              <div>
                {/* Header Row: Badge & Dismiss */}
                <div className="flex items-center justify-between pb-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-[11px] font-bold tracking-wide uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>VIP Diner Perks</span>
                  </div>
                  <button
                    onClick={handleDismiss}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-neutral-200/50 dark:hover:bg-zinc-800 transition"
                    aria-label="Dismiss notification prompt"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Hero Icon Graphic */}
                <div className="relative mx-auto my-2 flex items-center justify-center">
                  <div className="absolute w-20 h-20 rounded-full bg-primary/15 animate-ping" />
                  <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary to-orange-500 text-white flex items-center justify-center shadow-lg shadow-primary/30">
                    <BellRing className="w-8 h-8 animate-bounce duration-1000" />
                  </div>
                </div>

                {/* Headline & Subtitle */}
                <div className="text-center space-y-1 mt-1">
                  <h3 id="push-optin-title" className="text-xl sm:text-2xl font-black font-display text-ink tracking-tight leading-tight">
                    Never Miss Fresh Offers &amp; Live Alerts!
                  </h3>
                  <p className="text-xs sm:text-sm text-muted max-w-sm mx-auto leading-relaxed">
                    Get real-time kitchen status &amp; secret discounts from{" "}
                    <strong className="text-ink font-semibold">{restaurantName}</strong> right on your phone.
                  </p>
                </div>

                {/* 3 Core USP Highlights */}
                <div className="grid grid-cols-1 gap-2.5 my-3.5">
                  <div className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-white dark:bg-zinc-800/80 border border-[#E7DFD3] dark:border-zinc-800 shadow-2xs">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
                      <ChefHat className="w-5 h-5" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <div className="text-xs font-bold text-ink leading-tight">Live Order Tracking</div>
                      <div className="text-[11px] text-muted leading-tight mt-0.5">
                        Know the exact moment your food is cooking and ready to serve.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-white dark:bg-zinc-800/80 border border-[#E7DFD3] dark:border-zinc-800 shadow-2xs">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <div className="text-xs font-bold text-ink leading-tight">Secret VIP Discounts</div>
                      <div className="text-[11px] text-muted leading-tight mt-0.5">
                        Unlock flash 20–30% promo codes &amp; special happy-hour deals.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-2.5 sm:p-3 rounded-xl bg-white dark:bg-zinc-800/80 border border-[#E7DFD3] dark:border-zinc-800 shadow-2xs">
                    <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <div className="text-xs font-bold text-ink leading-tight">No App Install • 100% Spam-Free</div>
                      <div className="text-[11px] text-muted leading-tight mt-0.5">
                        Zero storage used. One-click unsubscribe anytime in browser settings.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Big Primary CTA taking thumb area */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleSubscribe}
                  disabled={isSubscribing}
                  className="w-full h-13 sm:h-14 bg-primary hover:bg-primary/95 text-white font-bold text-sm sm:text-base rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2.5 transition active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                >
                  {isSubscribing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Activating Live Alerts...</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-5 h-5" />
                      <span>Allow Notifications &amp; Get Deals</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="w-full py-2 text-xs text-muted hover:text-ink font-semibold rounded-xl text-center transition"
                >
                  Not now, maybe later
                </button>

                <p className="text-[10px] text-muted text-center leading-normal">
                  🔒 We respect your privacy. No spam ever. Change preferences anytime in browser settings.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
