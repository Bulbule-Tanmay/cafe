"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Megaphone,
  Tag,
  Users,
  Send,
  MousePointerClick,
  CheckCircle2,
  Plus,
  Trash2,
  Bell,
  TrendingUp,
  Printer,
  RotateCcw,
  ShoppingBag,
  IndianRupee,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { formatINR } from "@/lib/money";
import { CampaignDialog } from "./campaign-dialog";
import { CouponDialog } from "./coupon-dialog";
import {
  toggleCouponAction,
  deleteCouponAction,
  sendTestNotificationAction,
  registerStaffTestDeviceAction,
  retryCampaignAction,
} from "../actions";
import { urlBase64ToUint8Array, isSameApplicationServerKey } from "./push-opt-in-banner";
import type { MarketingData } from "../queries";

interface MarketingDashboardProps {
  slug: string;
  data: MarketingData;
}

export function MarketingDashboard({ slug, data }: MarketingDashboardProps) {
  const [activeTab, setActiveTab] = useState<"campaigns" | "coupons">("campaigns");
  const [isCampaignDialogOpen, setIsCampaignDialogOpen] = useState(false);
  const [isCouponDialogOpen, setIsCouponDialogOpen] = useState(false);
  const [testSending, setTestSending] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [deviceSubscribing, setDeviceSubscribing] = useState(false);
  const [retryingCampaignId, setRetryingCampaignId] = useState<string | null>(null);

  const { analytics, campaigns, coupons } = data;

  const handleRetryCampaign = async (campaignId: string) => {
    setRetryingCampaignId(campaignId);
    setTestResult(null);
    try {
      const res = await retryCampaignAction(slug, campaignId);
      if (res.success) {
        setTestResult(`Retried ${res.data?.retriedCount || 0} failed recipients.`);
      } else {
        setTestResult(`Error: ${res.error || "Retry failed"}`);
      }
    } catch (e) {
      setTestResult(`Error: ${e instanceof Error ? e.message : "Retry failed"}`);
    } finally {
      setRetryingCampaignId(null);
    }
  };

  const handleSubscribeThisDevice = async () => {
    setDeviceSubscribing(true);
    setTestResult(null);
    try {
      if (typeof window === "undefined" || !("Notification" in window) || !("serviceWorker" in navigator)) {
        throw new Error("Push notifications are not supported on this browser.");
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Notification permission was denied. Please allow notifications in your browser address bar.");
      }

      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error("VAPID public key is not configured in environment.");
      }

      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;

      let subscription: PushSubscription;
      const keyArray = urlBase64ToUint8Array(vapidKey);

      try {
        const existingSub = await reg.pushManager.getSubscription();
        if (existingSub && isSameApplicationServerKey(existingSub, vapidKey)) {
          subscription = existingSub;
        } else {
          if (existingSub) {
            try {
              await existingSub.unsubscribe();
            } catch {
              // ignore unsubscribe errors
            }
          }
          subscription = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: keyArray,
          });
        }
      } catch (subErr: unknown) {
        const subMsg = subErr instanceof Error ? subErr.message : String(subErr);
        if (subMsg.includes("push service error")) {
          // Self-heal: clear stale service worker registrations and retry
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const r of regs) {
            try {
              await r.unregister();
            } catch {
              // ignore
            }
          }
          await new Promise((resolve) => setTimeout(resolve, 300));
          await navigator.serviceWorker.register("/sw.js");
          const freshReg = await navigator.serviceWorker.ready;
          subscription = await freshReg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: keyArray,
          });
        } else {
          throw subErr;
        }
      }

      const jsonSub = subscription.toJSON();
      if (!jsonSub.endpoint || !jsonSub.keys?.p256dh || !jsonSub.keys?.auth) {
        throw new Error("Browser returned an incomplete push subscription.");
      }

      const res = await registerStaffTestDeviceAction(slug, {
        endpoint: jsonSub.endpoint,
        p256dh: jsonSub.keys.p256dh,
        auth: jsonSub.keys.auth,
        user_agent: navigator.userAgent,
      });

      if (!res.success) {
        throw new Error(res.error || "Failed to record subscription.");
      }

      localStorage.setItem(`push_vapid_key_${slug}`, vapidKey);
      localStorage.setItem(`push_subscribed_${slug}`, "true");
      setTestResult("This device has been registered! Click 'Test Push Notification' to send a test.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to register this device.";
      let friendlyMsg = msg;
      if (msg.includes("push service error")) {
        const isBrave =
          typeof window !== "undefined" &&
          (Boolean((navigator as unknown as { brave?: { isBrave?: () => Promise<boolean> } }).brave) ||
            Boolean((window as unknown as { chrome?: { brave?: unknown } }).chrome?.brave));

        if (isBrave) {
          friendlyMsg =
            "Brave blocks push notifications by default. Please go to brave://settings/privacy, enable 'Use Google services for push messaging', and reload this page.";
        } else {
          friendlyMsg =
            "Push service error: The browser push service could not be reached. If you are in Incognito/Private mode, please use a standard window. If on Chrome/Edge, reset site permissions in the address bar (tune/lock icon) and refresh.";
        }
      }
      setTestResult(`Error: ${friendlyMsg}`);
    } finally {
      setDeviceSubscribing(false);
    }
  };

  const handleSendTestPush = async () => {
    setTestSending(true);
    setTestResult(null);
    try {
      let currentEndpoint: string | undefined = undefined;
      if (typeof window !== "undefined" && "serviceWorker" in navigator && "Notification" in window) {
        if (Notification.permission === "granted") {
          try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.getSubscription();
            if (sub?.endpoint) {
              currentEndpoint = sub.endpoint;
            }
          } catch {
            // fallback
          }
        }
      }

      if (!currentEndpoint) {
        setTestResult("Error: Click 'Enable on this device' first so the test goes only to your device.");
        return;
      }

      const res = await sendTestNotificationAction(
        slug,
        "Special Offer from Cryemic",
        "This is a live test of your Web Push notification system!",
        undefined,
        undefined,
        currentEndpoint
      );

      if (res.success) {
        setTestResult(
          currentEndpoint
            ? "Test notification sent to this device! Check your notification tray."
            : "Test notification sent successfully to active subscriber!"
        );
      } else {
        setTestResult(`Error: ${res.error}`);
      }
    } catch (err) {
      setTestResult(err instanceof Error ? err.message : "Failed to send test");
    } finally {
      setTestSending(false);
      setTimeout(() => setTestResult(null), 8000);
    }
  };

  const handleToggleCoupon = async (id: string, currentState: boolean) => {
    await toggleCouponAction(slug, id, !currentState);
  };

  const handleDeleteCoupon = async (id: string, code: string) => {
    if (!window.confirm(`Are you sure you want to delete coupon "${code}"?`)) return;
    await deleteCouponAction(slug, id);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-primary" />
            Marketing &amp; Promotions
          </h1>
          <p className="text-xs text-muted">
            Engage diners with Web Push notifications, seasonal discounts, and automated promo codes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/${slug}/dashboard/marketing/tent`} target="_blank">
            <Button
              size="sm"
              variant="outline"
              className="flex items-center gap-1.5"
              title="Print table tents & counter stickers for customer subscriber growth"
            >
              <Printer className="w-3.5 h-3.5 text-primary" />
              <span>Get Offers QR (Table Tent)</span>
            </Button>
          </Link>

          <Button
            size="sm"
            variant="outline"
            onClick={handleSubscribeThisDevice}
            disabled={deviceSubscribing}
            className="flex items-center gap-1.5"
            title="Subscribe this device to test push notifications"
          >
            <Bell className="w-3.5 h-3.5 text-primary" />
            <span>{deviceSubscribing ? "Registering..." : "Enable on this device"}</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleSendTestPush}
            disabled={testSending || analytics.activeSubscribers === 0}
            className="flex items-center gap-1.5"
            title={analytics.activeSubscribers === 0 ? "Enable on this device or opt in on customer page first" : "Send test notification"}
          >
            <Send className="w-3.5 h-3.5 text-primary" />
            <span>{testSending ? "Sending..." : "Test Push Notification"}</span>
          </Button>

          {activeTab === "campaigns" ? (
            <Button
              size="sm"
              onClick={() => setIsCampaignDialogOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Campaign</span>
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => setIsCouponDialogOpen(true)}
              className="flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Coupon</span>
            </Button>
          )}
        </div>
      </div>

      {testResult && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            testResult.startsWith("Error")
              ? "bg-rose-500/10 border-rose-500/20 text-rose-600"
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
          }`}
        >
          {testResult}
        </div>
      )}

      {/* Analytics Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="border-line shadow-xs">
          <CardContent className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-muted text-[11px]">
              <span>Subscribers</span>
              <Users className="w-3.5 h-3.5 text-primary" />
            </div>
            <p className="text-xl font-bold text-ink">{analytics.activeSubscribers}</p>
            <p className="text-[10px] text-muted">
              {analytics.offerSubscribers} opted in for offers
            </p>
          </CardContent>
        </Card>

        <Card className="border-line shadow-xs">
          <CardContent className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-muted text-[11px]">
              <span>Accepted</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <p className="text-xl font-bold text-ink">{analytics.totalDelivered}</p>
            <p className="text-[10px] text-emerald-600 font-medium">
              {analytics.deliveryRatePercent}% accepted by push service
            </p>
          </CardContent>
        </Card>

        <Card className="border-line shadow-xs">
          <CardContent className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-muted text-[11px]">
              <span>Clicks</span>
              <MousePointerClick className="w-3.5 h-3.5 text-primary" />
            </div>
            <p className="text-xl font-bold text-ink">{analytics.totalClicks}</p>
            <p className="text-[10px] text-muted">Diner interactions</p>
          </CardContent>
        </Card>

        <Card className="border-line shadow-xs bg-emerald-500/5 border-emerald-500/20">
          <CardContent className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-emerald-700 text-[11px] font-semibold">
              <span>Orders Placed</span>
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <p className="text-xl font-bold text-emerald-800">{analytics.totalOrdersAttributed}</p>
            <p className="text-[10px] text-emerald-700/80">Via push promotions</p>
          </CardContent>
        </Card>

        <Card className="border-line shadow-xs bg-primary/5 border-primary/20">
          <CardContent className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-primary text-[11px] font-semibold">
              <span>Push Revenue</span>
              <IndianRupee className="w-3.5 h-3.5 text-primary" />
            </div>
            <p className="text-base font-bold text-primary">{formatINR(analytics.totalRevenueAttributed)}</p>
            <p className="text-[10px] text-primary/80">Attributed within 24h</p>
          </CardContent>
        </Card>

        <Card className="border-line shadow-xs">
          <CardContent className="p-3.5 space-y-1">
            <div className="flex items-center justify-between text-muted text-[11px]">
              <span>Coupons Used</span>
              <Tag className="w-3.5 h-3.5 text-primary" />
            </div>
            <p className="text-xl font-bold text-ink">{analytics.totalCouponsRedeemed}</p>
            <p className="text-[10px] text-muted">{formatINR(analytics.discountedRevenue)} disc.</p>
          </CardContent>
        </Card>
      </div>

      {/* Push Opt-In Funnel Strip */}
      <Card className="border-line shadow-xs">
        <CardContent className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-primary shrink-0" />
            <div>
              <span className="font-bold text-ink">Push Opt-In Rate: </span>
              <span className="font-bold text-primary">
                {analytics.optInFunnel.optInRatePercent}%
              </span>
              <span className="text-[11px] text-muted ml-1.5">
                ({analytics.optInFunnel.saved} saved / {analytics.optInFunnel.cardShown} shown)
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted">
            <span>Tapped: <strong className="text-ink">{analytics.optInFunnel.buttonTapped}</strong></span>
            <span>Granted: <strong className="text-emerald-700">{analytics.optInFunnel.granted}</strong></span>
            <span>Denied: <strong className="text-rose-700">{analytics.optInFunnel.denied}</strong></span>
            <span>Saved: <strong className="text-primary">{analytics.optInFunnel.saved}</strong></span>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-line pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("campaigns")}
          className={`px-3.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === "campaigns"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-surface"
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>Push Campaigns ({campaigns.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={`px-3.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
            activeTab === "coupons"
              ? "bg-primary text-white"
              : "text-muted hover:text-ink hover:bg-surface"
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Offers &amp; Coupons ({coupons.length})</span>
        </button>
      </div>

      {/* TAB 1: CAMPAIGNS */}
      {activeTab === "campaigns" && (
        <Card className="border-line shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Broadcast Campaigns</CardTitle>
            <CardDescription className="text-xs">
              Push notifications submitted to browser push services (counted when accepted, not guaranteed device receipt).
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {campaigns.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Send className="w-8 h-8 text-muted mx-auto" />
                <p className="text-sm font-semibold text-ink">No campaigns created yet</p>
                <p className="text-xs text-muted max-w-sm mx-auto">
                  Create your first push campaign to announce weekend discounts, seasonal menu specials, or happy hours.
                </p>
                <Button
                  size="sm"
                  onClick={() => setIsCampaignDialogOpen(true)}
                  className="mt-2"
                >
                  Create Campaign
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface/50 text-muted border-b border-line font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Title &amp; Message</th>
                      <th className="px-4 py-2.5">Audience</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Sent</th>
                      <th className="px-4 py-2.5">Accepted by push service</th>
                      <th className="px-4 py-2.5">Clicks</th>
                      <th className="px-4 py-2.5">Orders</th>
                      <th className="px-4 py-2.5">Revenue</th>
                      <th className="px-4 py-2.5">Date &amp; Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {campaigns.map((c) => (
                      <tr key={c.id} className="hover:bg-surface/40 transition-colors">
                        <td className="px-4 py-3 max-w-xs">
                          <p className="font-semibold text-ink">{c.title}</p>
                          <p className="text-[11px] text-muted line-clamp-1">{c.message}</p>
                        </td>
                        <td className="px-4 py-3 capitalize text-muted">{c.audience.replace("_", " ")}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              c.status === "sent"
                                ? "outline"
                                : c.status === "scheduled" || c.status === "queued"
                                ? "secondary"
                                : c.status === "failed"
                                ? "danger"
                                : "outline"
                            }
                            className={`text-[10px] ${
                              c.status === "sent"
                                ? "text-emerald-600 border-emerald-500/30"
                                : c.status === "scheduled" || c.status === "queued"
                                ? "text-primary border-primary/30"
                                : c.status === "failed"
                                ? "text-rose-600 border-rose-500/30"
                                : ""
                            }`}
                          >
                            {c.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono">{c.recipients_count}</td>
                        <td className="px-4 py-3 font-mono text-emerald-600">{c.delivered_count}</td>
                        <td className="px-4 py-3 font-mono">{c.clicks_count}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                          {c.orders_count || 0}
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-primary">
                          {formatINR(c.revenue_attributed || 0)}
                        </td>
                        <td className="px-4 py-3 text-muted text-[11px]">
                          <div>
                            {new Date(c.created_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                          {(c.status === "failed" || c.failed_count > 0) && (
                            <button
                              type="button"
                              onClick={() => handleRetryCampaign(c.id)}
                              disabled={retryingCampaignId === c.id}
                              className="mt-1 text-[10px] font-semibold text-primary hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              {retryingCampaignId === c.id ? (
                                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                              ) : (
                                <RotateCcw className="w-2.5 h-2.5" />
                              )}
                              <span>Retry {c.failed_count} Failed</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* TAB 2: OFFERS & COUPONS */}
      {activeTab === "coupons" && (
        <Card className="border-line shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Offers &amp; Coupon Codes</CardTitle>
            <CardDescription className="text-xs">
              Discounts are automatically calculated before statutory GST with transparent receipt lines.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {coupons.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <Tag className="w-8 h-8 text-muted mx-auto" />
                <p className="text-sm font-semibold text-ink">No coupons created yet</p>
                <p className="text-xs text-muted max-w-sm mx-auto">
                  Create discount coupons for diners to enter at checkout or auto-apply to eligible tables.
                </p>
                <Button
                  size="sm"
                  onClick={() => setIsCouponDialogOpen(true)}
                  className="mt-2"
                >
                  Create Coupon
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-surface/50 text-muted border-b border-line font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Code</th>
                      <th className="px-4 py-2.5">Discount</th>
                      <th className="px-4 py-2.5">Min Order</th>
                      <th className="px-4 py-2.5">Max Cap</th>
                      <th className="px-4 py-2.5">Redemptions</th>
                      <th className="px-4 py-2.5">Auto-apply</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {coupons.map((c) => (
                      <tr key={c.id} className="hover:bg-surface/40 transition-colors">
                        <td className="px-4 py-3">
                          <span className="font-mono font-bold text-xs bg-surface px-2 py-0.5 rounded border border-line text-ink">
                            {c.code}
                          </span>
                          {c.title && <p className="text-[11px] text-muted mt-0.5">{c.title}</p>}
                        </td>
                        <td className="px-4 py-3 font-semibold text-primary">
                          {c.type === "percentage" ? `${c.value}% OFF` : `₹${c.value} FLAT`}
                        </td>
                        <td className="px-4 py-3 font-mono">{formatINR(c.min_order_amount)}</td>
                        <td className="px-4 py-3 font-mono">
                          {c.max_discount_cap ? formatINR(c.max_discount_cap) : "—"}
                        </td>
                        <td className="px-4 py-3 font-mono">
                          {c.redemptions_count || 0}
                          {c.usage_limit ? ` / ${c.usage_limit}` : ""}
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {c.auto_apply ? "Yes" : "Code Only"}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(c.id, c.is_active)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition ${
                              c.is_active
                                ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                                : "bg-zinc-500/10 text-zinc-500 border-zinc-500/30"
                            }`}
                          >
                            {c.is_active ? "Active" : "Paused"}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c.id, c.code)}
                            className="p-1 text-muted hover:text-rose-500 transition-colors"
                            title="Delete coupon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Campaign Dialog Modal */}
      <CampaignDialog
        slug={slug}
        isOpen={isCampaignDialogOpen}
        onClose={() => setIsCampaignDialogOpen(false)}
        subscriberCount={analytics.activeSubscribers}
      />

      {/* Coupon Dialog Modal */}
      <CouponDialog
        slug={slug}
        isOpen={isCouponDialogOpen}
        onClose={() => setIsCouponDialogOpen(false)}
      />
    </div>
  );
}
