"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Bell,
  Sparkles,
  X,
  Share,
  PlusSquare,
  Check,
  Loader2,
  BellOff,
  Download,
  ShieldCheck,
  Coffee,
} from "lucide-react";
import { subscribePushAction } from "../actions";

interface PushOptInBannerProps {
  slug: string;
  restaurantName: string;
  customerPhone?: string | null;
  trigger?: "post_order" | "immediate" | "manual";
  isOpen?: boolean;
  onClose?: () => void;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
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

/**
 * Big "Enable Notifications + Install the App" Sheet.
 * Displays as an animated bottom sheet on mobile devices and a centered modal dialog on desktop.
 * Guides diners through two clean steps:
 * 1. Install PWA (browser prompt or iOS 3-step guide; automatically hidden if already standalone).
 * 2. Enable W3C Web Push Notifications for order-ready alerts and secret cafe offers.
 */
export function PushOptInBanner({
  slug,
  restaurantName,
  customerPhone,
  trigger = "immediate",
  isOpen,
  onClose,
}: PushOptInBannerProps) {
  const [internalVisible, setInternalVisible] = useState(false);
  const isControlled = isOpen !== undefined;
  const visible = isControlled ? isOpen : internalVisible;
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Detect Standalone PWA mode
    const checkStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    // 2. Detect iOS User Agent
    const ua = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(ua) && !ua.includes("crios");

    Promise.resolve().then(() => {
      setIsStandalone(Boolean(checkStandalone));
      setIsIOS(isAppleDevice);
    });

    // 3. Capture PWA beforeinstallprompt on Chromium browsers
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
      setCanInstallPwa(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setCanInstallPwa(false);
      deferredPromptRef.current = null;
    };

    window.addEventListener("appinstalled", handleAppInstalled);

    // 4. Check 7-day dismissal cooldown
    const cooldownKey = `push_prompt_dismissed_until_${slug}`;
    const dismissedUntil = localStorage.getItem(cooldownKey);
    if (!isControlled && dismissedUntil && Number(dismissedUntil) > Date.now()) {
      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
        window.removeEventListener("appinstalled", handleAppInstalled);
      };
    }

