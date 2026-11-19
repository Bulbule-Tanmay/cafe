import React from "react";
import Link from "next/link";
import { AlertTriangle, Zap, ArrowRight } from "lucide-react";
import { getRestaurantEntitlement } from "@/lib/auth";

interface PaywallBannerProps {
  planStatus: "pending" | "active" | "past_due" | "expired" | "suspended";
  restaurantSlug: string;
}

export function PaywallBanner({ planStatus, restaurantSlug }: PaywallBannerProps) {
  const entitlement = getRestaurantEntitlement(planStatus);

  if (planStatus === "active") {
    return null;
  }

  let title = "Subscription Inactive";
  let description = entitlement.warningMessage || "Please subscribe to activate live restaurant operations.";
  let bgClass = "bg-warning/10 border-warning/30 text-warning";

  if (planStatus === "pending") {
    title = "Setup Mode (Subscription Pending)";
    description =
      "Your restaurant is in setup mode. Menu and tables can be configured, but POS, live orders, and customer QR ordering are locked until you subscribe.";
  } else if (planStatus === "past_due") {
    title = "Payment Past Due (Grace Period Active)";
    description =
      "Your recurring subscription payment failed. Your account is in a grace period. Please update your payment method to avoid service interruption.";
    bgClass = "bg-danger/10 border-danger/30 text-danger";
  } else if (planStatus === "expired") {
    title = "Subscription Expired";
    description =
      "Your monthly subscription has ended. Customer QR ordering and counter POS operations are currently paused.";
    bgClass = "bg-danger/10 border-danger/30 text-danger";
  }

  return (
    <div className={`p-4 border-b ${bgClass} transition-all`}>
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start sm:items-center gap-2.5">
          {planStatus === "past_due" || planStatus === "expired" ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <Zap className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
          )}
          <div>
            <span className="font-bold text-ink mr-2">{title}:</span>
            <span className="text-muted">{description}</span>
          </div>
        </div>

        <Link
          href={`/${restaurantSlug}/dashboard/subscription`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white font-semibold rounded-[6px] hover:bg-primary-hover transition-colors shrink-0 self-start sm:self-center"
        >
          <span>{planStatus === "pending" ? "Subscribe • ₹499/mo" : "Manage Billing"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
