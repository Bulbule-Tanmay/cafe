"use client";

import { useState } from "react";
import { Clock, Loader2, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extendTrialAction } from "../actions";

interface ExtendTrialDialogProps {
  restaurantId: string;
  restaurantName: string;
  currentTrialEndsAt: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ExtendTrialDialog({
  restaurantId,
  restaurantName,
  currentTrialEndsAt,
  isOpen,
  onClose,
  onSuccess,
}: ExtendTrialDialogProps) {
  const [days, setDays] = useState(7);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      setError("Please provide a reason of at least 5 characters for the audit log.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await extendTrialAction({
      restaurant_id: restaurantId,
      days,
      reason: reason.trim(),
    });

    setLoading(false);

    if (res.success) {
      onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to extend trial.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in">
      <div className="w-full max-w-md bg-surface border border-line rounded-[12px] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-[#FAF7F2]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[6px] bg-warning/20 text-warning flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Extend Free Trial</h2>
              <p className="text-[11px] text-muted truncate max-w-[260px]">{restaurantName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-muted hover:text-ink hover:bg-bg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-danger/40 text-danger flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-ink mb-1">
              Extension Duration (Days)
            </label>
            <div className="flex items-center gap-2">
              {[3, 7, 14, 30].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDays(d)}
                  className={`px-3 py-1.5 rounded-[6px] border font-bold text-xs transition-colors ${
                    days === d
                      ? "bg-primary text-white border-primary"
                      : "bg-surface text-muted border-line hover:text-ink"
                  }`}
                >
                  +{d} days
                </button>
              ))}
              <Input
                type="number"
                min={1}
                max={90}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-20 text-center font-bold text-xs h-8"
              />
            </div>
            {currentTrialEndsAt && (
              <p className="text-[11px] text-muted mt-1.5">
                Current expiration:{" "}
                <span className="font-semibold text-ink">
                  {new Date(currentTrialEndsAt).toLocaleDateString("en-IN")}
                </span>
              </p>
            )}
          </div>

          <div>
            <label className="block font-semibold text-ink mb-1">
              Mandatory Reason (Audit Log)
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Courtesy extension requested via support ticket #1042 for onboarding setup..."
              className="w-full p-2.5 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
            <p className="text-[10px] text-muted mt-1">
              All trial extensions are recorded in the permanent platform audit trail.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-line">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={loading}>
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Extend by {days} Days
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
