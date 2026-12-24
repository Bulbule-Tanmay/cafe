"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Bell,
  X,
  Share,
  PlusSquare,
  Check,
  Loader2,
  BellOff,
  Download,
  Coffee,
  Copy,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import {
  subscribePushAction,
  resyncPushSubscriptionAction,
  unsubscribePushAction,
  updateMarketingConsentAction,
  getPushSubscriptionStatusAction,
  recordPushOptInEventAction,
} from "../actions";
import {
  PUSH_SETUP_TIMEOUT_MS,
  getBrowserInfoFromWindow,
  getChromeIntentUrl,
  isPushSupported,
  logPushFailure,
  withTimeout,
} from "../push-client";

interface PushOptInBannerProps {
  slug: string;
  restaurantName: string;
  orderToken?: string | null;
  pushCashbackPercent?: number;
  trigger?: "post_order" | "immediate" | "manual";
  variant?: "sheet" | "inline_card";
  isOpen?: boolean;
  onClose?: () => void;
  onSubscribedChange?: (subscribed: boolean) => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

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

/**
 * Web Push opt-in sheet (menu bell / modal) or inline card (top of order tracking page).
 * - Never calls Notification.requestPermission() on page load; only inside a tap.
 * - Silent re-sync uses resyncPushSubscriptionAction so it never clears customer_id,
 *   never enables marketing_consent, and never reactivates an unsubscribed row.
 * - Offers consent is a separate unticked toggle shown only after permission & save succeed.
 * - Install prompt (Android/desktop) is offered only after permission is granted and saved.
 */
export function PushOptInBanner({
  slug,
  restaurantName,
  orderToken,
  pushCashbackPercent = 0,
  trigger = "manual",
  variant = "sheet",
  isOpen,
  onClose,
  onSubscribedChange,
}: PushOptInBannerProps) {
  const isControlled = isOpen !== undefined;
  const [internalVisible, setInternalVisible] = useState(false);
  const visible = isControlled ? isOpen : internalVisible;

  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isSamsungInternet, setIsSamsungInternet] = useState(false);
  const [isUnsupportedBrowser, setIsUnsupportedBrowser] = useState(false);
  const [chromeIntentUrl, setChromeIntentUrl] = useState<string | null>(null);
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [isUnsubscribing, setIsUnsubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [updatingConsent, setUpdatingConsent] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [permissionDismissed, setPermissionDismissed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [endpoint, setEndpoint] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [cashbackNotice, setCashbackNotice] = useState<string | null>(null);
  // True when this visit produced something to show (just enabled, or cashback landed).
  const [showResult, setShowResult] = useState(false);

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const cardShownLoggedRef = useRef(false);

  const notifySubscribed = useCallback(
    (next: boolean) => {
      setSubscribed(next);
      onSubscribedChange?.(next);
    },
    [onSubscribedChange]
  );

  // Environment setup, silent re-sync, and initial DB status check
  useEffect(() => {
    if (typeof window === "undefined") return;

    const checkStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    const browserInfo = getBrowserInfoFromWindow();
    const unsupported = !browserInfo.isIOS && !isPushSupported();
    const intentUrl = browserInfo.isAndroid
      ? getChromeIntentUrl(window.location.href)
      : null;

    Promise.resolve().then(() => {
      setIsStandalone(Boolean(checkStandalone));
      setIsIOS(browserInfo.isIOS);
      setIsSamsungInternet(browserInfo.isSamsungInternet);
      setIsUnsupportedBrowser(unsupported);
      setChromeIntentUrl(intentUrl);
      if ("Notification" in window && Notification.permission === "denied") {
        setPermissionDenied(true);
      }
    });

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setCanInstallPwa(true);
    };
    const handleAppInstalled = () => {
      setIsStandalone(true);
      setCanInstallPwa(false);
      deferredPromptRef.current = null;
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Check existing subscription status & silent re-sync (never calls requestPermission!)
    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    let cancelled = false;

    async function checkAndResync() {
      if (!("serviceWorker" in navigator) || !("Notification" in window)) {
        if (!cancelled) setStatusLoaded(true);
        return;
      }

      try {
        const reg = await navigator.serviceWorker.getRegistration();
        const existingSub = reg ? await reg.pushManager.getSubscription() : null;

        if (existingSub) {
          const jsonSub = existingSub.toJSON();
          if (jsonSub.endpoint) {
            if (!cancelled) setEndpoint(jsonSub.endpoint);

            if (Notification.permission === "granted" && vapidKey && jsonSub.keys?.p256dh && jsonSub.keys?.auth) {
              const resyncRes = await resyncPushSubscriptionAction(slug, {
                endpoint: jsonSub.endpoint,
                p256dh: jsonSub.keys.p256dh,
                auth: jsonSub.keys.auth,
                // Only the auto-shown banner links the order, so its cashback notice is not lost.
                order_token: isControlled ? null : orderToken || null,
                user_agent: navigator.userAgent,
              });
              if (!cancelled && resyncRes.success && resyncRes.data?.isActive) {
                notifySubscribed(true);
                setMarketingConsent(resyncRes.data.marketingConsent);
                const { cashbackAwarded, cashbackPendingPhone } = resyncRes.data;
                if (cashbackAwarded) {
                  setCashbackNotice(`₹${cashbackAwarded} cashback added to your wallet!`);
                  setShowResult(true);
                } else if (cashbackPendingPhone) {
                  setCashbackNotice(
                    `Add your mobile number below to claim ₹${cashbackPendingPhone} wallet cashback.`
                  );
                  setShowResult(true);
                }
                setStatusLoaded(true);
                return;
              }
            }

            const statusRes = await getPushSubscriptionStatusAction(slug, jsonSub.endpoint);
            if (!cancelled && statusRes.success && statusRes.data) {
              notifySubscribed(statusRes.data.subscribed);
              setMarketingConsent(statusRes.data.marketingConsent);
            }
          }
        }
      } catch {
        // Non-blocking status check
      } finally {
        if (!cancelled) setStatusLoaded(true);
      }
    }

    void checkAndResync();

    // Auto-show logic (uncontrolled only)
    if (!isControlled) {
      if (trigger === "post_order") {
        // Show card again on every new order (dismissal scoped per orderToken)
        const orderDismissKey = orderToken
          ? `push_card_dismissed_${slug}_${orderToken}`
          : `push_prompt_dismissed_until_${slug}`;
        const dismissed = sessionStorage.getItem(orderDismissKey) || localStorage.getItem(orderDismissKey);
        if (!dismissed) {
          Promise.resolve().then(() => setInternalVisible(true));
        }
      } else if (trigger === "immediate") {
        const cooldownKey = `push_prompt_dismissed_until_${slug}`;
        const dismissedUntil = localStorage.getItem(cooldownKey);
        if (!dismissedUntil || Number(dismissedUntil) <= Date.now()) {
          if (!("Notification" in window) || Notification.permission !== "denied") {
            const timer = setTimeout(() => setInternalVisible(true), 400);
            return () => {
              cancelled = true;
              clearTimeout(timer);
              window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
              window.removeEventListener("appinstalled", handleAppInstalled);
            };
          }
        }
      }
    }

    return () => {
      cancelled = true;
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [slug, orderToken, trigger, isControlled, notifySubscribed]);

  // Track card_shown once when visible and not yet subscribed
  useEffect(() => {
    if (!visible || !statusLoaded || subscribed || cardShownLoggedRef.current) return;
    cardShownLoggedRef.current = true;
    void recordPushOptInEventAction(slug, "card_shown");
  }, [visible, statusLoaded, subscribed, slug]);

  const handleDismiss = () => {
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }

    try {
      if (trigger === "post_order" && orderToken) {
        sessionStorage.setItem(`push_card_dismissed_${slug}_${orderToken}`, "1");
      } else if (trigger !== "manual") {
        localStorage.setItem(
          `push_prompt_dismissed_until_${slug}`,
          String(Date.now() + DISMISS_COOLDOWN_MS)
        );
      }
    } catch {
      // Ignore storage errors
    }
  };

  const handleInstallPwa = async () => {
    if (deferredPromptRef.current) {
      await deferredPromptRef.current.prompt();
      const choice = await deferredPromptRef.current.userChoice;
      if (choice.outcome === "accepted") {
        setIsStandalone(true);
        setCanInstallPwa(false);
      }
      deferredPromptRef.current = null;
    }
  };

  const handleCopyOrderLink = async () => {
    if (typeof window === "undefined") return;
    const url = orderToken
      ? `${window.location.origin}/${slug}/order/${orderToken}`
      : window.location.href;
    try {
      await navigator.clipboard.writeText(url);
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
      setErrorMsg(null);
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
      setErrorMsg(null);
      void recordPushOptInEventAction(slug, "denied");
      return;
    }

    // Call Notification.requestPermission() synchronously inside the tap gesture,
    // with nothing awaited before it (critical for Samsung Internet & Android Chrome).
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
      setErrorMsg("Could not open the notification permission popup. Please try again.");
      return;
    }

    setIsSubscribing(true);
    setErrorMsg(null);
    setPermissionDismissed(false);
    void recordPushOptInEventAction(slug, "button_tapped");

    void (async () => {
      try {
        const permission = await withTimeout(
          permissionPromise,
          PUSH_SETUP_TIMEOUT_MS,
          "Notification permission"
        );

        if (permission === "granted") {
          void recordPushOptInEventAction(slug, "granted");
        } else if (permission === "denied") {
          logPushFailure({
            reason: "permission_denied",
            browser: browserInfo.browser,
            permission,
          });
          void recordPushOptInEventAction(slug, "denied");
          setPermissionDenied(true);
          return;
        } else {
          logPushFailure({
            reason: "permission_dismissed_or_not_shown",
            browser: browserInfo.browser,
            permission,
          });
          setPermissionDismissed(true);
          return;
        }

        const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (!vapidKey) {
          throw new Error("Push notifications are not configured on the server yet.");
        }

        await withTimeout(
          navigator.serviceWorker.register("/sw.js"),
          PUSH_SETUP_TIMEOUT_MS,
          "Service worker registration"
        );
        const reg = await withTimeout(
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
          if (existingSub) {
            try {
              await existingSub.unsubscribe();
            } catch {
              // ignore
            }
          }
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
          throw new Error("Could not create a valid push subscription.");
        }

        const res = await withTimeout(
          subscribePushAction(slug, {
            endpoint: jsonSub.endpoint,
            p256dh: jsonSub.keys.p256dh,
            auth: jsonSub.keys.auth,
            order_token: orderToken || null,
            marketing_consent: false,
            user_agent: navigator.userAgent,
          }),
          PUSH_SETUP_TIMEOUT_MS,
          "Saving alert subscription"
        );

        if (!res.success) {
          throw new Error(res.error || "Could not save your alert subscription. Please try again.");
        }

        setEndpoint(jsonSub.endpoint);
        setMarketingConsent(Boolean(res.data?.marketingConsent));
        if (res.data?.cashbackAwarded && res.data.cashbackAwarded > 0) {
          setCashbackNotice(`₹${res.data.cashbackAwarded} cashback added to your wallet!`);
        } else if (res.data?.cashbackPendingPhone && res.data.cashbackPendingPhone > 0) {
          setCashbackNotice(
            `Add your mobile number below to claim ₹${res.data.cashbackPendingPhone} wallet cashback.`
          );
        }
        setShowResult(true);
        notifySubscribed(true);
        void recordPushOptInEventAction(slug, "saved");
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
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not finish enabling notifications. Please try again."
        );
      } finally {
        setIsSubscribing(false);
      }
    })();
  };

  const handleToggleMarketingConsent = async (checked: boolean) => {
    if (!endpoint) return;
    setUpdatingConsent(true);
    setErrorMsg(null);
    const res = await updateMarketingConsentAction(slug, endpoint, checked);
    setUpdatingConsent(false);
    if (res.success && res.data) {
      setMarketingConsent(res.data.marketingConsent);
    } else {
      setErrorMsg(res.error || "Could not update offer preference.");
    }
  };

  const handleUnsubscribe = async () => {
    if (!endpoint) return;
    setIsUnsubscribing(true);
    setErrorMsg(null);
    // IMPORTANT: Never call browser subscription.unsubscribe() here — that would cut off all cafés!
    const res = await unsubscribePushAction(slug, endpoint);
    setIsUnsubscribing(false);
    if (res.success) {
      notifySubscribed(false);
      setMarketingConsent(false);
    } else {
      setErrorMsg(res.error || "Failed to turn off alerts for this café.");
    }
  };

  if (!visible) return null;
  // Auto-shown banners wait for the status check, and stay hidden for existing subscribers.
  if (!isControlled && (!statusLoaded || (subscribed && !showResult))) return null;

  const isIOSBrowser = isIOS && !isStandalone;
  const isSheet = variant === "sheet";

  const bodyContent = (
    <div className="space-y-3.5">
      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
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

      {subscribed ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="text-xs">
              <p className="font-bold">Alerts enabled for {restaurantName}</p>
              <p className="text-emerald-800/80">
                {orderToken
                  ? "We'll ping your phone the second your order is ready."
                  : "You'll get notified when your orders are ready."}
              </p>
              {cashbackNotice && (
                <p className="mt-1 font-semibold text-emerald-800">{cashbackNotice}</p>
              )}
            </div>
          </div>

          {/* Separate unticked offers toggle */}
          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#d7e3d0] text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={marketingConsent}
              disabled={updatingConsent}
              onChange={(e) => handleToggleMarketingConsent(e.target.checked)}
              className="mt-0.5 rounded border-[#d7e3d0] text-[#167a00] focus:ring-[#167a00]"
            />
            <div>
              <span className="font-semibold text-[#0f1a0c]">
                Also send me offers from {restaurantName}
              </span>
              <p className="text-[11px] text-[#3b4836]">
                Optional. Only occasional specials during daytime hours (8 AM – 10 PM).
              </p>
            </div>
          </label>

          {/* Offer install ONLY after permission is granted and saved (never on Samsung Internet) */}
          {!isStandalone && !isIOS && !isSamsungInternet && canInstallPwa && (
            <button
              type="button"
              onClick={handleInstallPwa}
              className="w-full py-2.5 px-4 bg-[#0f1a0c] hover:bg-black text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#E0A526]" />
              <span>Install {restaurantName} App</span>
            </button>
          )}

          {/* Working per-café unsubscribe control */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleUnsubscribe}
              disabled={isUnsubscribing}
              className="text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer disabled:opacity-50"
            >
              {isUnsubscribing ? "Turning off..." : `Turn off alerts for ${restaurantName}`}
            </button>
            {variant === "sheet" && (
              <button
                type="button"
                onClick={handleDismiss}
                className="text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c] cursor-pointer"
              >
                Done
              </button>
            )}
          </div>
        </div>
      ) : isUnsupportedBrowser ? (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <BellOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Open this page in Chrome for alerts</span>
          </div>
          <p className="text-[11px] text-amber-800 leading-relaxed">
            This browser or in-app viewer does not support notification alerts. Open the link in
            Google Chrome to get order-ready pings.
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            {chromeIntentUrl && (
              <a
                href={chromeIntentUrl}
                className="flex-1 py-2 px-3 rounded-xl bg-[#167a00] hover:bg-[#0f5c00] text-white text-[11px] font-bold flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in Chrome</span>
              </a>
            )}
            <button
              type="button"
              onClick={handleCopyOrderLink}
              className="flex-1 py-2 px-3 rounded-xl border border-[#d7e3d0] bg-white text-[#0f1a0c] text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#eef7e7]"
            >
              <Copy className="w-3.5 h-3.5 text-[#167a00]" />
              <span>{copiedLink ? "Link copied!" : "Copy link"}</span>
            </button>
          </div>
        </div>
      ) : permissionDenied ? (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2 text-xs">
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
            <strong>Allow</strong>, then come back and reload.
          </p>
          {orderToken && (
            <p className="text-[11px] text-amber-800 font-medium">
              Your live order status below will keep updating automatically.
            </p>
          )}
        </div>
      ) : permissionDismissed ? (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-bold">
            <Bell className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Permission popup was dismissed or hidden</span>
          </div>
          <p className="text-[11px] text-amber-800 leading-relaxed">
            Check the address bar at the top for a bell or lock icon to allow notifications, then
            tap <strong>Try again</strong>.
          </p>
          <button
            type="button"
            onClick={handleSubscribe}
            disabled={isSubscribing}
            className="w-full py-2.5 px-4 bg-[#167a00] hover:bg-[#0f5c00] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-70"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Try again</span>
          </button>
        </div>
      ) : isIOSBrowser ? (
        <div className="space-y-2.5 text-xs text-[#3b4836] bg-white p-3.5 rounded-xl border border-[#d7e3d0]">
          <p className="font-bold text-[#0f1a0c]">
            Get order-ready alerts on iPhone
          </p>
          <p className="text-[11px]">
            iPhone allows push alerts only from a Home Screen app:
          </p>
          <ol className="space-y-1.5 text-[11px] text-[#0f1a0c]">
            <li className="flex items-center gap-2">
              <span className="font-bold">1.</span>
              <span>
                Tap <strong>Share</strong>{" "}
                <Share className="w-3.5 h-3.5 inline text-[#167a00] mx-0.5" /> in Safari
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="font-bold">2.</span>
              <span>
                Tap <strong>Add to Home Screen</strong>{" "}
                <PlusSquare className="w-3.5 h-3.5 inline text-[#167a00] mx-0.5" />
              </span>
            </li>
            <li className="flex items-center gap-2">
              <span className="font-bold">3.</span>
              <span>Open the icon on your Home Screen and tap <strong>Notify me</strong></span>
            </li>
          </ol>
          {orderToken && (
            <button
              type="button"
              onClick={handleCopyOrderLink}
              className="w-full mt-1 py-2 px-3 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[#e1f0d6]"
            >
              <Copy className="w-3.5 h-3.5 text-[#167a00]" />
              <span>{copiedLink ? "Order link copied!" : "Copy order link"}</span>
            </button>
          )}
        </div>
      ) : (
        <div className={isSheet ? "space-y-4" : "space-y-3"}>
          <div className={isSheet ? "space-y-2" : "space-y-1"}>
            <h3
              className={`font-display font-extrabold text-[#0f1a0c] leading-snug ${
                isSheet ? "text-xl sm:text-2xl" : "text-base"
              }`}
            >
              Get a ping when your order is ready
            </h3>
            <p className={isSheet ? "text-sm text-[#3b4836]" : "text-xs text-[#3b4836]"}>
              No need to keep checking this screen. We&apos;ll alert you right when{" "}
              {restaurantName} has it ready.
            </p>
            {pushCashbackPercent > 0 && (
              <p
                className={`inline-flex items-center gap-1.5 font-bold text-[#167a00] bg-white border border-[#167a00]/30 rounded-full ${
                  isSheet ? "text-xs px-3 py-1.5 mt-1" : "text-[11px] px-2.5 py-1"
                }`}
              >
                Get {pushCashbackPercent}% cashback in your wallet when you enable alerts
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubscribe}
            disabled={isSubscribing}
            className={`w-full bg-[#167a00] hover:bg-[#0f5c00] text-white font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow-md disabled:opacity-70 ${
              isSheet ? "py-4 px-5 text-base rounded-2xl" : "py-3.5 px-4 text-sm rounded-xl"
            }`}
          >
            {isSubscribing ? (
              <>
                <Loader2 className={isSheet ? "w-5 h-5 animate-spin" : "w-4 h-4 animate-spin"} />
                <span>Enabling...</span>
              </>
            ) : (
              <>
                <Bell className={isSheet ? "w-5 h-5" : "w-4 h-4"} />
                <span>Notify me</span>
              </>
            )}
          </button>

          {isSheet && (
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full py-2.5 text-sm font-semibold text-[#3b4836] hover:text-[#0f1a0c] transition cursor-pointer"
            >
              Not now
            </button>
          )}
        </div>
      )}
    </div>
  );

  // Inline card variant (main moment on top of the order tracking page)
  if (variant === "inline_card") {
    return (
      <section
        aria-label="Order ready notifications"
        className="bg-[#eef7e7] border-2 border-[#167a00]/30 rounded-2xl p-4 shadow-sm relative"
      >
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-2.5 right-2.5 text-[#3b4836] hover:text-[#0f1a0c] p-1 rounded-full hover:bg-black/5 cursor-pointer"
          aria-label="Dismiss notification card"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="pr-6">{bodyContent}</div>
      </section>
    );
  }

  // Modal / Bottom sheet variant (prominent first-impression ordering modal & bell trigger)
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Notifications for ${restaurantName}`}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
    >
      <div className="absolute inset-0" onClick={handleDismiss} />

      <div className="relative w-full sm:max-w-[440px] bg-[#eef7e7] text-[#0f1a0c] rounded-t-[32px] sm:rounded-3xl border-t sm:border border-[#d7e3d0] shadow-2xl p-6 sm:p-7 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))] sm:pb-7 z-10 max-h-[92vh] overflow-y-auto">
        <div className="sm:hidden flex justify-center -mt-2 mb-4">
          <div className="w-12 h-1.5 rounded-full bg-[#c5d6ba]" />
        </div>

        <div className="flex items-start justify-between gap-3 pb-4 mb-5 border-b border-[#d7e3d0]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#167a00] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Coffee className="w-6 h-6" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#0f1a0c] leading-tight">
                {restaurantName}
              </h2>
              <p className="text-xs text-[#3b4836]">Instant order alerts &amp; offers</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="text-[#3b4836] hover:text-[#0f1a0c] p-2 -mr-1 -mt-1 rounded-full hover:bg-black/5 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {bodyContent}
      </div>
    </div>
  );
}
