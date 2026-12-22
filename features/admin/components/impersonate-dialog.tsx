"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, Loader2, X, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { impersonateRestaurantAction } from "../actions";

interface ImpersonateDialogProps {
  restaurantId: string;
  restaurantName: string;
  restaurantSlug: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ImpersonateDialog({
  restaurantId,
  restaurantName,
  restaurantSlug,
  isOpen,
  onClose,
}: ImpersonateDialogProps) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      setError("A documented reason (min 5 characters) is required to impersonate a cafe.");
      return;
    }

    setLoading(true);
    setError(null);

    const res = await impersonateRestaurantAction(restaurantId, restaurantSlug, reason.trim());
    setLoading(false);

    if (res.success) {
      onClose();
      router.push(`/${restaurantSlug}/dashboard`);
    } else {
      setError(res.error || "Failed to start support session.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xs animate-in fade-in">
      <div className="w-full max-w-md bg-surface border border-line rounded-[12px] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between bg-[#FDF2F2]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-[6px] bg-danger/20 text-danger flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-ink">Support Impersonation</h2>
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

          <div className="p-3 rounded-[8px] bg-[#eef7e7] border border-line text-muted space-y-1">
            <p className="font-semibold text-ink">Security & Compliance Notice:</p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
              <li>Support view is limited to 2 hours maximum.</li>
              <li>A red top warning banner will remain visible throughout.</li>
              <li>Every mutation and view is attributed and logged to the audit trail.</li>
            </ul>
          </div>

          <div>
            <label className="block font-semibold text-ink mb-1">
              Document Reason for Impersonation
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Assisting owner with POS printer setup per ticket #2041..."
              className="w-full p-2.5 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              required
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-line">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading}
              className="bg-danger hover:bg-danger/90 text-white"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />}
              Start Support Session
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
