"use client";

import { useState } from "react";
import { CreditCard, Calendar, Check, Loader2, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { formatINR } from "@/lib/money";
import { recordSubscriptionPaymentAction } from "../actions";

interface SubscriptionManagerProps {
  restaurantId: string;
  restaurantName: string;
  currentActiveUntil: string | null;
  currentTrialEndsAt: string;
  planStatus: string;
}

export function SubscriptionManager({
  restaurantId,
  restaurantName,
  currentActiveUntil,
  currentTrialEndsAt,
  planStatus,
}: SubscriptionManagerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Default next date: 30 days from now or 30 days after current expiry
  const defaultNextDate = () => {
    const base = currentActiveUntil ? new Date(currentActiveUntil) : new Date();
    const effectiveBase = base > new Date() ? base : new Date();
    effectiveBase.setDate(effectiveBase.getDate() + 30);
    return effectiveBase.toISOString().split("T")[0];
  };

  const todayStr = new Date().toISOString().split("T")[0];

  const [activeUntil, setActiveUntil] = useState(defaultNextDate());
  const [amountINR, setAmountINR] = useState(999);
  const [paidOn, setPaidOn] = useState(todayStr);
  const [note, setNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await recordSubscriptionPaymentAction({
      restaurant_id: restaurantId,
      amount_inr: amountINR,
      paid_on: paidOn,
      active_until: activeUntil,
      note,
    });

    setLoading(false);

    if (res.success) {
      setIsOpen(false);
      setNote("");
    } else {
      setError(res.error || "Failed to record subscription payment");
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <Button onClick={() => setIsOpen(true)} size="sm">
          <CreditCard className="w-3.5 h-3.5 mr-1.5" />
          Mark Paid / Extend Plan
        </Button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Record Manual Subscription
                </h3>
                <p className="text-xs text-muted">
                  Log off-platform fee payment for {restaurantName}.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Active Until (New Expiry Date) *
                </label>
                <Input
                  required
                  type="date"
                  value={activeUntil}
                  onChange={(e) => setActiveUntil(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Amount Received (₹ INR) *
                  </label>
                  <Input
                    required
                    type="number"
                    min={0}
                    value={amountINR}
                    onChange={(e) => setAmountINR(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Payment Date *
                  </label>
                  <Input
                    required
                    type="date"
                    value={paidOn}
                    onChange={(e) => setPaidOn(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Payment Reference / Note
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Received via PhonePe UPI (UTR: 40291938210)"
                  className="w-full rounded-[8px] border border-line bg-surface p-2.5 text-xs placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={loading}>
                  {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
                  Confirm Payment & Extend
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
