"use client";

import { useState } from "react";
import { Tag, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { createCouponAction } from "../actions";
import type { CouponInput } from "../validations";

interface CouponDialogProps {
  slug: string;
  isOpen: boolean;
  onClose: () => void;
}

export function CouponDialog({ slug, isOpen, onClose }: CouponDialogProps) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<"percentage" | "flat">("percentage");
  const [value, setValue] = useState<number | string>(15);
  const [minOrder, setMinOrder] = useState<number | string>(200);
  const [maxCap, setMaxCap] = useState<number | string>("");
  const [validUntil, setValidUntil] = useState("");
  const [usageLimit, setUsageLimit] = useState<number | string>("");
  const [autoApply, setAutoApply] = useState(false);
  const [startHour, setStartHour] = useState<number>(0);
  const [endHour, setEndHour] = useState<number>(24);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const input: CouponInput = {
      code: code.trim().toUpperCase(),
      title: title.trim() || null,
      description: description.trim() || null,
      type,
      value: Number(value) || 0,
      min_order_amount: Number(minOrder) || 0,
      max_discount_cap: maxCap ? Number(maxCap) : null,
      valid_until: validUntil ? new Date(validUntil).toISOString() : null,
      usage_limit: usageLimit ? Number(usageLimit) : null,
      usage_per_customer: 1,
      auto_apply: autoApply,
      start_hour: startHour,
      end_hour: endHour,
      active_days: [0, 1, 2, 3, 4, 5, 6],
      is_active: true,
    };

    try {
      const res = await createCouponAction(slug, input);
      if (!res.success) {
        setError(res.error || "Failed to create coupon.");
        setIsSubmitting(false);
        return;
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <Card className="max-w-lg w-full border-line shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-line">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Tag className="w-4 h-4 text-primary" />
              Create Offer / Coupon
            </CardTitle>
            <CardDescription className="text-xs">
              Configure percentage or flat discounts with statutory GST billing integration.
            </CardDescription>
          </div>
          <button onClick={onClose} className="text-muted hover:text-ink p-1">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>
        <CardContent className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. CHAI50"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/40 uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Offer Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 50% Off on Chai"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">Offer Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Valid on all hot and iced beverages"
                className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {/* Discount Type & Value */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Discount Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as "percentage" | "flat")}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Value ({type === "percentage" ? "%" : "₹"}) *
                </label>
                <input
                  type="number"
                  required
                  min={0.1}
                  max={type === "percentage" ? 100 : 10000}
                  step="any"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Min Order (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={minOrder}
                  onChange={(e) => setMinOrder(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            {type === "percentage" && (
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Maximum Discount Cap (₹) (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={maxCap}
                  onChange={(e) => setMaxCap(e.target.value)}
                  placeholder="e.g. 100 (Max ₹100 discount)"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink font-mono focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            )}

            {/* Validity and usage */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Valid Until (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Total Usage Limit (Optional)
                </label>
                <input
                  type="number"
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="e.g. 100 redemptions"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            {/* Happy Hour Active Times */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Start Hour (0-23)</label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={startHour}
                  onChange={(e) => setStartHour(parseInt(e.target.value) || 0)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">End Hour (1-24)</label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={endHour}
                  onChange={(e) => setEndHour(parseInt(e.target.value) || 24)}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-line bg-surface text-ink focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
            </div>

            {/* Auto apply checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="auto-apply"
                checked={autoApply}
                onChange={(e) => setAutoApply(e.target.checked)}
                className="rounded border-line text-primary focus:ring-primary/40 cursor-pointer"
              />
              <label htmlFor="auto-apply" className="text-xs text-ink font-medium cursor-pointer">
                Auto-apply this offer to all eligible customer carts without entering a code
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-line">
              <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting || !code.trim() || !value}>
                {isSubmitting ? "Saving..." : "Create Offer"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
