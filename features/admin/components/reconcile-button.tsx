"use client";

import { useState } from "react";
import { RefreshCw, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reconcileSubscriptionsAction } from "../actions";

export function ReconcileButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ reconciledCount: number; driftCount: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReconcile = async () => {
    setLoading(true);
    setResult(null);
    setError(null);

    const res = await reconcileSubscriptionsAction();
    setLoading(false);

    if (res.success && res.data) {
      setResult(res.data);
    } else {
      setError(res.error || "Reconciliation failed.");
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
      {result && (
        <span className="text-xs text-success font-medium flex items-center gap-1.5 animate-in fade-in">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Reconciled {result.reconciledCount} subscription(s) ({result.driftCount} drift resolved).
        </span>
      )}
      {error && (
        <span className="text-xs text-danger font-medium flex items-center gap-1.5 animate-in fade-in">
          <AlertTriangle className="w-3.5 h-3.5" />
          {error}
        </span>
      )}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleReconcile}
        disabled={loading}
        className="gap-1.5 text-xs h-9"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-primary" : "text-muted"}`} />
        <span>{loading ? "Reconciling with Razorpay..." : "Reconcile Razorpay Drift"}</span>
      </Button>
    </div>
  );
}
