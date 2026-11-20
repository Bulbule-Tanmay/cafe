"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Sparkles,
  X,
  Share,
  PlusSquare,
  Check,
  Loader2,
  BellOff,
  Tag,
} from "lucide-react";
import { subscribePushAction, unsubscribePushAction } from "../actions";

interface PushOptInBannerProps {
  slug: string;
  restaurantName: string;
  customerPhone?: string | null;
  trigger?: "post_order" | "immediate" | "manual";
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
  trigger = "immediate",
}: PushOptInBannerProps) {
  const [visible, setVisible] = useState(false);
  const [isIOSWeb, setIsIOSWeb] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    // 1. Check browser push notification support
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) return;

    // 2. Check 7-day dismissal cooldown stored in localStorage
    const cooldownKey = `push_prompt_dismissed_until_${slug}`;
    const dismissedUntil = localStorage.getItem(cooldownKey);
    if (dismissedUntil && Number(dismissedUntil) > Date.now()) {
      return;
    }

    // 3. Auto-heal if already granted (silent sync, no intrusive prompt)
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
              if (existingSub) await existingSub.unsubscribe();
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
            console.error("Auto push subscription sync error:", err);
          }
        });
      }
      return; // Already granted, do not display annoying opt-in banner
    }

    // If permission was previously explicitly denied, do not spam
    if (Notification.permission === "denied") {
      return;
    }

    // 4. Detect iOS Safari outside standalone PWA
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(userAgent);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone;

    if (isIOS && !isStandalone) {
      const iosTimer = setTimeout(() => {
        setIsIOSWeb(true);
        setVisible(true);
      }, trigger === "post_order" ? 500 : 2500);
      return () => clearTimeout(iosTimer);
    }

    // 5. Display compact prompt after value moment
    const delay = trigger === "post_order" ? 600 : 3000;
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [slug, customerPhone, trigger]);

  const handleDismiss = () => {
    setVisible(false);
    // 7-day cooldown so diner is not nagged repeatedly
    const cooldownMs = 7 * 24 * 60 * 60 * 1000;
    localStorage.setItem(
      `push_prompt_dismissed_until_${slug}`,
      String(Date.now() + cooldownMs)
    );
  };

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        if (permission === "denied") {
          setPermissionDenied(true);
          setTimeout(() => setVisible(false), 4000);
        } else {
          setVisible(false);
        }
        setIsSubscribing(false);
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        setVisible(false);
        setIsSubscribing(false);
        return;
      }

      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;

      const existingSub = await reg.pushManager.getSubscription();
      let subscription: PushSubscription;
      if (existingSub && isSameApplicationServerKey(existingSub, vapidKey)) {
        subscription = existingSub;
      } else {
        if (existingSub) await existingSub.unsubscribe();
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidKey),
        });
      }

      const jsonSub = subscription.toJSON();
      if (!jsonSub.endpoint || !jsonSub.keys?.p256dh || !jsonSub.keys?.auth) {
        throw new Error("Invalid push subscription");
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

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Promotions and offers opt-in"
      className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:right-4 sm:max-w-md z-40 bg-white dark:bg-zinc-900 border border-[#E7DFD3] dark:border-zinc-800 rounded-2xl shadow-xl p-4 animate-in slide-in-from-bottom-4 duration-200 text-ink"
    >
      {subscribed ? (
        <div className="flex items-center gap-3 py-1">
          <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Check className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-ink">You&apos;re on the VIP list!</p>
            <p className="text-[11px] text-muted">
              You&apos;ll receive exclusive secret offers &amp; weekend treats from {restaurantName}.
            </p>
          </div>
        </div>
      ) : permissionDenied ? (
        <div className="flex items-center gap-3 py-1">
          <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <BellOff className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-ink">Notifications blocked</p>
            <p className="text-[11px] text-muted">
              To get offers later, tap the lock icon in your browser address bar and enable notifications.
            </p>
          </div>
        </div>
      ) : isIOSWeb ? (
        /* iOS Safari Add to Home Screen Instructions */
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span>Get Secret Offers on iPhone</span>
            </div>
            <button
              onClick={handleDismiss}
              className="text-muted hover:text-ink p-1 -mr-1 -mt-1"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-muted leading-relaxed">
            Apple requires saving to Home Screen to receive discounts from {restaurantName}:
          </p>

          <div className="bg-surface/70 border border-line rounded-xl p-2.5 space-y-1.5 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center">
                1
              </span>
              <span>
                Tap <strong>Share</strong> <Share className="w-3 h-3 inline text-primary mx-0.5" /> in Safari
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center">
                2
              </span>
              <span>
                Select <strong>Add to Home Screen</strong> <PlusSquare className="w-3 h-3 inline text-primary mx-0.5" />
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-primary/10 text-primary font-bold text-[10px] flex items-center justify-center">
                3
              </span>
              <span>Open the café icon from Home Screen to unlock offers</span>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              onClick={handleDismiss}
              className="text-xs text-muted hover:text-ink font-medium"
            >
              Got it
            </button>
          </div>
        </div>
      ) : (
        /* Standard Android / Desktop Compact Prompt */
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
              <Tag className="w-3.5 h-3.5 text-primary" />
              <span>VIP Offers &amp; Secret Promos</span>
            </div>
            <button
              onClick={handleDismiss}
              className="text-muted hover:text-ink p-1 -mr-1 -mt-1"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-muted leading-relaxed">
            Get exclusive weekend discounts and secret menu treats from{" "}
            <strong className="text-ink">{restaurantName}</strong>. No spam, offers only.
          </p>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleDismiss}
              className="px-3 py-1.5 text-xs text-muted hover:text-ink font-medium rounded-lg"
            >
              Maybe Later
            </button>
            <button
              type="button"
              onClick={handleSubscribe}
              disabled={isSubscribing}
              className="px-3.5 py-1.5 bg-primary hover:bg-primary/90 text-white text-xs font-semibold rounded-lg shadow-xs flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
            >
              {isSubscribing ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Enabling...</span>
                </>
              ) : (
                <>
                  <Bell className="w-3 h-3" />
                  <span>Enable Offers</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Clean Unsubscribe Button helper for diner receipts and settings
 */
export function PushUnsubscribeButton({
  slug,
  className = "",
}: {
  slug: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [unsubscribed, setUnsubscribed] = useState(false);

  const handleUnsubscribe = async () => {
    setLoading(true);
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          await sub.unsubscribe();
          await unsubscribePushAction(slug, sub.endpoint);
        }
      }
      localStorage.removeItem(`push_subscribed_${slug}`);
      setUnsubscribed(true);
    } catch (e) {
      console.error("Unsubscribe error:", e);
    } finally {
      setLoading(false);
    }
  };

  if (unsubscribed) {
    return (
      <span className="text-[11px] text-muted">
        ✓ Unsubscribed from promotional offers
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleUnsubscribe}
      disabled={loading}
      className={`text-xs text-muted hover:text-rose-600 underline transition cursor-pointer ${className}`}
    >
      {loading ? "Unsubscribing..." : "Unsubscribe from offers"}
    </button>
  );
}
