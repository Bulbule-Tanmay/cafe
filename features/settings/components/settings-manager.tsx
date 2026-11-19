"use client";

import React, { useState } from "react";
import { RestaurantSettingsRecord } from "../types";
import {
  updateProfileSettingsAction,
  updateBillingTaxSettingsAction,
  updatePaymentSettingsAction,
  updateReceiptSettingsAction,
  updateOperationsSettingsAction,
} from "../actions";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Store,
  Receipt,
  CreditCard,
  Percent,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Save,
} from "lucide-react";

interface SettingsManagerProps {
  settings: RestaurantSettingsRecord;
}

export function SettingsManager({ settings }: SettingsManagerProps) {
  const [activeTab, setActiveTab] = useState<
    "profile" | "tax" | "payments" | "receipts" | "operations"
  >("profile");

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Profile state
  const [name, setName] = useState(settings.name || "");
  const [phone, setPhone] = useState(settings.phone || "");
  const [address, setAddress] = useState(settings.address || "");
  const [city, setCity] = useState(settings.city || "");
  const [stateVal, setStateVal] = useState(settings.state || "");
  const [pincode, setPincode] = useState(settings.pincode || "");
  const [cuisineStr, setCuisineStr] = useState(settings.cuisine?.join(", ") || "");

  // Tax state
  const [gstEnabled, setGstEnabled] = useState(settings.gst_enabled);
  const [gstin, setGstin] = useState(settings.gstin || "");
  const [gstRate, setGstRate] = useState(settings.gst_rate);
  const [pricesIncludeGst, setPricesIncludeGst] = useState(settings.prices_include_gst);

  // Payment state
  const [upiId, setUpiId] = useState(settings.upi_id || "");

  // Receipt state
  const [receiptHeader, setReceiptHeader] = useState(settings.receipt_header || "");
  const [receiptFooter, setReceiptFooter] = useState(settings.receipt_footer || "");
  const [maxDiscount, setMaxDiscount] = useState(settings.max_discount_percent ?? 50);

  // Operations state
  const [orderMode, setOrderMode] = useState<"manual" | "auto">(
    settings.order_acceptance_mode || "manual"
  );
  const [openingHours, setOpeningHours] = useState<Record<string, string>>(
    settings.opening_hours || {
      monday: "08:00 - 23:00",
      tuesday: "08:00 - 23:00",
      wednesday: "08:00 - 23:00",
      thursday: "08:00 - 23:00",
      friday: "08:00 - 23:30",
      saturday: "08:00 - 23:30",
      sunday: "08:00 - 23:00",
    }
  );

  const clearMessages = () => {
    setSuccessMsg(null);
    setErrorMsg(null);
  };

  // Profile Save
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setSaving(true);
    const cuisine = cuisineStr
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const res = await updateProfileSettingsAction(settings.slug, {
      name,
      phone,
      address,
      city,
      state: stateVal,
      pincode,
      cuisine,
    });
    setSaving(false);
    if (res.success) {
      setSuccessMsg("Restaurant profile and address updated successfully.");
    } else {
      setErrorMsg(res.error || "Failed to update profile.");
    }
  };

  // Tax Save
  const handleSaveTax = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setSaving(true);
    const res = await updateBillingTaxSettingsAction(settings.slug, {
      gst_enabled: gstEnabled,
      gstin,
      gst_rate: Number(gstRate),
      prices_include_gst: pricesIncludeGst,
    });
    setSaving(false);
    if (res.success) {
      setSuccessMsg("GST and tax configuration saved.");
    } else {
      setErrorMsg(res.error || "Failed to update tax parameters.");
    }
  };

  // Payment Save
  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setSaving(true);
    const res = await updatePaymentSettingsAction(settings.slug, { upi_id: upiId });
    setSaving(false);
    if (res.success) {
      setSuccessMsg("UPI payment details saved for customer on-receipt QR payments.");
    } else {
      setErrorMsg(res.error || "Failed to update UPI handle.");
    }
  };

  // Receipt Save
  const handleSaveReceipts = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setSaving(true);
    const res = await updateReceiptSettingsAction(settings.slug, {
      receipt_header: receiptHeader,
      receipt_footer: receiptFooter,
      max_discount_percent: Number(maxDiscount),
    });
    setSaving(false);
    if (res.success) {
      setSuccessMsg("Thermal bill formatting and discount limits saved.");
    } else {
      setErrorMsg(res.error || "Failed to update receipt settings.");
    }
  };

  // Operations Save
  const handleSaveOperations = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setSaving(true);
    const res = await updateOperationsSettingsAction(settings.slug, {
      order_acceptance_mode: orderMode,
      opening_hours: openingHours,
    });
    setSaving(false);
    if (res.success) {
      setSuccessMsg("Store operational settings saved.");
    } else {
      setErrorMsg(res.error || "Failed to update operational settings.");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Notifications */}
      {successMsg && (
        <div className="p-4 rounded-[10px] bg-success/10 border border-success/20 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
          <p className="text-sm text-success font-medium">{successMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-[10px] bg-danger/10 border border-danger/20 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
          <p className="text-sm text-danger font-medium">{errorMsg}</p>
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-line">
        <button
          onClick={() => {
            setActiveTab("profile");
            clearMessages();
          }}
          className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === "profile"
              ? "bg-primary text-white"
              : "bg-surface hover:bg-bg text-muted border border-line"
          }`}
        >
          <Store className="w-4 h-4" />
          <span>Profile & Location</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("tax");
            clearMessages();
          }}
          className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === "tax"
              ? "bg-primary text-white"
              : "bg-surface hover:bg-bg text-muted border border-line"
          }`}
        >
          <Percent className="w-4 h-4" />
          <span>GST & Taxes</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("payments");
            clearMessages();
          }}
          className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === "payments"
              ? "bg-primary text-white"
              : "bg-surface hover:bg-bg text-muted border border-line"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>UPI Payments</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("receipts");
            clearMessages();
          }}
          className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === "receipts"
              ? "bg-primary text-white"
              : "bg-surface hover:bg-bg text-muted border border-line"
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Receipts & Discounts</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("operations");
            clearMessages();
          }}
          className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] flex items-center gap-2 cursor-pointer transition-colors ${
            activeTab === "operations"
              ? "bg-primary text-white"
              : "bg-surface hover:bg-bg text-muted border border-line"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Store Operations</span>
        </button>
      </div>

      {/* Tab 1: Profile & Location */}
      {activeTab === "profile" && (
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Restaurant Identity & Location</CardTitle>
            <CardDescription>
              Public brand details shown on your QR menu, customer order status, and bill headers.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 pt-4 border-t border-line/60">
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Restaurant Name *
                  </label>
                  <Input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    Contact Phone Number
                  </label>
                  <Input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    disabled={saving}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Street Address
                </label>
                <Input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 12, 100 Feet Road, Indiranagar"
                  disabled={saving}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">City</label>
                  <Input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">State</label>
                  <Input
                    type="text"
                    value={stateVal}
                    onChange={(e) => setStateVal(e.target.value)}
                    placeholder="Karnataka"
                    disabled={saving}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    PIN Code (6 digits)
                  </label>
                  <Input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560038"
                    maxLength={6}
                    disabled={saving}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Cuisine Tags (comma separated)
                </label>
                <Input
                  type="text"
                  value={cuisineStr}
                  onChange={(e) => setCuisineStr(e.target.value)}
                  placeholder="Coffee, Breakfast, Bakery, Continental"
                  disabled={saving}
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      Saving Profile...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-1.5" />
                      Save Identity Settings
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: GST & Taxes */}
      {activeTab === "tax" && (
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle>GST Tax Configuration</CardTitle>
            <CardDescription>
              Official GST billing parameters compliant with Indian restaurant tax rules.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 pt-4 border-t border-line/60">
            <form onSubmit={handleSaveTax} className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-[8px] bg-bg border border-line">
                <input
                  type="checkbox"
                  id="gst_enabled"
                  checked={gstEnabled}
                  onChange={(e) => setGstEnabled(e.target.checked)}
                  className="rounded border-line text-primary focus:ring-primary w-4 h-4"
                  disabled={saving}
                />
                <label htmlFor="gst_enabled" className="text-xs font-medium text-ink cursor-pointer">
                  Enable GST Tax Calculation on Customer Bills
                </label>
              </div>

              {gstEnabled && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-ink mb-1">
                        GSTIN (15 characters)
                      </label>
                      <Input
                        type="text"
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        placeholder="29AAAAA0000A1Z5"
                        maxLength={15}
                        disabled={saving}
                      />
                      <p className="text-[10px] text-muted mt-1">
                        Printed on official B2C tax invoices and receipts.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-ink mb-1">
                        Applicable GST Rate (%)
                      </label>
                      <select
                        value={gstRate}
                        onChange={(e) => setGstRate(Number(e.target.value))}
                        disabled={saving}
                        className="w-full px-3 py-2 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value={5}>5.0% (Standard AC Restaurant)</option>
                        <option value={12}>12.0% (Composite / Food Delivery)</option>
                        <option value={18}>18.0% (Hotel & Commercial Dining)</option>
                        <option value={0}>0.0% (Exempt)</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-[8px] bg-bg border border-line">
                    <input
                      type="checkbox"
                      id="prices_include_gst"
                      checked={pricesIncludeGst}
                      onChange={(e) => setPricesIncludeGst(e.target.checked)}
                      className="rounded border-line text-primary focus:ring-primary w-4 h-4"
                      disabled={saving}
                    />
                    <label
                      htmlFor="prices_include_gst"
                      className="text-xs font-medium text-ink cursor-pointer"
                    >
                      Menu prices are GST-inclusive (tax is extracted from the price rather than added on top)
                    </label>
                  </div>
                </>
              )}

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      Saving Tax Settings...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-1.5" />
                      Save Tax Parameters
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: UPI Payments */}
      {activeTab === "payments" && (
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Direct UPI Payment Handle</CardTitle>
            <CardDescription>
              Dynamic UPI QR codes printed on thermal receipts and shown on digital customer bills.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 pt-4 border-t border-line/60">
            <form onSubmit={handleSavePayments} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Merchant UPI ID / VPA
                </label>
                <Input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value.toLowerCase())}
                  placeholder="cafename@okaxis or merchant@hdfcbank"
                  disabled={saving}
                />
                <p className="text-[10px] text-muted mt-1">
                  When configured, dynamic Bharat UPI QR codes will embed the exact bill total for instant customer payment via GPay, PhonePe, or Paytm.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      Saving UPI Handle...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-1.5" />
                      Save UPI Configuration
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Receipts & Discounts */}
      {activeTab === "receipts" && (
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Receipt Formatting & Discount Caps</CardTitle>
            <CardDescription>
              Configure 80mm thermal receipt headers, footers, and maximum discount percentage safeguards.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 pt-4 border-t border-line/60">
            <form onSubmit={handleSaveReceipts} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Receipt Header Note
                </label>
                <textarea
                  value={receiptHeader}
                  onChange={(e) => setReceiptHeader(e.target.value)}
                  placeholder="Cafe Mocha — Indiranagar&#10;Freshly brewed artisanal coffee everyday"
                  rows={2}
                  disabled={saving}
                  className="w-full px-3 py-2 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Receipt Footer Note
                </label>
                <textarea
                  value={receiptFooter}
                  onChange={(e) => setReceiptFooter(e.target.value)}
                  placeholder="Thank you for dining with us!&#10;FSSAI: 11223344556677&#10;Visit again!"
                  rows={2}
                  disabled={saving}
                  className="w-full px-3 py-2 rounded-[8px] border border-line bg-surface text-ink text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Maximum Discount Allowed (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={maxDiscount}
                  onChange={(e) => setMaxDiscount(Number(e.target.value))}
                  disabled={saving}
                />
                <p className="text-[10px] text-muted mt-1">
                  Prevents cashiers from exceeding this discount percentage during bill settlement.
                </p>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      Saving Receipt Setup...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-1.5" />
                      Save Receipt Rules
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 5: Store Operations */}
      {activeTab === "operations" && (
        <Card className="p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Store Operations & Opening Hours</CardTitle>
            <CardDescription>
              Kitchen order dispatch mode and business schedule.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-0 pt-4 border-t border-line/60">
            <form onSubmit={handleSaveOperations} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Order Acceptance Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
                  <div
                    onClick={() => setOrderMode("manual")}
                    className={`p-3 rounded-[8px] border cursor-pointer transition-colors ${
                      orderMode === "manual"
                        ? "border-primary bg-primary/5 text-ink"
                        : "border-line bg-surface text-muted"
                    }`}
                  >
                    <span className="font-bold text-xs block">Manual Acceptance</span>
                    <span className="text-[11px] block mt-0.5">
                      Counter staff must review and accept each customer QR order before dispatching to the kitchen.
                    </span>
                  </div>

                  <div
                    onClick={() => setOrderMode("auto")}
                    className={`p-3 rounded-[8px] border cursor-pointer transition-colors ${
                      orderMode === "auto"
                        ? "border-primary bg-primary/5 text-ink"
                        : "border-line bg-surface text-muted"
                    }`}
                  >
                    <span className="font-bold text-xs block">Auto Acceptance</span>
                    <span className="text-[11px] block mt-0.5">
                      Incoming QR orders are automatically confirmed and pushed to the live kitchen display.
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-medium text-ink mb-2">
                  Weekly Operating Hours
                </label>
                <div className="space-y-2">
                  {Object.entries(openingHours).map(([day, hours]) => (
                    <div key={day} className="flex items-center gap-3">
                      <span className="w-24 capitalize text-xs font-medium text-ink">{day}</span>
                      <Input
                        type="text"
                        value={hours}
                        onChange={(e) =>
                          setOpeningHours((prev) => ({ ...prev, [day]: e.target.value }))
                        }
                        disabled={saving}
                        className="max-w-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      Saving Operations...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-1.5" />
                      Save Operational Schedule
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
