"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Building2,
  ShieldAlert,
  Save,
  Loader2,
  Calendar,
  AlertTriangle,
  History,
  CheckCircle,
  ExternalLink,
  Clock,
  ShoppingBag,
  Bell,
  Wallet,
  ScrollText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RestaurantDetail, SubscriptionLogEntry, AuditLogItem } from "../types";
import {
  updateRestaurantAction,
  toggleSuspendRestaurantAction,
} from "../actions";
import { ExtendTrialDialog } from "./extend-trial-dialog";
import { ImpersonateDialog } from "./impersonate-dialog";
import { formatINR } from "@/lib/money";

interface RestaurantDetailEditorProps {
  restaurant: RestaurantDetail;
  subscriptionLogs: SubscriptionLogEntry[];
  timeline?: AuditLogItem[];
}

export function RestaurantDetailEditor({
  restaurant,
  subscriptionLogs,
  timeline = [],
}: RestaurantDetailEditorProps) {
  const [loading, setLoading] = useState(false);
  const [suspendLoading, setSuspendLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [name, setName] = useState(restaurant.name);
  const [phone, setPhone] = useState(restaurant.phone || "");
  const [address, setAddress] = useState(restaurant.address || "");
  const [city, setCity] = useState(restaurant.city || "");
  const [state, setState] = useState(restaurant.state || "");
  const [pincode, setPincode] = useState(restaurant.pincode || "");
  const [gstin, setGstin] = useState(restaurant.gstin || "");
  const [gstEnabled, setGstEnabled] = useState(restaurant.gst_enabled);
  const [gstRate, setGstRate] = useState(restaurant.gst_rate);
  const [pricesIncludeGst, setPricesIncludeGst] = useState(restaurant.prices_include_gst);
  const [upiId, setUpiId] = useState(restaurant.upi_id || "");
  const [notesInternal, setNotesInternal] = useState(restaurant.notes_internal || "");

  // Modals state
  const [extendModalOpen, setExtendModalOpen] = useState(false);
  const [impersonateModalOpen, setImpersonateModalOpen] = useState(false);

  const isSuspended = restaurant.plan_status === "suspended";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const res = await updateRestaurantAction(restaurant.id, {
      name,
      phone: phone || null,
      address: address || null,
      city: city || null,
      state: state || null,
      pincode: pincode || null,
      gstin: gstin || null,
      gst_enabled: gstEnabled,
      gst_rate: gstRate,
      prices_include_gst: pricesIncludeGst,
      upi_id: upiId || null,
      order_acceptance_mode: restaurant.order_acceptance_mode || "manual",
      notes_internal: notesInternal || null,
    });

    setLoading(false);

    if (res.success) {
      setMessage({ type: "success", text: "Restaurant settings saved successfully." });
    } else {
      setMessage({ type: "error", text: res.error || "Failed to update restaurant." });
    }
  };

  const handleToggleSuspend = async () => {
    const reason = window.prompt(
      isSuspended
        ? "Enter reason for reactivating this restaurant:"
        : "Enter reason for suspending this restaurant (staff access & ordering will lock):"
    );

    if (!reason || reason.trim().length < 3) {
      alert("A reason is required to change suspension status.");
      return;
    }

    setSuspendLoading(true);
    const res = await toggleSuspendRestaurantAction({
      restaurant_id: restaurant.id,
      suspended: !isSuspended,
      reason: reason.trim(),
    });
    setSuspendLoading(false);

    if (!res.success) {
      alert(res.error || "Failed to update suspension status");
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-surface p-4 sm:p-6 rounded-[12px] border border-line shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              {restaurant.name}
            </h1>
            <Badge
              variant={
                restaurant.plan_status === "active"
                  ? "success"
                  : restaurant.plan_status === "trialing"
                  ? "warning"
                  : restaurant.plan_status === "past_due" || restaurant.plan_status === "expired"
                  ? "danger"
                  : "secondary"
              }
            >
              {restaurant.plan_status}
            </Badge>
          </div>
          <p className="text-xs text-muted mt-1">
            Slug: <span className="font-mono text-ink">/{restaurant.slug}</span> · ID:{" "}
            <span className="font-mono text-muted">{restaurant.id}</span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted mt-2">
            <span>
              Trial ends:{" "}
              <span className="font-semibold text-ink tabular-nums">
                {restaurant.trial_ends_at
                  ? new Date(restaurant.trial_ends_at).toLocaleDateString("en-IN")
                  : "Not set"}
              </span>
            </span>
            <span>
              Plan expiry:{" "}
              <span className="font-semibold text-ink tabular-nums">
                {restaurant.active_until
                  ? new Date(restaurant.active_until).toLocaleDateString("en-IN")
                  : "Not set"}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setExtendModalOpen(true)}
            className="gap-1.5 text-xs h-9"
          >
            <Clock className="w-4 h-4 text-warning" />
            Extend / Set Date
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setImpersonateModalOpen(true)}
            className="gap-1.5 text-xs h-9 text-danger hover:bg-[#FDF2F2]"
          >
            <ShieldAlert className="w-4 h-4" />
            Support Session
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToggleSuspend}
            disabled={suspendLoading}
            className={`gap-1.5 text-xs h-9 ${
              isSuspended
                ? "text-success hover:bg-[#EDF7F1]"
                : "text-muted hover:text-danger"
            }`}
          >
            {isSuspended ? "Reactivate Cafe" : "Suspend Cafe"}
          </Button>
        </div>
      </div>

      {/* Usage Stats Grid */}
      {restaurant.stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider block">
              7D Order Volume
            </span>
            <span className="text-2xl font-bold text-ink tabular-nums mt-1 block">
              {restaurant.stats.orders_7d}
            </span>
            <span className="text-[11px] text-muted">
              {restaurant.stats.orders_30d} orders (30d)
            </span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider block">
              GMV (30 Days)
            </span>
            <span className="text-2xl font-bold text-ink tabular-nums mt-1 block">
              {formatINR(restaurant.stats.gmv_30d)}
            </span>
            <span className="text-[11px] text-muted">Diner purchases</span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider block">
              Push Subscribers
            </span>
            <span className="text-2xl font-bold text-ink tabular-nums mt-1 block">
              {restaurant.stats.push_subscribers}
            </span>
            <span className="text-[11px] text-muted">Opted-in devices</span>
          </Card>

          <Card className="p-4">
            <span className="text-[11px] font-semibold text-muted uppercase tracking-wider block">
              Wallet Liability
            </span>
            <span className="text-2xl font-bold text-ink tabular-nums mt-1 block">
              {formatINR(restaurant.stats.wallet_liability)}
            </span>
            <span className="text-[11px] text-muted">Unredeemed change rewards</span>
          </Card>
        </div>
      )}

      {/* Profile Editor Form */}
      <Card>
        <CardHeader>
          <CardTitle>Profile & Tax Settings</CardTitle>
          <CardDescription>
            Core tenant credentials, GST configuration, and internal administrative notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {message && (
            <div
              className={`p-3 rounded-[8px] text-xs font-semibold mb-4 ${
                message.type === "success"
                  ? "bg-[#EDF7F1] text-success border border-success/30"
                  : "bg-[#FDF2F2] text-danger border border-danger/30"
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-ink mb-1">Restaurant Name</label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">Contact Phone</label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91..." />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-ink mb-1">City</label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">State</label>
                <Input value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">Pincode</label>
                <Input value={pincode} onChange={(e) => setPincode(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-ink mb-1">GSTIN</label>
                <Input value={gstin} onChange={(e) => setGstin(e.target.value)} placeholder="27ABCDE1234F1Z5" />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">GST Rate (%)</label>
                <Input
                  type="number"
                  min={0}
                  max={28}
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="block font-semibold text-ink mb-1">UPI ID (VPA)</label>
                <Input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="cafe@upi" />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-ink mb-1">Internal Admin Notes</label>
              <textarea
                rows={3}
                value={notesInternal}
                onChange={(e) => setNotesInternal(e.target.value)}
                placeholder="Internal notes on billing agreements, key contacts, or support requests..."
                className="w-full p-2.5 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <Button type="submit" disabled={loading} className="gap-1.5">
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <Save className="w-4 h-4" />
                Save Restaurant Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Audit Timeline Section */}
      {timeline.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="w-4 h-4 text-primary" />
              Audit Timeline
            </CardTitle>
            <CardDescription>
              Chronological log of operational events, support impersonations, and state transitions.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#eef7e7] text-muted font-bold border-b border-line uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Timestamp</th>
                    <th className="px-5 py-3">Action</th>
                    <th className="px-5 py-3">Actor</th>
                    <th className="px-5 py-3">Meta / Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {timeline.map((item) => (
                    <tr key={item.id} className="hover:bg-[#eef7e7]/60 transition-colors">
                      <td className="px-5 py-3 text-muted tabular-nums text-[11px]">
                        {new Date(item.created_at).toLocaleString("en-IN")}
                      </td>
                      <td className="px-5 py-3 font-semibold text-ink">
                        <span className="font-mono bg-bg px-1.5 py-0.5 rounded border border-line text-[11px]">
                          {item.action}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-muted font-mono text-[11px]">
                        {item.user_id ? item.user_id.slice(0, 8) : "System"}
                      </td>
                      <td className="px-5 py-3 text-muted font-mono text-[11px] truncate max-w-xs">
                        {JSON.stringify(item.meta)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modals */}
      <ExtendTrialDialog
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        currentTrialEndsAt={restaurant.trial_ends_at}
        currentActiveUntil={restaurant.active_until}
        defaultTarget={restaurant.plan_status === "active" ? "expiry" : "trial"}
        isOpen={extendModalOpen}
        onClose={() => setExtendModalOpen(false)}
        onSuccess={() => window.location.reload()}
      />

      <ImpersonateDialog
        restaurantId={restaurant.id}
        restaurantName={restaurant.name}
        restaurantSlug={restaurant.slug}
        isOpen={impersonateModalOpen}
        onClose={() => setImpersonateModalOpen(false)}
      />
    </div>
  );
}
