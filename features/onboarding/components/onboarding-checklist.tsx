"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Store,
  CreditCard,
  BookOpen,
  QrCode,
  ShieldCheck,
  Users,
} from "lucide-react";

export interface OnboardingStatus {
  hasProfile: boolean;
  hasPayments: boolean;
  hasMenu: boolean;
  hasTables: boolean;
  hasSubscription: boolean;
  hasSubscribers?: boolean;
}

interface OnboardingChecklistProps {
  slug: string;
  status: OnboardingStatus;
}

export function OnboardingChecklist({ slug, status }: OnboardingChecklistProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const steps = [
    {
      id: "profile",
      title: "Complete Store Profile & Address",
      desc: "Add your contact phone number, street address, and cuisine tags.",
      completed: status.hasProfile,
      href: `/${slug}/dashboard/settings`,
      icon: Store,
    },
    {
      id: "payments",
      title: "Configure UPI ID & GST Settings",
      desc: "Set your merchant UPI handle for on-receipt QR payments and tax parameters.",
      completed: status.hasPayments,
      href: `/${slug}/dashboard/settings`,
      icon: CreditCard,
    },
    {
      id: "menu",
      title: "Add Menu Categories & Items",
      desc: "Create food and beverage categories with descriptions and WebP images.",
      completed: status.hasMenu,
      href: `/${slug}/dashboard/menu`,
      icon: BookOpen,
    },
    {
      id: "tables",
      title: "Setup Tables & Print QR Codes",
      desc: "Assign table labels, seats, and generate printable high-res QR code sheets.",
      completed: status.hasTables,
      href: `/${slug}/dashboard/qr`,
      icon: QrCode,
    },
    {
      id: "subscription",
      title: "Activate Starter Subscription (₹499/mo)",
      desc: "Unlock live counter POS, kitchen order dispatch, and customer table ordering.",
      completed: status.hasSubscription,
      href: `/${slug}/dashboard/subscription`,
      icon: ShieldCheck,
    },
    {
      id: "subscribers",
      title: "Get Your First 25 Push Subscribers",
      desc: "Place table tents or counter stickers so diners join your direct offer channel.",
      completed: Boolean(status.hasSubscribers),
      href: `/${slug}/dashboard/marketing`,
      icon: Users,
    },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  // If all completed, hide by default or allow collapse
  if (completedCount === steps.length && isCollapsed) {
    return null;
  }

  return (
    <Card className="p-5 border-primary/20 bg-gradient-to-r from-primary/5 via-surface to-surface">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-ink">Restaurant Launch Onboarding</h3>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
              {completedCount} of {steps.length} completed ({progressPercent}%)
            </span>
          </div>
          <p className="text-xs text-muted">
            Complete these 5 initial setup milestones to get your restaurant station production-ready.
          </p>
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-muted hover:text-ink p-1.5 rounded-[6px] hover:bg-bg transition-colors cursor-pointer"
          title={isCollapsed ? "Expand checklist" : "Collapse checklist"}
        >
          {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-line/60 rounded-full mt-3 overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-500 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step List */}
      {!isCollapsed && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 mt-4 pt-3 border-t border-line/50">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Link
                key={step.id}
                href={step.href}
                className={`p-3 rounded-[8px] border transition-colors flex flex-col justify-between group ${
                  step.completed
                    ? "bg-bg/50 border-line hover:border-line-hover"
                    : "bg-surface border-primary/30 hover:border-primary shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-muted">{idx + 1}.</span>
                      <Icon
                        className={`w-3.5 h-3.5 ${
                          step.completed ? "text-success" : "text-primary"
                        }`}
                      />
                    </div>
                    {step.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted/40 shrink-0" />
                    )}
                  </div>
                  <h4
                    className={`text-xs font-semibold ${
                      step.completed ? "text-ink/80 line-through" : "text-ink"
                    }`}
                  >
                    {step.title}
                  </h4>
                  <p className="text-[10px] text-muted mt-1 leading-snug line-clamp-2">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] font-medium pt-2 border-t border-line/40">
                  <span className={step.completed ? "text-muted" : "text-primary font-semibold"}>
                    {step.completed ? "Done" : "Configure"}
                  </span>
                  <ArrowRight
                    className={`w-3 h-3 group-hover:translate-x-0.5 transition-transform ${
                      step.completed ? "text-muted" : "text-primary"
                    }`}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Card>
  );
}
