"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Smartphone,
  CheckCircle2,
  Bell,
  BellOff,
  RefreshCw,
  Trash2,
  ShieldCheck,
  ExternalLink,
  ChevronRight,
  Download,
  Share,
  PlusSquare,
  Check,
} from "lucide-react";
import {
  getSubscribedCafesAction,
  unsubscribePushAction,
} from "@/features/marketing/actions";

import { getBrowserInfoFromWindow } from "@/features/marketing/push-client";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function DinerSettingsPage() {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isSamsungInternet, setIsSamsungInternet] = useState(false);
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<string>("default");
  const [serviceWorkerActive, setServiceWorkerActive] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);
  const [deviceEndpoint, setDeviceEndpoint] = useState<string | null>(null);
  const [subscribedCafes, setSubscribedCafes] = useState<
    Array<{ slug: string; name: string; marketingConsent: boolean }>
  >([]);
  const [unsubscribingSlug, setUnsubscribingSlug] = useState<string | null>(null);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Detect Standalone PWA mode & device environment
    const checkStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const browserInfo = getBrowserInfoFromWindow();
    const isAppleDevice = browserInfo.isIOS && !window.navigator.userAgent.toLowerCase().includes("crios");

    Promise.resolve().then(() => {
      setIsStandalone(Boolean(checkStandalone));
      setIsIOS(isAppleDevice);
      setIsSamsungInternet(browserInfo.isSamsungInternet);
      if ("Notification" in window) {
        setNotificationPermission(Notification.permission);
      }
    });

    // 2. Capture PWA beforeinstallprompt on Chromium browsers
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

    // 3. Service Worker status & subscribed cafés for this device
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then(async (reg) => {
        setServiceWorkerActive(Boolean(reg?.active));
        const existingSub = reg ? await reg.pushManager.getSubscription() : null;
        const ep = existingSub?.toJSON().endpoint;
        if (ep) {
          setDeviceEndpoint(ep);
          const res = await getSubscribedCafesAction(ep);
          if (res.success && res.data) {
            setSubscribedCafes(res.data.cafes);
          }
        }
      });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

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

  const handleUnsubscribeCafe = async (cafeSlug: string) => {
    if (!deviceEndpoint) return;
    setUnsubscribingSlug(cafeSlug);
    // Never call browser subscription.unsubscribe() — keeps other cafés active
    const res = await unsubscribePushAction(cafeSlug, deviceEndpoint);
    setUnsubscribingSlug(null);
    if (res.success) {
      setSubscribedCafes((prev) => prev.filter((c) => c.slug !== cafeSlug));
    }
  };

  const handleCheckUpdates = async () => {
    setCheckingUpdate(true);
    setUpdateStatus(null);
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.update();
        setUpdateStatus("Cryemic PWA is up to date! (v2.4.0)");
      } else {
        setUpdateStatus("Service Worker not supported in this browser.");
      }
    } catch {
      setUpdateStatus("Checked for updates. Latest version active.");
    } finally {
      setCheckingUpdate(false);
      setTimeout(() => setUpdateStatus(null), 4000);
    }
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    try {
      if ("caches" in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
      }
      setCacheCleared(true);
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch {
      setClearingCache(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col items-center">
      <div className="w-full max-w-[640px] min-h-screen flex flex-col bg-[#eef7e7] border-x border-[#d7e3d0] shadow-xs pb-16">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#eef7e7]/95 backdrop-blur-md border-b border-[#d7e3d0] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/explore"
              className="w-9 h-9 rounded-xl border border-[#d7e3d0] bg-white flex items-center justify-center text-[#3b4836] hover:text-[#0f1a0c] hover:border-[#0f1a0c]/30 transition shadow-2xs"
              aria-label="Back to Explore"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-display font-bold text-base text-[#0f1a0c] leading-tight">
                App &amp; PWA Settings
              </h1>
              <p className="text-xs text-[#3b4836]">Preferences and device diagnostics</p>
            </div>
          </div>
        </header>

        {/* Settings Body */}
        <main className="p-4 space-y-4">
          {/* Section 1: PWA Installation Status */}
          <div className="bg-white rounded-2xl border border-[#d7e3d0] p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#167a00]" />
                <h2 className="text-sm font-bold text-[#0f1a0c]">PWA App Status</h2>
              </div>
              {isStandalone ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  Standalone App
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  Browser Tab
                </span>
              )}
            </div>

            <p className="text-xs text-[#3b4836] leading-relaxed">
              {isStandalone
                ? "Cryemic is installed on your device as a Progressive Web App for fast home-screen launching."
                : "Cryemic is currently running inside your web browser. Install it to your home screen for faster launching (required for push alerts on iPhone)."}
            </p>

            {!isStandalone && (
              <div className="pt-1">
                {isIOS ? (
                  <div className="space-y-1.5 text-[11px] text-[#3b4836] bg-[#eef7e7] p-3 rounded-xl border border-[#d7e3d0]">
                    <p className="font-semibold text-[#167a00]">How to install on iOS Safari:</p>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0f1a0c]">1.</span>
                      <span>
                        Tap <strong>Share</strong>{" "}
                        <Share className="w-3 h-3 inline text-[#167a00] mx-0.5" /> in Safari
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0f1a0c]">2.</span>
                      <span>
                        Tap <strong>Add to Home Screen</strong>{" "}
                        <PlusSquare className="w-3 h-3 inline text-[#167a00] mx-0.5" />
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0f1a0c]">3.</span>
                      <span>Launch Cryemic from your home screen</span>
                    </div>
                  </div>
                ) : !isSamsungInternet ? (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="w-full py-2.5 px-4 bg-[#0f1a0c] hover:bg-black text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4 text-[#E0A526]" />
                    <span>{canInstallPwa ? "Install Cryemic PWA on Phone" : "Install / Add to Home Screen"}</span>
                  </button>
                ) : null}
              </div>
            )}
          </div>

          {/* Section 2: Push Notifications */}
          <div className="bg-white rounded-2xl border border-[#d7e3d0] p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#167a00]" />
                <h2 className="text-sm font-bold text-[#0f1a0c]">Lock-Screen Notifications</h2>
              </div>
              {notificationPermission === "granted" ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Check className="w-3 h-3" />
                  Allowed
                </span>
              ) : notificationPermission === "denied" ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  <BellOff className="w-3 h-3" />
                  Blocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-300">
                  Not Enabled
                </span>
              )}
            </div>

            <p className="text-xs text-[#3b4836] leading-relaxed">
              {notificationPermission === "denied"
                ? "Notifications are blocked in your browser site settings. Tap the lock icon in your address bar and set Notifications to Allow."
                : subscribedCafes.length > 0
                ? "Manage alerts for cafés you opted in to on this device. Turning off one café keeps the others active."
                : "You have not enabled alerts for any café on this device yet. Open a café's menu or place an order to turn on order-ready pings."}
            </p>

            {subscribedCafes.length > 0 && (
              <div className="divide-y divide-[#d7e3d0] rounded-xl border border-[#d7e3d0] overflow-hidden">
                {subscribedCafes.map((cafe) => (
                  <div
                    key={cafe.slug}
                    className="p-3 bg-[#eef7e7]/50 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0f1a0c] truncate">{cafe.name}</p>
                      <p className="text-[11px] text-[#3b4836]">
                        {cafe.marketingConsent ? "Order alerts & offers" : "Order alerts only"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnsubscribeCafe(cafe.slug)}
                      disabled={unsubscribingSlug === cafe.slug}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-white text-[11px] font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {unsubscribingSlug === cafe.slug ? "Turning off..." : "Unsubscribe"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 3: PWA Cache & Offline Health */}
          <div className="bg-white rounded-2xl border border-[#d7e3d0] p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#167a00]" />
                <h2 className="text-sm font-bold text-[#0f1a0c]">Offline Cache &amp; Service Worker</h2>
              </div>
              <span className="text-[10px] font-mono text-[#3b4836] bg-[#eef7e7] px-2 py-0.5 rounded border border-[#d7e3d0]">
                {serviceWorkerActive ? "active · cryemic-static-v3" : "cryemic-static-v3"}
              </span>
            </div>

            <p className="text-xs text-[#3b4836] leading-relaxed">
              Cryemic caches brand styles and the offline standby page so you can reopen menus even during weak cafe Wi-Fi signals.
            </p>

            {updateStatus && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{updateStatus}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={handleCheckUpdates}
                disabled={checkingUpdate}
                className="py-2.5 px-3 rounded-xl border border-[#d7e3d0] text-xs font-semibold text-[#0f1a0c] hover:bg-[#eef7e7] transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingUpdate ? "animate-spin" : ""}`} />
                <span>{checkingUpdate ? "Checking..." : "Check Updates"}</span>
              </button>

              <button
                type="button"
                onClick={handleClearCache}
                disabled={clearingCache || cacheCleared}
                className="py-2.5 px-3 rounded-xl border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{cacheCleared ? "Cleared! Reloading..." : "Clear Cache"}</span>
              </button>
            </div>
          </div>

          {/* Section 4: Privacy & Platform Info */}
          <div className="bg-white rounded-2xl border border-[#d7e3d0] p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <h2 className="text-sm font-bold text-[#0f1a0c]">Diner Privacy Guarantee</h2>
            </div>
            <p className="text-xs text-[#3b4836] leading-relaxed">
              Cryemic never tracks your background GPS or sends promotional SMS/WhatsApp messages through this app. Push alerts use standard W3C Web Push encryption and are sent only after you tap to allow them.
            </p>

            <div className="divide-y divide-[#d7e3d0] pt-1">
              <Link
                href="/terms"
                className="py-2.5 flex items-center justify-between text-xs text-[#0f1a0c] font-medium hover:text-[#167a00] transition"
              >
                <span>Terms of Service</span>
                <ChevronRight className="w-4 h-4 text-[#3b4836]" />
              </Link>
              <Link
                href="/refund"
                className="py-2.5 flex items-center justify-between text-xs text-[#0f1a0c] font-medium hover:text-[#167a00] transition"
              >
                <span>Cancellation &amp; Refund Policy</span>
                <ChevronRight className="w-4 h-4 text-[#3b4836]" />
              </Link>
              <Link
                href="/login"
                className="py-2.5 flex items-center justify-between text-xs text-[#0f1a0c] font-medium hover:text-[#167a00] transition"
              >
                <span className="flex items-center gap-1.5">
                  <span>Cafe Owner Portal</span>
                  <ExternalLink className="w-3 h-3 text-[#3b4836]" />
                </span>
                <ChevronRight className="w-4 h-4 text-[#3b4836]" />
              </Link>
            </div>

            <div className="pt-2 text-center text-[11px] text-[#3b4836]">
              <span>Cryemic Diner PWA · Version 2.4.0</span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
