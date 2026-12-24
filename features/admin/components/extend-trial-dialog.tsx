"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, Loader2, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { extendCafeDateAction } from "../actions";

type DateTarget = "trial" | "expiry";

interface ExtendTrialDialogProps {
  restaurantId: string;
  restaurantName: string;
  currentTrialEndsAt: string | null;
  currentActiveUntil?: string | null;
  defaultTarget?: DateTarget;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return new Date().toISOString().split("T")[0];
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return new Date().toISOString().split("T")[0];
  return dt.toISOString().split("T")[0];
}

function addDaysToBase(baseIso: string | null | undefined, days: number): string {
  const now = new Date();
  const current = baseIso ? new Date(baseIso) : null;
  const base = current && !Number.isNaN(current.getTime()) && current > now ? current : now;
  const next = new Date(base.getTime() + days * 86400000);
  return next.toISOString().split("T")[0];
}

export function ExtendTrialDialog({
  restaurantId,
  restaurantName,
  currentTrialEndsAt,
  currentActiveUntil = null,
  defaultTarget = "trial",
  isOpen,
  onClose,
  onSuccess,
}: ExtendTrialDialogProps) {
  const [target, setTarget] = useState<DateTarget>(defaultTarget);
  const [newDate, setNewDate] = useState(() =>
    addDaysToBase(defaultTarget === "trial" ? currentTrialEndsAt : currentActiveUntil, 7)
  );
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTarget(defaultTarget);
    setNewDate(
      addDaysToBase(defaultTarget === "trial" ? currentTrialEndsAt : currentActiveUntil, 7)
    );
    setReason("");
    setError(null);
  }, [isOpen, restaurantId, defaultTarget, currentTrialEndsAt, currentActiveUntil]);

  if (!isOpen) return null;

  const currentForTarget = target === "trial" ? currentTrialEndsAt : currentActiveUntil;

  const handleTargetChange = (nextTarget: DateTarget) => {
    setTarget(nextTarget);
    setNewDate(
      addDaysToBase(nextTarget === "trial" ? currentTrialEndsAt : currentActiveUntil, 7)
    );
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate) {
      setError("Please select a date.");
      return;
    }
    if (reason.trim().length < 5) {
      setError("Please provide a reason of at least 5 characters for the audit log.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await extendCafeDateAction({
      restaurant_id: restaurantId,
      target,
      new_date: newDate,
      reason: reason.trim(),
    });

    setLoading(false);

    if (res.success) {
      onSuccess();
      onClose();
    } else {
      setError(res.error || "Failed to update date.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in">
      <div className="w-full max-w-md bg-surface border border-line rounded-[12px] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-[#eef7e7]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[6px] bg-warning/20 text-warning flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Extend / Set Cafe Date</h2>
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

          {/* Target Toggle */}
          <div>
            <label className="block font-semibold text-ink mb-1.5">
              Which date do you want to update?
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTargetChange("trial")}
                className={`px-3 py-2 rounded-[8px] border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                  target === "trial"
                    ? "bg-primary text-white border-primary"
                    : "bg-surface text-muted border-line hover:text-ink"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                Trial Date
              </button>
              <button
                type="button"
                onClick={() => handleTargetChange("expiry")}
                className={`px-3 py-2 rounded-[8px] border font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                  target === "expiry"
                    ? "bg-primary text-white border-primary"
                    : "bg-surface text-muted border-line hover:text-ink"
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Plan Expiry
              </button>
            </div>
          </div>

          {/* Current Dates Summary */}
          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-[8px] bg-bg border border-line text-[11px]">
            <div>
              <span className="text-muted block">Current Trial Ends</span>
              <span className="font-semibold text-ink tabular-nums">
                {currentTrialEndsAt
                  ? new Date(currentTrialEndsAt).toLocaleDateString("en-IN")
                  : "Not set"}
              </span>
            </div>
            <div>
              <span className="text-muted block">Current Plan Expiry</span>
              <span className="font-semibold text-ink tabular-nums">
                {currentActiveUntil
                  ? new Date(currentActiveUntil).toLocaleDateString("en-IN")
                  : "Not set"}
              </span>
            </div>
          </div>

          {/* Date Picker + Quick Add */}
          <div>
            <label className="block font-semibold text-ink mb-1">
              New {target === "trial" ? "Trial End" : "Plan Expiry"} Date
            </label>
            <Input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              required
              className="text-xs font-semibold h-9"
            />
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              {[7, 14, 30, 90].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setNewDate(addDaysToBase(currentForTarget, d))}
                  className="px-2.5 py-1 rounded-[6px] border border-line bg-surface text-muted hover:text-ink hover:border-primary text-[11px] font-semibold transition-colors"
                >
                  +{d}d
                </button>
              ))}
              {currentForTarget && (
                <button
                  type="button"
                  onClick={() => setNewDate(toDateInputValue(currentForTarget))}
                  className="px-2.5 py-1 rounded-[6px] border border-line bg-surface text-muted hover:text-ink text-[11px] transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
            <p className="text-[10px] text-muted mt-1.5">
              Quick buttons add days from whichever is later: today or the current saved date.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-ink mb-1">
              Mandatory Reason (Audit Log)
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                target === "trial"
                  ? "e.g. Courtesy trial extension requested via support ticket #1042..."
                  : "e.g. Extended plan expiry after offline renewal confirmation..."
              }
              className="w-full p-2.5 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
            <p className="text-[10px] text-muted mt-1">
              All date changes are recorded in the permanent platform audit trail.
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-line">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={loading}>
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Save {target === "trial" ? "Trial" : "Expiry"} Date
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
