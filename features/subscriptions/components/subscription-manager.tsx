"use client";

import React, { useState, useRef, useEffect } from "react";
import Script from "next/script";
import { formatINR } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import {
  RestaurantSubscriptionView,
  PlatformInvoiceRecord,
} from "../types";
import {
  createSubscriptionAction,
  verifySubscriptionPaymentAction,
  syncSubscriptionStatusAction,
  cancelSubscriptionAction,
  resumeSubscriptionAction,
  CheckoutSubscriptionData,
} from "../actions";
import {
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Zap,
  Clock,
  RefreshCw,
} from "lucide-react";

interface RazorpayOptions {
  key: string;
  subscription_id: string;
  name: string;
  description: string;
  handler: (response: {
    razorpay_payment_id: string;
    razorpay_subscription_id: string;
    razorpay_signature: string;
  }) => void;
  prefill: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme: {
    color: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

interface SubscriptionManagerProps {
  data: RestaurantSubscriptionView;
}

export function SubscriptionManager({ data }: SubscriptionManagerProps) {
  const { restaurant, subscription, invoices, entitlement } = data;

  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isRazorpayLoaded, setIsRazorpayLoaded] = useState(false);

  // Slow Mode & Anti-Double-Click Lock
  const isSubscribingRef = useRef(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  // Cooldown countdown effect
  useEffect(() => {
    if (cooldownSeconds <= 0) {
      isSubscribingRef.current = false;
      return;
    }
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          isSubscribingRef.current = false;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  // Status badge helper
  const renderStatusBadge = () => {
    switch (restaurant.plan_status) {
      case "active":
        return <Badge variant="success">Active Subscription</Badge>;
      case "pending":
        return <Badge variant="warning">Pending Activation</Badge>;
      case "past_due":
        return <Badge variant="danger">Grace Period (Past Due)</Badge>;
      case "expired":
        return <Badge variant="danger">Expired</Badge>;
      case "suspended":
        return <Badge variant="secondary">Suspended</Badge>;
    }
  };

  // Trigger Razorpay Checkout Modal with Slow Mode (Anti-Double-Click Protection)
  const handleSubscribe = async (planCode: string = "starter") => {
    // If slow mode lock is active, drop duplicate clicks immediately
    if (isSubscribingRef.current || cooldownSeconds > 0 || isLoading) {
      return;
    }

    isSubscribingRef.current = true;
    setCooldownSeconds(10); // 10-second slow mode timer
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await createSubscriptionAction(restaurant.slug, planCode);
      if (!res.success || !res.data) {
        setIsLoading(false);
        setErrorMessage(res.error || "Failed to initialize payment gateway.");
        return;
      }

      const checkoutData: CheckoutSubscriptionData = res.data;

      // Open Razorpay Standard Checkout
      if (typeof window !== "undefined" && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: checkoutData.keyId,
          subscription_id: checkoutData.subscriptionId,
          name: "Cryemic",
          description: `${checkoutData.planName} (₹499/mo)`,
          prefill: {
            name: checkoutData.restaurantName,
            email: checkoutData.customerEmail,
            contact: checkoutData.customerPhone,
          },
          theme: {
            color: "#E11D48",
          },
          handler: async (response) => {
            setIsLoading(true);
            setSuccessMessage("Verifying payment and activating your subscription...");
            try {
              const verifyRes = await verifySubscriptionPaymentAction(restaurant.slug, response);
              if (verifyRes.success) {
                setSuccessMessage(
                  "Payment verified! Your subscription is now active. Refreshing your dashboard..."
                );
              } else {
                setSuccessMessage(
                  "Payment received! Activation is being finalized by webhook."
                );
              }
            } catch (err: unknown) {
              const notice = err instanceof Error ? err.message : "Payment received";
              console.warn("Client verification notice:", notice);
              setSuccessMessage("Payment received! Activating via webhook.");
            }
            setTimeout(() => {
              window.location.reload();
            }, 1800);
          },
          modal: {
            ondismiss: () => {
              setIsLoading(false);
            },
          },
        });

        rzp.open();
      } else {
        setIsLoading(false);
        setErrorMessage("Razorpay payment gateway failed to load. Please refresh and try again.");
      }
    } catch (err: unknown) {
      setIsLoading(false);
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred while launching payment."
      );
    }
  };

  // Manually check / synchronize payment status with Razorpay
  const handleSyncStatus = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const res = await syncSubscriptionStatusAction(restaurant.slug);
      setIsSyncing(false);

