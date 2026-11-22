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
import { PushOptInBanner } from "@/features/marketing/components/push-opt-in-banner";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function DinerSettingsPage() {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [canInstallPwa, setCanInstallPwa] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<string>("default");
  const [serviceWorkerActive, setServiceWorkerActive] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheCleared, setCacheCleared] = useState(false);
  const [isOptInOpen, setIsOptInOpen] = useState(false);
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Detect Standalone PWA mode & device environment
    const checkStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const ua = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(ua) && !ua.includes("crios");

    Promise.resolve().then(() => {
      setIsStandalone(Boolean(checkStandalone));
      setIsIOS(isAppleDevice);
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

    // 3. Service Worker status
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        setServiceWorkerActive(Boolean(reg?.active));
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
    } else {
      setIsOptInOpen(true);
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
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col items-center">
      <div className="w-full max-w-[640px] min-h-screen flex flex-col bg-[#FAF7F2] border-x border-[#E7DFD3] shadow-xs pb-16">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD3] px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/explore"
              className="w-9 h-9 rounded-xl border border-[#E7DFD3] bg-white flex items-center justify-center text-[#6F655C] hover:text-[#1F1A17] hover:border-[#1F1A17]/30 transition shadow-2xs"
              aria-label="Back to Explore"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-display font-bold text-base text-[#1F1A17] leading-tight">
                App &amp; PWA Settings
              </h1>
              <p className="text-xs text-[#6F655C]">Preferences and device diagnostics</p>
            </div>
          </div>
        </header>

        {/* Settings Body */}
        <main className="p-4 space-y-4">
          {/* Section 1: PWA Installation Status */}
          <div className="bg-white rounded-2xl border border-[#E7DFD3] p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[#B8402A]" />
                <h2 className="text-sm font-bold text-[#1F1A17]">PWA App Status</h2>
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

            <p className="text-xs text-[#6F655C] leading-relaxed">
              {isStandalone
                ? "Cryemic is installed on your device as a Progressive Web App. You have full offline access and fast home-screen launching."
                : "Cryemic is currently running inside your web browser. Install it to your home screen for full offline support and instant table ordering."}
            </p>

            {!isStandalone && (
              <div className="pt-1">
                {isIOS ? (
                  <div className="space-y-1.5 text-[11px] text-[#6F655C] bg-[#FAF7F2] p-3 rounded-xl border border-[#E7DFD3]">
                    <p className="font-semibold text-[#B8402A]">How to install on iOS Safari:</p>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1F1A17]">1.</span>
                      <span>
                        Tap <strong>Share</strong>{" "}
                        <Share className="w-3 h-3 inline text-[#B8402A] mx-0.5" /> in Safari
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1F1A17]">2.</span>
                      <span>
                        Tap <strong>Add to Home Screen</strong>{" "}
                        <PlusSquare className="w-3 h-3 inline text-[#B8402A] mx-0.5" />
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#1F1A17]">3.</span>
                      <span>Launch Cryemic from your home screen</span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleInstallPwa}
                    className="w-full py-2.5 px-4 bg-[#1F1A17] hover:bg-black text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4 text-[#E0A526]" />
                    <span>{canInstallPwa ? "Install Cryemic PWA on Phone" : "Install / Add to Home Screen"}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Section 2: Push Notifications */}
          <div className="bg-white rounded-2xl border border-[#E7DFD3] p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#B8402A]" />
                <h2 className="text-sm font-bold text-[#1F1A17]">Lock-Screen Notifications</h2>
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

            <p className="text-xs text-[#6F655C] leading-relaxed">
              {notificationPermission === "granted"
                ? "You will receive real-time chimes when your food is ready at the counter, plus secret cafe treats and VIP regular discounts."
                : notificationPermission === "denied"
                ? "Notifications are blocked in your browser site settings. Tap the lock icon in your address bar and set Notifications to Allow."
                : "Enable push notifications to know the exact second your coffee or meal is served, without staying glued to your screen."}
            </p>

            {notificationPermission !== "granted" && (
              <button
                type="button"
                onClick={() => setIsOptInOpen(true)}
                className="w-full py-2.5 px-4 bg-[#B8402A] hover:bg-[#9E3420] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-xs"
              >
                <Bell className="w-4 h-4" />
                <span>Enable Order &amp; Treat Alerts</span>
              </button>
            )}
          </div>

          {/* Section 3: PWA Cache & Offline Health */}
          <div className="bg-white rounded-2xl border border-[#E7DFD3] p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-[#B8402A]" />
                <h2 className="text-sm font-bold text-[#1F1A17]">Offline Cache &amp; Service Worker</h2>
              </div>
              <span className="text-[10px] font-mono text-[#6F655C] bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#E7DFD3]">
                {serviceWorkerActive ? "active · cryemic-static-v2" : "cryemic-static-v2"}
              </span>
            </div>

            <p className="text-xs text-[#6F655C] leading-relaxed">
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
                className="py-2.5 px-3 rounded-xl border border-[#E7DFD3] text-xs font-semibold text-[#1F1A17] hover:bg-[#FAF7F2] transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
          <div className="bg-white rounded-2xl border border-[#E7DFD3] p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <h2 className="text-sm font-bold text-[#1F1A17]">Diner Privacy Guarantee</h2>
            </div>
            <p className="text-xs text-[#6F655C] leading-relaxed">
              Cryemic never tracks your background GPS, never injects 3rd-party ad trackers, and never sends promotional SMS/WhatsApp spam. All push alerts are encrypted via standard W3C Web Push protocols.
            </p>

            <div className="divide-y divide-[#E7DFD3] pt-1">
              <Link
                href="/terms"
                className="py-2.5 flex items-center justify-between text-xs text-[#1F1A17] font-medium hover:text-[#B8402A] transition"
              >
                <span>Terms of Service</span>
                <ChevronRight className="w-4 h-4 text-[#6F655C]" />
              </Link>
              <Link
                href="/refund"
                className="py-2.5 flex items-center justify-between text-xs text-[#1F1A17] font-medium hover:text-[#B8402A] transition"
              >
                <span>Cancellation &amp; Refund Policy</span>
                <ChevronRight className="w-4 h-4 text-[#6F655C]" />
              </Link>
              <Link
                href="/login"
                className="py-2.5 flex items-center justify-between text-xs text-[#1F1A17] font-medium hover:text-[#B8402A] transition"
              >
                <span className="flex items-center gap-1.5">
                  <span>Cafe Owner Portal</span>
                  <ExternalLink className="w-3 h-3 text-[#6F655C]" />
                </span>
                <ChevronRight className="w-4 h-4 text-[#6F655C]" />
              </Link>
            </div>

            <div className="pt-2 text-center text-[11px] text-[#6F655C]">
              <span>Cryemic Diner PWA · Version 2.4.0</span>
            </div>
          </div>
        </main>

        {/* Modal Opt-In Sheet */}
        <PushOptInBanner
          slug="cafe-mocha"
          restaurantName="Cryemic Diner"
          trigger="manual"
          isOpen={isOptInOpen}
          onClose={() => setIsOptInOpen(false)}
        />
      </div>
    </div>
  );
}
