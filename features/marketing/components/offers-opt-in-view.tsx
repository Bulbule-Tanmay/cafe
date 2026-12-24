"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  Bell,
  BellOff,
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
  Copy,
  ExternalLink,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  subscribePushAction,
  unsubscribePushAction,
  getPushSubscriptionStatusAction,
  recordPushOptInEventAction,
} from "../actions";
import { urlBase64ToUint8Array, isSameApplicationServerKey } from "./push-opt-in-banner";
import {
  PUSH_SETUP_TIMEOUT_MS,
  getBrowserInfoFromWindow,
  getChromeIntentUrl,
  isPushSupported,
  logPushFailure,
  withTimeout,
} from "../push-client";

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
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionDismissed, setPermissionDismissed] = useState(false);
  const [isUnsupportedBrowser, setIsUnsupportedBrowser] = useState(false);
  const [chromeIntentUrl, setChromeIntentUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const isIOSWeb = useSyncExternalStore(
    subscribeNoop,
    getIsIOSSnapshot,
    getIsIOSServerSnapshot
  );

  // Check real saved subscription status for THIS café (never assume from Notification.permission)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const browserInfo = getBrowserInfoFromWindow();
    const unsupported = !browserInfo.isIOS && !isPushSupported();
    const intentUrl = browserInfo.isAndroid
      ? getChromeIntentUrl(window.location.href)
      : null;
    Promise.resolve().then(() => {
      setIsUnsupportedBrowser(unsupported);
      setChromeIntentUrl(intentUrl);
      if ("Notification" in window && Notification.permission === "denied") {
        setPermissionDenied(true);
      }
    });

    if (!("serviceWorker" in navigator)) return;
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

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubscribe = () => {
    const browserInfo = getBrowserInfoFromWindow();
    const currentPermission =
      typeof window !== "undefined" && "Notification" in window
        ? Notification.permission
        : "unsupported";

    if (!isPushSupported()) {
      logPushFailure({
        reason: browserInfo.isInApp ? "in_app_browser" : "unsupported",
        browser: browserInfo.browser,
        permission: currentPermission,
      });
      setIsUnsupportedBrowser(true);
      if (typeof window !== "undefined" && browserInfo.isAndroid) {
        setChromeIntentUrl(getChromeIntentUrl(window.location.href));
      }
      setError(null);
      setPermissionDismissed(false);
      return;
    }

    if (currentPermission === "denied") {
      logPushFailure({
        reason: "permission_already_denied",
        browser: browserInfo.browser,
        permission: currentPermission,
      });
      setPermissionDenied(true);
      setPermissionDismissed(false);
      setError(null);
      void recordPushOptInEventAction(restaurant.slug, "denied");
      return;
    }

    // Call Notification.requestPermission() synchronously inside the tap gesture,
    // with nothing awaited before it.
    let permissionPromise: Promise<NotificationPermission>;
    try {
      permissionPromise = Notification.requestPermission();
    } catch (err) {
      logPushFailure(
        {
          reason: "request_permission_threw",
          browser: browserInfo.browser,
          permission: currentPermission,
        },
        err
      );
      setError("Could not open the notification permission popup. Please try again.");
      return;
    }

    setIsSubscribing(true);
    setError(null);
    setPermissionDismissed(false);
    void recordPushOptInEventAction(restaurant.slug, "button_tapped");

    void (async () => {
      try {
        const requestedPermission = await withTimeout(
          permissionPromise,
          PUSH_SETUP_TIMEOUT_MS,
          "Notification permission"
        );
        if (requestedPermission === "denied") {
          logPushFailure({
            reason: "permission_denied",
            browser: browserInfo.browser,
            permission: requestedPermission,
          });
          void recordPushOptInEventAction(restaurant.slug, "denied");
          setPermissionDenied(true);
          return;
        }
        if (requestedPermission !== "granted") {
          logPushFailure({
            reason: "permission_dismissed_or_not_shown",
            browser: browserInfo.browser,
            permission: requestedPermission,
          });
          setPermissionDismissed(true);
          return;
        }
        void recordPushOptInEventAction(restaurant.slug, "granted");

        const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidKey) {
          throw new Error("Push notifications server configuration is missing.");
        }

        const reg = await withTimeout(
          navigator.serviceWorker.register("/sw.js"),
          PUSH_SETUP_TIMEOUT_MS,
          "Service worker registration"
        );
        await withTimeout(
          navigator.serviceWorker.ready,
          PUSH_SETUP_TIMEOUT_MS,
          "Service worker ready"
        );

        const existingSub = await withTimeout(
          reg.pushManager.getSubscription(),
          PUSH_SETUP_TIMEOUT_MS,
          "Checking existing subscription"
        );
        let subscription: PushSubscription;
        if (existingSub && isSameApplicationServerKey(existingSub, vapidKey)) {
          subscription = existingSub;
        } else {
          if (existingSub) await existingSub.unsubscribe();
          subscription = await withTimeout(
            reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(vapidKey),
            }),
            PUSH_SETUP_TIMEOUT_MS,
            "Push subscription"
          );
        }

        const jsonSub = subscription.toJSON();
        if (!jsonSub.endpoint || !jsonSub.keys?.p256dh || !jsonSub.keys?.auth) {
          throw new Error("Invalid browser subscription keys.");
        }

        const res = await withTimeout(
          subscribePushAction(restaurant.slug, {
            endpoint: jsonSub.endpoint,
            p256dh: jsonSub.keys.p256dh,
            auth: jsonSub.keys.auth,
            marketing_consent: true,
            user_agent: navigator.userAgent,
          }),
          PUSH_SETUP_TIMEOUT_MS,
          "Saving alert subscription"
        );

        if (!res.success) {
          throw new Error(res.error || "Failed to register subscription.");
        }

        setEndpoint(jsonSub.endpoint);
        setSubscribed(true);
        void recordPushOptInEventAction(restaurant.slug, "saved");
      } catch (err) {
        logPushFailure(
          {
            reason: "setup_failed",
            browser: browserInfo.browser,
            permission:
              typeof window !== "undefined" && "Notification" in window
                ? Notification.permission
                : "unsupported",
          },
          err
        );
        setError(err instanceof Error ? err.message : "Failed to enable notifications.");
      } finally {
        setIsSubscribing(false);
      }
    })();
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
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-600 flex items-center justify-between gap-2">
            <span>{error}</span>
            {!subscribed && !permissionDenied && !isUnsupportedBrowser && (
              <button
                type="button"
                onClick={handleSubscribe}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold text-[11px] shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Try again
              </button>
            )}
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
        ) : isUnsupportedBrowser ? (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold">
              <BellOff className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Open this page in Chrome for alerts</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              This browser or in-app viewer does not support notification alerts. Open the link in
              Google Chrome to enable offers.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              {chromeIntentUrl && (
                <a
                  href={chromeIntentUrl}
                  className="flex-1 py-2 px-3 rounded-xl bg-primary text-white text-[11px] font-bold flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Chrome</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex-1 py-2 px-3 rounded-xl border border-line bg-white text-ink text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-primary" />
                <span>{copiedLink ? "Link copied!" : "Copy link"}</span>
              </button>
            </div>
          </div>
        ) : permissionDenied ? (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold">
              <BellOff className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Notifications are blocked</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              In your browser, tap the lock or tune icon next to the address bar, open{" "}
              <strong>Permissions</strong>, and set <strong>Notifications</strong> to{" "}
              <strong>Allow</strong>.
            </p>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              If it&apos;s still blocked on Android: open <strong>Android Settings</strong> &rarr;{" "}
              <strong>Apps</strong> &rarr; your browser &rarr; <strong>Notifications</strong> &rarr;{" "}
              <strong>Allow</strong>, then reload.
            </p>
          </div>
        ) : permissionDismissed ? (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2.5 text-xs">
            <div className="flex items-center gap-2 font-bold">
              <Bell className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Permission popup was dismissed or hidden</span>
            </div>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Check the address bar at the top for a bell or lock icon to allow notifications, then
              tap <strong>Try again</strong>.
            </p>
            <Button
              type="button"
              onClick={handleSubscribe}
              disabled={isSubscribing}
              className="w-full py-2.5 text-xs font-bold rounded-xl"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              <span>Try again</span>
            </Button>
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
