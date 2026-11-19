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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RestaurantDetail, SubscriptionLogEntry } from "../types";
import { updateRestaurantAction, toggleSuspendRestaurantAction, impersonateRestaurantAction } from "../actions";
import { SubscriptionManager } from "./subscription-manager";
import { formatINR } from "@/lib/money";

interface RestaurantDetailEditorProps {
  restaurant: RestaurantDetail;
  subscriptionLogs: SubscriptionLogEntry[];
}

export function RestaurantDetailEditor({
  restaurant,
  subscriptionLogs,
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
    const confirmText = isSuspended
      ? "Are you sure you want to reactivate this restaurant?"
      : "Are you sure you want to suspend this restaurant? Staff access and customer ordering will be locked.";

    if (!window.confirm(confirmText)) return;

    setSuspendLoading(true);
    const res = await toggleSuspendRestaurantAction({
      restaurant_id: restaurant.id,
      suspended: !isSuspended,
      reason: isSuspended ? "Reactivated by admin" : "Suspended by admin",
    });
    setSuspendLoading(false);

    if (!res.success) {
      alert(res.error || "Failed to update suspension status");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
              {restaurant.name}
            </h1>
            <Badge
              variant={
                restaurant.plan_status === "active"
                  ? "success"
                  : restaurant.plan_status === "trial"
                  ? "warning"
                  : restaurant.plan_status === "suspended"
                  ? "secondary"
                  : "danger"
              }
            >
              {restaurant.plan_status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs text-muted font-mono mt-0.5">Slug: /{restaurant.slug}</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Support Impersonation Action */}
          <form action={() => impersonateRestaurantAction(restaurant.id, restaurant.slug)}>
            <Button type="submit" variant="secondary" size="sm">
              <ShieldAlert className="w-3.5 h-3.5 mr-1.5 text-primary" />
              View as Restaurant
            </Button>
          </form>

          {/* Suspend / Unsuspend */}
          <Button
            type="button"
            variant={isSuspended ? "outline" : "danger"}
            size="sm"
            onClick={handleToggleSuspend}
            disabled={suspendLoading}
          >
            {isSuspended ? "Unsuspend Restaurant" : "Suspend Restaurant"}
          </Button>
        </div>
      </div>

      {message && (
        <div
          className={`p-3 rounded-[8px] text-xs font-medium ${
            message.type === "success"
              ? "bg-[#EDF7F1] border border-[#BFE6CF] text-success"
              : "bg-[#FDF2F2] border border-[#F8C8C6] text-danger"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Subscription Card */}
      <Card className="border-primary/30">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Plan & Subscription Status</CardTitle>
            <CardDescription>
              Manual billing validity and subscription expiry date.
            </CardDescription>
          </div>
          <SubscriptionManager
            restaurantId={restaurant.id}
            restaurantName={restaurant.name}
            currentActiveUntil={restaurant.active_until}
            currentTrialEndsAt={restaurant.trial_ends_at}
            planStatus={restaurant.plan_status}
          />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-muted block">Current Plan Status</span>
              <span className="font-bold text-ink text-sm capitalize">{restaurant.plan_status}</span>
            </div>
            <div>
              <span className="text-muted block">Trial Valid Until</span>
              <span className="font-semibold text-ink tabular-nums">
                {new Date(restaurant.trial_ends_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <div>
              <span className="text-muted block">Subscription Active Until</span>
              <span className="font-bold text-ink text-sm tabular-nums">
                {restaurant.active_until
                  ? new Date(restaurant.active_until).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "Not activated (On Trial)"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>General Profile & Billing Details</CardTitle>
            <CardDescription>
              Restaurant profile attributes, Indian GST details, and contact handle.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Restaurant Display Name *
                </label>
                <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Contact Phone
                </label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink mb-1">
                  Street Address
                </label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">City</label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">State</label>
                <Input value={state} onChange={(e) => setState(e.target.value)} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">Pincode</label>
                <Input value={pincode} onChange={(e) => setPincode(e.target.value)} />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  UPI ID (for Diner Bill Scan)
                </label>
                <Input
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. cafemocha@okaxis"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  GSTIN (15 Digits)
                </label>
                <Input
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="29AAAAA0000A1Z5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  GST Rate (%)
                </label>
                <Input
                  type="number"
                  step="0.5"
                  value={gstRate}
                  onChange={(e) => setGstRate(Number(e.target.value))}
                />
              </div>

              <div className="sm:col-span-2 space-y-2 pt-2">
                <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={gstEnabled}
                    onChange={(e) => setGstEnabled(e.target.checked)}
                    className="rounded border-line text-primary focus:ring-primary"
                  />
                  <span>Enable GST calculation on orders</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-medium text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pricesIncludeGst}
                    onChange={(e) => setPricesIncludeGst(e.target.checked)}
                    className="rounded border-line text-primary focus:ring-primary"
                  />
                  <span>Menu prices are GST-inclusive</span>
                </label>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink mb-1">
                  Internal SaaS Notes
                </label>
                <textarea
                  rows={3}
                  value={notesInternal}
                  onChange={(e) => setNotesInternal(e.target.value)}
                  className="w-full rounded-[8px] border border-line bg-surface p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-line flex justify-end">
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin mr-1.5" />}
                <Save className="w-4 h-4 mr-1.5" />
                Save Changes
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Subscription Payment History Table */}
      <Card>
        <CardHeader>
          <CardTitle>Manual Subscription Payment History</CardTitle>
          <CardDescription>
            Audit log of manual fee collections and extension events.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F2] text-muted font-medium border-b border-line">
                <tr>
                  <th className="px-5 py-3">Paid Date</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Active Until Set</th>
                  <th className="px-5 py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subscriptionLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-6 text-center text-muted">
                      No subscription payments recorded yet.
                    </td>
                  </tr>
                ) : (
                  subscriptionLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF7F2]/60">
                      <td className="px-5 py-3 font-medium text-ink tabular-nums">
                        {log.paid_on || "N/A"}
                      </td>
                      <td className="px-5 py-3 font-bold text-ink tabular-nums">
                        {log.amount_inr ? formatINR(log.amount_inr) : "Free"}
                      </td>
                      <td className="px-5 py-3 tabular-nums text-muted">
                        {log.active_until_set
                          ? new Date(log.active_until_set).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>
                      <td className="px-5 py-3 text-muted">{log.note || "—"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