    // 5. Silent Auto-Heal: if already granted, sync subscription without popping up modal
    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (
      "Notification" in window &&
      Notification.permission === "granted" &&
      vapidKey &&
      "serviceWorker" in navigator
    ) {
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
            localStorage.setItem(`push_subscribed_${slug}`, "true");
          }
        } catch {
          // Silent ignore
        }
      });
      // Already granted -> don't show sheet
      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
        window.removeEventListener("appinstalled", handleAppInstalled);
      };
    }

    // Do not show if explicitly denied
    if (!isControlled && "Notification" in window && Notification.permission === "denied") {
      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
        window.removeEventListener("appinstalled", handleAppInstalled);
      };
    }

    // 6. Timing: Trigger after value moment (e.g. post_order or immediate)
    // Never interrupt cold menu browsing (trigger === "manual")
    if (!isControlled) {
      if (trigger === "post_order") {
        const timer = setTimeout(() => setInternalVisible(true), 800);
        return () => {
          clearTimeout(timer);
          window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
          window.removeEventListener("appinstalled", handleAppInstalled);
        };
      }
      if (trigger === "immediate") {
        const timer = setTimeout(() => setInternalVisible(true), 1200);
        return () => {
          clearTimeout(timer);
          window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
          window.removeEventListener("appinstalled", handleAppInstalled);
        };
      }
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [slug, customerPhone, trigger, isControlled]);

  // Dismiss with 7-day cooldown
  const handleDismiss = () => {
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }
    const cooldownMs = 7 * 24 * 60 * 60 * 1000;
    try {
      localStorage.setItem(`push_prompt_dismissed_until_${slug}`, String(Date.now() + cooldownMs));
    } catch {
      // Ignore
    }
  };

  // Trigger PWA installation prompt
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

  // Subscribe to Web Push notifications
  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      if (!("Notification" in window)) {
        throw new Error("Notifications not supported");
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        if (permission === "denied") {
          setPermissionDenied(true);
          setTimeout(() => {
            if (isControlled) {
              onClose?.();
            } else {
              setInternalVisible(false);
            }
          }, 3500);
        } else {
          if (isControlled) {
            onClose?.();
          } else {
            setInternalVisible(false);
          }
        }
        setIsSubscribing(false);
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        if (isControlled) onClose?.();
        else setInternalVisible(false);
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

      localStorage.setItem(`push_subscribed_${slug}`, "true");
      setSubscribed(true);
      setTimeout(() => {
        if (isControlled) {
          onClose?.();
        } else {
          setInternalVisible(false);
        }
      }, 3000);
    } catch (err) {
      console.error("Push subscription failed:", err);
      if (isControlled) onClose?.();
      else setInternalVisible(false);
    } finally {
      setIsSubscribing(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Install Cryemic app and enable notifications"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
    >
      {/* Background click to dismiss */}
      <div className="absolute inset-0" onClick={handleDismiss} />

      {/* Main Sheet Container */}
      <div className="relative w-full sm:max-w-md bg-[#eef7e7] text-[#0f1a0c] rounded-t-[28px] sm:rounded-2xl border-t sm:border border-[#d7e3d0] shadow-2xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pb-6 z-10 animate-in slide-in-from-bottom duration-300 max-h-[92vh] overflow-y-auto">
        {/* Mobile Pull Handle */}
        <div className="sm:hidden flex justify-center -mt-2 mb-3">
          <div className="w-10 h-1 rounded-full bg-[#d7e3d0]" />
        </div>

        {/* Header with Close */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#d7e3d0]/70">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#167a00] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#0f1a0c] leading-tight">
                {restaurantName}
              </h2>
              <p className="text-xs text-[#3b4836]">Powered by Cryemic App</p>
            </div>
          </div>

          <button
            onClick={handleDismiss}
            className="text-[#3b4836] hover:text-[#0f1a0c] p-1.5 -mr-1 -mt-1 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        {subscribed ? (
          /* State A: Success VIP Confirmation */
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h3 className="font-display text-lg font-bold text-[#0f1a0c]">You&apos;re All Set!</h3>
            <p className="text-xs text-[#3b4836] max-w-xs mx-auto">
              You will receive real-time order-ready chimes and secret treats from {restaurantName} directly on your phone.
            </p>
          </div>
        ) : permissionDenied ? (
          /* State B: Notifications Blocked in Browser */
          <div className="py-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <BellOff className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-bold text-[#0f1a0c]">Notifications Blocked</h3>
            <p className="text-xs text-[#3b4836] max-w-xs mx-auto">
              Notifications were blocked in your browser settings. To enable order alerts, tap the lock icon in your address bar and toggle notifications to Allow.
            </p>
            <button
              onClick={handleDismiss}
              className="mt-2 px-4 py-2 bg-[#0f1a0c] text-white text-xs font-semibold rounded-xl"
            >
              Got It
            </button>
          </div>
        ) : (
          /* State C: Normal Two-Step Flow */
          <div className="space-y-4 pt-4">
            {/* Value Proposition Highlights */}
            <div className="space-y-2">
              <div className="flex items-start gap-2.5 text-xs text-[#0f1a0c]">
                <div className="w-5 h-5 rounded-full bg-[#167a00]/10 text-[#167a00] flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-3 h-3" />
                </div>
                <div>
                  <span className="font-bold">Instant Order-Ready Chimes:</span>
                  <span className="text-[#3b4836] ml-1">Know the exact second your coffee or food is ready for pickup.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#0f1a0c]">
                <div className="w-5 h-5 rounded-full bg-[#E0A526]/20 text-[#167a00] flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3 h-3" />
                </div>
                <div>
                  <span className="font-bold">Secret Regular Treats:</span>
                  <span className="text-[#3b4836] ml-1">Receive rainy-day coffee deals, weekend bakery specials, and loyalty rewards.</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#0f1a0c]">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3 h-3" />
                </div>
                <div>
                  <span className="font-bold">Zero WhatsApp Spam:</span>
                  <span className="text-[#3b4836] ml-1">Private lock-screen alerts via browser standards. 1-click unsubscribe anytime.</span>
                </div>
              </div>
            </div>

            {/* STEP 1: INSTALL APP (Only shown if NOT already installed in standalone mode) */}
            {!isStandalone && (
              <div className="p-3.5 bg-white border border-[#d7e3d0] rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#167a00] text-white text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <span className="text-xs font-bold text-[#0f1a0c]">Install Cryemic Diner App</span>
                  </div>
                  <span className="text-[10px] font-semibold text-[#3b4836] bg-[#eef7e7] px-2 py-0.5 rounded-md border border-[#d7e3d0]">
                    No App Store Needed
                  </span>
                </div>

                {isIOS ? (
                  /* iOS Safari 3-Step Add to Home Screen */
                  <div className="space-y-1.5 text-[11px] text-[#3b4836] bg-[#eef7e7] p-2.5 rounded-xl border border-[#d7e3d0]">
                    <p className="font-semibold text-[#167a00] pb-0.5">
                      Apple requires adding to Home Screen for lock-screen push alerts:
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0f1a0c]">1.</span>
                      <span>
                        Tap <strong>Share</strong> <Share className="w-3 h-3 inline text-[#167a00] mx-0.5" /> in Safari&apos;s bottom bar
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0f1a0c]">2.</span>
                      <span>
                        Scroll down and tap <strong>Add to Home Screen</strong> <PlusSquare className="w-3 h-3 inline text-[#167a00] mx-0.5" />
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0f1a0c]">3.</span>
                      <span>Open Cryemic from your Home Screen for instant alerts</span>
                    </div>
                  </div>
                ) : canInstallPwa ? (
                  /* Android / Chrome One-Tap Install Button */
                  <button
                    onClick={handleInstallPwa}
                    className="w-full py-2.5 px-4 bg-[#0f1a0c] hover:bg-black text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                  >
                    <Download className="w-4 h-4 text-[#E0A526]" />
                    <span>Install Cryemic App on Phone</span>
                  </button>
                ) : (
                  <p className="text-[11px] text-[#3b4836]">
                    Tap your browser menu (⋮) and select <strong>Install App</strong> or <strong>Add to Home Screen</strong>.
                  </p>
                )}
              </div>
            )}

            {/* STEP 2: ENABLE NOTIFICATIONS */}
            <div className="p-3.5 bg-white border border-[#d7e3d0] rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#167a00] text-white text-[11px] font-bold flex items-center justify-center">
                    {isStandalone ? "✓" : "2"}
                  </span>
                  <span className="text-xs font-bold text-[#0f1a0c]">
                    {isStandalone ? "Enable Order & Offer Alerts" : "Enable Lock-Screen Notifications"}
                  </span>
                </div>
              </div>

              <button
                onClick={handleSubscribe}
                disabled={isSubscribing}
                className="w-full py-3 px-4 bg-[#167a00] hover:bg-[#963422] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm disabled:opacity-70"
              >
                {isSubscribing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting Notifications...</span>
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4" />
                    <span>Enable Lock-Screen Alerts</span>
                  </>
                )}
              </button>
            </div>

            {/* Secondary Action: Not now */}
            <div className="pt-1 flex items-center justify-center">
              <button
                onClick={handleDismiss}
                className="text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c] transition-colors cursor-pointer py-1.5 px-3"
              >
                Not now
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