      if (res.success) {
        if (res.data?.activated) {
          setSuccessMessage(res.data.message || "Payment verified! Your restaurant is now active.");
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        } else {
          setSuccessMessage(res.data?.message || "Status synced successfully with Razorpay.");
        }
      } else {
        setErrorMessage(res.error || "Failed to synchronize status with Razorpay.");
      }
    } catch (err: unknown) {
      setIsSyncing(false);
      setErrorMessage(err instanceof Error ? err.message : "Synchronization request failed.");
    }
  };

  // Cancel subscription at cycle end
  const handleCancelSubscription = async () => {
    if (
      !confirm(
        "Are you sure you want to cancel auto-renewal? Your restaurant will remain active until the end of your billing cycle."
      )
    ) {
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    const res = await cancelSubscriptionAction(restaurant.slug);
    setIsLoading(false);

    if (res.success) {
      setSuccessMessage("Auto-renewal cancelled. Your account remains active until period end.");
      window.location.reload();
    } else {
      setErrorMessage(res.error || "Failed to cancel subscription.");
    }
  };

  // Resume cancelled subscription
  const handleResumeSubscription = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    const res = await resumeSubscriptionAction(restaurant.slug);
    setIsLoading(false);

    if (res.success) {
      setSuccessMessage("Subscription resumed! Auto-renewal is now active.");
      window.location.reload();
    } else {
      setErrorMessage(res.error || "Failed to resume subscription.");
    }
  };

  return (
    <>
      {/* Razorpay Standard Checkout Script */}
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setIsRazorpayLoaded(true)}
      />

      <div className="space-y-6 max-w-5xl">
        {/* Alerts */}
        {errorMessage && (
          <div className="p-4 rounded-[10px] bg-danger/10 border border-danger/20 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-danger font-medium">{errorMessage}</p>
                <p className="text-xs text-danger/80 mt-1">
                  If you have already completed payment on Razorpay, click &ldquo;Check / Sync Payment Status&rdquo; below.
                </p>
              </div>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-xs text-danger/80 hover:text-danger underline shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {successMessage && (
          <div className="p-4 rounded-[10px] bg-success/10 border border-success/20 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
            <p className="text-sm text-success font-medium">{successMessage}</p>
          </div>
        )}

        {/* Slow Mode Indicator */}
        {cooldownSeconds > 0 && (
          <div className="p-3 rounded-[8px] bg-primary/10 border border-primary/20 flex items-center justify-between gap-2 text-xs text-primary font-medium">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 animate-pulse shrink-0" />
              <span>Slow mode active: Anti-double-click protection is enabled.</span>
            </div>
            <span className="font-semibold tabular-nums">Please wait {cooldownSeconds}s</span>
          </div>
        )}

        {/* Lock Warning Banner if Pending or Expired */}
        {entitlement.warningMessage && (
          <div className="p-5 rounded-[12px] bg-warning/10 border border-warning/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-warning shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-ink">Action Required: Subscribe to Go Live</h3>
                <p className="text-xs text-muted mt-0.5">{entitlement.warningMessage}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() => handleSubscribe("starter")}
                disabled={isLoading || cooldownSeconds > 0 || !isRazorpayLoaded}
                className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-[8px] hover:bg-primary-hover transition-colors shrink-0 flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {cooldownSeconds > 0
                    ? `Please wait (${cooldownSeconds}s)`
                    : isLoading
                    ? "Opening..."
                    : "Subscribe Now • ₹499/mo"}
                </span>
              </button>

              <button
                onClick={handleSyncStatus}
                disabled={isSyncing}
                title="Check Razorpay for completed payment"
                className="px-3 py-2 border border-line bg-surface hover:bg-bg text-ink text-xs font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                <span>{isSyncing ? "Checking..." : "Sync Status"}</span>
              </button>
            </div>
          </div>
        )}

        {/* Current Plan Overview Card */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">Cryemic Starter Plan</CardTitle>
                  {renderStatusBadge()}
                </div>
                <CardDescription className="mt-1">
                  Monthly recurring autopay via Razorpay with 18% GST breakdown.
                </CardDescription>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-2xl font-bold font-display text-ink">₹499</span>
                <span className="text-xs text-muted font-normal"> / month (GST incl.)</span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0 pt-4 border-t border-line/60">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-[8px] bg-bg border border-line/50">
                <span className="text-muted block text-[11px] font-medium">Active Status</span>
                <span className="font-semibold text-ink text-sm mt-0.5 capitalize block">
                  {restaurant.plan_status.replace("_", " ")}
                </span>
              </div>

              <div className="p-3 rounded-[8px] bg-bg border border-line/50">
                <span className="text-muted block text-[11px] font-medium">Valid Until / Next Billing</span>
                <span className="font-semibold text-ink text-sm mt-0.5 block tabular-nums">
                  {restaurant.active_until
                    ? new Date(restaurant.active_until).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Not Activated Yet"}
                </span>
              </div>

              <div className="p-3 rounded-[8px] bg-bg border border-line/50">
                <span className="text-muted block text-[11px] font-medium">Auto-Renewal</span>
                <span className="font-semibold text-ink text-sm mt-0.5 block">
                  {subscription?.cancel_at_period_end ? (
                    <span className="text-warning">Cancels at cycle end</span>
                  ) : restaurant.plan_status === "active" ? (
                    <span className="text-success">Active Auto-Renew</span>
                  ) : (
                    <span className="text-muted">Inactive</span>
                  )}
                </span>
              </div>
            </div>

            {/* Subscription Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {restaurant.plan_status === "pending" || restaurant.plan_status === "expired" ? (
                <>
                  <button
                    onClick={() => handleSubscribe("starter")}
                    disabled={isLoading || cooldownSeconds > 0 || !isRazorpayLoaded}
                    className="px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-[8px] hover:bg-primary-hover transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60 shadow-sm"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>
                      {cooldownSeconds > 0
                        ? `Please wait (${cooldownSeconds}s)`
                        : isLoading
                        ? "Opening Checkout..."
                        : "Activate Starter Subscription (₹499/mo)"}
                    </span>
                  </button>

                  <button
                    onClick={handleSyncStatus}
                    disabled={isSyncing}
                    className="px-4 py-2.5 border border-line bg-surface hover:bg-bg text-ink text-sm font-medium rounded-[8px] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin" : ""}`} />
                    <span>{isSyncing ? "Checking Razorpay..." : "Check / Sync Payment Status"}</span>
                  </button>
                </>
              ) : null}

              {subscription && subscription.cancel_at_period_end ? (
                <button
                  onClick={handleResumeSubscription}
                  disabled={isLoading}
                  className="px-4 py-2 border border-line bg-surface text-ink text-xs font-semibold rounded-[8px] hover:bg-bg transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Resume Auto-Renewal</span>
                </button>
              ) : restaurant.plan_status === "active" ? (
                <>
                  <button
                    onClick={handleCancelSubscription}
                    disabled={isLoading}
                    className="px-4 py-2 border border-line text-muted hover:text-danger hover:border-danger/40 text-xs font-medium rounded-[8px] transition-colors cursor-pointer"
                  >
                    Cancel Auto-Renewal at Period End
                  </button>
                  <button
                    onClick={handleSyncStatus}
                    disabled={isSyncing}
                    className="px-3 py-2 border border-line text-muted hover:text-ink text-xs font-medium rounded-[8px] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
                    <span>{isSyncing ? "Syncing..." : "Sync Billing"}</span>
                  </button>
                </>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Feature Entitlements Card */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" />
              Included Starter Capabilities
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-muted">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                <span>Unlimited dynamic table QR code menus & online customer ordering</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                <span>Counter staff POS terminal with instant kitchen order dispatch</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                <span>Live interactive kitchen & waiter calling dashboard</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                <span>Compliant Indian GST invoice series & custom UPI QR receipt printing</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                <span>Auto-deducting inventory tracking with recipe raw material mapping</span>
              </li>
            </ul>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-muted" />
              Pro Plan (Coming Soon)
            </h3>
            <p className="mt-1 text-xs text-muted">
              Designed for multi-outlet restaurant chains and franchises.
            </p>
            <ul className="mt-3 space-y-2 text-xs text-muted opacity-70">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-muted shrink-0" />
                <span>Multi-branch consolidated sales & inventory reporting</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-muted shrink-0" />
                <span>Automated supplier purchase orders on low-stock triggers</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-muted shrink-0" />
                <span>Customer loyalty points, SMS marketing & automated promotions</span>
              </li>
            </ul>
            <div className="mt-4">
              <Badge variant="secondary">Currently in Private Preview</Badge>
            </div>
          </Card>
        </div>

        {/* Invoices History Table */}
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-muted" />
                  B2B Tax Invoices
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Official SaaS invoices with 18% GST (CGST 9% + SGST 9%) breakdown.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            {invoices.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted border border-dashed border-line rounded-[8px]">
                No subscription invoices generated yet. Your invoice will appear here after the first charge.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-line text-muted font-medium">
                      <th className="pb-2">Invoice #</th>
                      <th className="pb-2">Issued Date</th>
                      <th className="pb-2">Base</th>
                      <th className="pb-2">CGST (9%)</th>
                      <th className="pb-2">SGST (9%)</th>
                      <th className="pb-2">Total Amount</th>
                      <th className="pb-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/40">
                    {invoices.map((inv: PlatformInvoiceRecord) => (
                      <tr key={inv.id} className="hover:bg-bg/50">
                        <td className="py-2.5 font-medium text-ink">{inv.invoice_no}</td>
                        <td className="py-2.5 text-muted tabular-nums">
                          {new Date(inv.issued_at).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-2.5 tabular-nums text-muted">{formatINR(inv.base_amount)}</td>
                        <td className="py-2.5 tabular-nums text-muted">{formatINR(inv.cgst)}</td>
                        <td className="py-2.5 tabular-nums text-muted">{formatINR(inv.sgst)}</td>
                        <td className="py-2.5 tabular-nums font-semibold text-ink">
                          {formatINR(inv.amount)}
                        </td>
                        <td className="py-2.5">
                          <Badge variant="success" className="text-[10px] py-0 px-1.5 capitalize">
                            {inv.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
