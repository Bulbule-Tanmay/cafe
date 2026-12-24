"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bell,
  Sparkles,
  Check,
  Tag,
  ArrowRight,
  ShieldCheck,
  Store,
  Loader2,
  Gift,
  Share,
  PlusSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  subscribePushAction,
  unsubscribePushAction,
  getPushSubscriptionStatusAction,
  recordPushOptInEventAction,
} from "../actions";
import { urlBase64ToUint8Array, isSameApplicationServerKey } from "./push-opt-in-banner";

interface OffersOptInViewProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string | null;
    tagline?: string | null;
  };
  activeCoupons: Array<{
    id: string;
    code: string;
    title: string | null;
    description: string | null;
    type: string;
    value: number;
  }>;
}

function subscribeNoop() {
  return () => {};
}

function getIsIOSSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const userAgent = window.navigator.userAgent.toLowerCase();
  const isIOS = /iphone|ipad|ipod/.test(userAgent);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
  return Boolean(isIOS && !isStandalone);
}

function getIsIOSServerSnapshot(): boolean {
  return false;
}

export function OffersOptInView({
  restaurant,
  activeCoupons,
}: OffersOptInViewProps) {
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isUnsubscribing, setIsUnsubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isIOSWeb = useSyncExternalStore(
    subscribeNoop,
    getIsIOSSnapshot,
    getIsIOSServerSnapshot
  );

  // Check real saved subscription status for THIS café (never assume from Notification.permission)
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    let cancelled = false;
    navigator.serviceWorker
      .getRegistration()
      .then((reg) => reg?.pushManager.getSubscription() ?? null)
      .then(async (existingSub) => {
        if (!existingSub) return;
        const jsonSub = existingSub.toJSON();
        if (!jsonSub.endpoint) return;
        if (!cancelled) setEndpoint(jsonSub.endpoint);
        const statusRes = await getPushSubscriptionStatusAction(restaurant.slug, jsonSub.endpoint);
        if (!cancelled && statusRes.success && statusRes.data) {
          setSubscribed(statusRes.data.subscribed && statusRes.data.marketingConsent);
        }
      })
      .catch(() => {
        // Ignore non-fatal status check errors
      });
    return () => {
      cancelled = true;
    };
  }, [restaurant.slug]);

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    setError(null);
    void recordPushOptInEventAction(restaurant.slug, "button_tapped");
    try {
      if (
        typeof window === "undefined" ||
        !("Notification" in window) ||
        !("serviceWorker" in navigator)
      ) {
        throw new Error("Web push notifications are not supported on this browser.");
      }

      const requestedPermission = await Notification.requestPermission();
      if (requestedPermission !== "granted") {
        if (requestedPermission === "denied") {
          void recordPushOptInEventAction(restaurant.slug, "denied");
          throw new Error(
            "Notifications are blocked in your browser settings. Tap the lock icon next to the URL bar and allow Notifications."
          );
        }
        setIsSubscribing(false);
        return;
      }
      void recordPushOptInEventAction(restaurant.slug, "granted");

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error("Push notifications server configuration is missing.");
      }

      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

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
        throw new Error("Invalid browser subscription keys.");
      }

      const res = await subscribePushAction(restaurant.slug, {
        endpoint: jsonSub.endpoint,
        p256dh: jsonSub.keys.p256dh,
        auth: jsonSub.keys.auth,
        marketing_consent: true,
        user_agent: navigator.userAgent,
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to register subscription.");
      }

      setEndpoint(jsonSub.endpoint);
      setSubscribed(true);
      void recordPushOptInEventAction(restaurant.slug, "saved");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to enable notifications.");
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleUnsubscribe = async () => {
    if (!endpoint) return;
    setIsUnsubscribing(true);
    setError(null);
    // Never call browser subscription.unsubscribe() — keeps other cafés working
    const res = await unsubscribePushAction(restaurant.slug, endpoint);
    setIsUnsubscribing(false);
    if (res.success) {
      setSubscribed(false);
    } else {
      setError(res.error || "Could not unsubscribe from this café.");
    }
  };

  return (
    <div className="min-h-screen bg-[#eef7e7] dark:bg-zinc-950 text-ink flex flex-col items-center justify-between p-4 sm:p-6">
      {/* Top Header */}
      <div className="w-full max-w-md flex items-center justify-between py-2">
        <Link
          href={`/${restaurant.slug}`}
          className="text-xs text-muted hover:text-ink flex items-center gap-1 font-semibold"
        >
          <Store className="w-3.5 h-3.5" />
          <span>View Menu</span>
        </Link>
        <span className="text-[11px] font-semibold tracking-wide text-primary uppercase">
          VIP Club
        </span>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md bg-surface border border-line rounded-3xl p-6 shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Café Identity */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 text-primary mx-auto flex items-center justify-center font-bold text-2xl shadow-inner">
            {restaurant.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={restaurant.logo_url}
                alt={restaurant.name}
                className="w-full h-full object-cover rounded-2xl"
              />
            ) : (
              "☕"
            )}
          </div>
          <h1 className="font-display text-2xl font-black text-ink tracking-tight">
            {restaurant.name}
          </h1>
          <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">
            Get exclusive secret offers, weekend discounts, and special menu invitations delivered directly to your device.
          </p>
        </div>

        {/* Benefits List */}
        <div className="bg-surface/60 border border-line rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <Gift className="w-3.5 h-3.5" />
            </div>
            <span className="text-ink">
              Secret promotions &amp; seasonal discount codes
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <span className="text-ink">
              First access to new kitchen specials &amp; tastings
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
            <span className="text-muted">
              Zero spam. Direct to browser. Unsubscribe anytime.
            </span>
          </div>
        </div>

        {/* Active Coupons Preview */}
        {activeCoupons.length > 0 && (
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-muted block uppercase tracking-wider">
              Available Deals Today
            </span>
            <div className="space-y-1.5">
              {activeCoupons.map((c) => (
                <div
                  key={c.id}
                  className="p-2.5 rounded-xl border border-dashed border-primary/40 bg-primary/5 flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-primary" />
                    <div>
                      <strong className="text-ink font-mono">{c.code}</strong>
                      {c.title && <p className="text-[10px] text-muted">{c.title}</p>}
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-primary">
                    {c.type === "percentage" ? `${c.value}% OFF` : `₹${c.value} OFF`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error notice */}
        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-600">
            {error}
          </div>
        )}

        {/* iOS Notice or Main CTA */}
        {subscribed ? (
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-md">
              <Check className="w-6 h-6 stroke-[3]" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-base text-ink">You&apos;re Subscribed! 🎉</h3>
              <p className="text-xs text-muted max-w-xs mx-auto">
                Your device is saved for offers from {restaurant.name} (sent only between 8 AM and 10 PM IST).
              </p>
            </div>
            <Link href={`/${restaurant.slug}`} className="block pt-2">
              <Button className="w-full">
                <span>Browse Menu &amp; Order</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
            <button
              type="button"
              onClick={handleUnsubscribe}
              disabled={isUnsubscribing}
              className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer disabled:opacity-50"
            >
              {isUnsubscribing ? "Unsubscribing..." : `Unsubscribe from ${restaurant.name}`}
            </button>
          </div>
        ) : isIOSWeb ? (
          <div className="space-y-3 p-3.5 rounded-2xl bg-blue-50/50 dark:bg-zinc-800/80 border border-blue-200 dark:border-zinc-700 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-blue-900 dark:text-blue-300">
              <Share className="w-4 h-4 text-blue-600" />
              <span>iPhone (iOS) Setup Guide</span>
            </div>
            <p className="text-[11px] text-muted">
              Apple requires saving to your Home Screen to receive discounts:
            </p>
            <ol className="space-y-1.5 text-[11px] text-ink pl-1 list-decimal list-inside">
              <li>
                Tap the <strong>Share</strong> button <Share className="w-3 h-3 inline text-primary" /> in Safari
              </li>
              <li>
                Scroll down and select <strong>Add to Home Screen</strong> <PlusSquare className="w-3 h-3 inline text-primary" />
              </li>
              <li>Open the café icon from your Home Screen to finish</li>
            </ol>
            <Link href={`/${restaurant.slug}`} className="block pt-1">
              <Button variant="secondary" className="w-full text-xs">
                Continue to Menu
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <Button
              type="button"
              onClick={handleSubscribe}
              disabled={isSubscribing}
              className="w-full py-3 h-11 text-xs font-bold rounded-xl shadow-md transition active:scale-[0.98]"
            >
              {isSubscribing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  <span>Enabling Offers...</span>
                </>
              ) : (
                <>
                  <Bell className="w-4 h-4 mr-2" />
                  <span>Enable Push Offers</span>
                </>
              )}
            </Button>

            <Link href={`/${restaurant.slug}`} className="block">
              <button
                type="button"
                className="w-full text-center text-xs text-muted hover:text-ink font-medium py-1 cursor-pointer"
              >
                Skip, take me to the menu &rarr;
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* Footer Branding */}
      <div className="text-center py-4 text-[11px] text-muted space-y-1">
        <p>
          Powered by <strong>Cryemic</strong> — Direct-to-Regulars Cafe Channel
        </p>
        <p className="text-[10px]">
          We protect your privacy. No phone spam or WhatsApp broadcast lists.
        </p>
      </div>
    </div>
  );
}
