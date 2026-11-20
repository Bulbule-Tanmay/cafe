"use client";

import { useState, useEffect } from "react";
import { Bell, Sparkles, X, Share, PlusSquare, Check } from "lucide-react";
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
      return;
    }

    if (Notification.permission === "denied") {
      return;
    }

    // 3. Check if user already dismissed or already subscribed
    const dismissedUntil = localStorage.getItem(`push_dismissed_${slug}`);
    if (dismissedUntil && Number(dismissedUntil) > Date.now()) {
      return;
    }

    const alreadySubscribed = localStorage.getItem(`push_subscribed_${slug}`);
    if (alreadySubscribed) {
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
      }, 1000);
      return () => clearTimeout(iosTimer);
    }

    // Show soft prompt after a slight delay
    const timer = setTimeout(() => setVisible(true), 1500);
    return () => clearTimeout(timer);
  }, [slug, customerPhone]);

  const handleDismiss = () => {
    setVisible(false);
    // 14 days cooldown
    const cooldown = Date.now() + 14 * 24 * 60 * 60 * 1000;
    localStorage.setItem(`push_dismissed_${slug}`, String(cooldown));
  };

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setVisible(false);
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
      setTimeout(() => setVisible(false), 3000);
    } catch (err) {
      console.error("Push subscription failed:", err);
      setVisible(false);
    } finally {
      setIsSubscribing(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 max-w-sm mx-auto z-40 animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-[#FAF7F2] dark:bg-zinc-900 border border-[#E7DFD3] dark:border-zinc-800 rounded-2xl p-4 shadow-xl text-ink space-y-3">
        {subscribed ? (
          <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-600">
            <Check className="w-5 h-5 text-emerald-500" />
            <span>You&apos;re in! We&apos;ll notify you about exclusive deals from {restaurantName}.</span>
          </div>
        ) : isIOSWeb ? (
          // iOS Safari Home Screen Hint
          <div className="space-y-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-ink">Get offers from {restaurantName}</h4>
              </div>
              <button onClick={handleDismiss} className="text-muted hover:text-ink p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-muted leading-tight">
              To receive special discounts on iOS, tap <Share className="inline w-3.5 h-3.5 mx-0.5 text-primary" /> and choose{" "}
              <strong>&ldquo;Add to Home Screen&rdquo;</strong> <PlusSquare className="inline w-3.5 h-3.5 mx-0.5" />.
            </p>
          </div>
        ) : (
          // Soft Opt-in Prompt
          <div className="space-y-2.5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-ink leading-tight">
                    Want offers from {restaurantName}?
                  </h4>
                  <p className="text-[11px] text-muted">Get notified about discounts &amp; specials.</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="text-muted hover:text-ink p-1 -mr-1 -mt-1"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[10px] text-muted leading-relaxed">
              We respect your privacy. Zero spam, unsubscribe anytime in browser settings.
            </p>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-line">
              <button
                onClick={handleDismiss}
                className="px-3 py-1.5 text-xs text-muted hover:text-ink font-semibold rounded-lg"
              >
                Not now
              </button>
              <button
                onClick={handleSubscribe}
                disabled={isSubscribing}
                className="px-3.5 py-1.5 text-xs bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition shadow-xs disabled:opacity-50"
              >
                {isSubscribing ? "Enabling..." : "Yes, notify me"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
