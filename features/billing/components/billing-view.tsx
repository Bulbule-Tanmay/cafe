"use client";

import React, { useState, useMemo } from "react";
import { formatINR, calculateBill } from "@/lib/money";
import { ActiveBillableOrder, PaymentEntry, PrintableReceiptData } from "../types";
import { settleBillAction } from "../actions";
import { UPIQRModal } from "./upi-qr-modal";
import { ReceiptModal } from "./receipt-modal";
import {
  Receipt,
  QrCode,
  CreditCard,
  Banknote,
  Search,
  Check,
  Printer,
  ChevronRight,
  Clock,
  Sparkles,
  Percent,
  IndianRupee,
  AlertCircle,
  History,
  UtensilsCrossed,
  RotateCcw,
} from "lucide-react";

interface BillingViewProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    address: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    gstin: string | null;
    gst_enabled: boolean;
    gst_rate: number;
    prices_include_gst: boolean;
    upi_id: string | null;
    receipt_header: string | null;
    receipt_footer: string | null;
  };
  initialActiveOrders: ActiveBillableOrder[];
  initialSettledBills: ActiveBillableOrder[];
}

export function BillingView({
  restaurant,
  initialActiveOrders,
  initialSettledBills,
}: BillingViewProps) {
  const [activeOrders, setActiveOrders] = useState<ActiveBillableOrder[]>(initialActiveOrders);
  const [settledBills, setSettledBills] = useState<ActiveBillableOrder[]>(initialSettledBills);

  // Active view tab: "active" | "history"
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  // Selected order for billing
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initialActiveOrders[0]?.id || null
  );

  // Search queries
  const [activeSearch, setActiveSearch] = useState("");
  const [historySearch, setHistorySearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "table" | "takeaway">("all");

  // Billing adjustments state
  const [discountType, setDiscountType] = useState<"none" | "flat" | "percentage">("none");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [serviceChargePercent, setServiceChargePercent] = useState<number>(0);

  // Payment method selection
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi" | "split">("upi");
  const [splitCashAmount, setSplitCashAmount] = useState<number>(0);
  const [splitUpiAmount, setSplitUpiAmount] = useState<number>(0);
  const [upiReference, setUpiReference] = useState("");

  // Modals state
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState<PrintableReceiptData | null>(null);

  // Action status
  const [isSettling, setIsSettling] = useState(false);
  const [settleError, setSettleError] = useState<string | null>(null);

  // Find currently selected order
  const currentOrder = useMemo(
    () => activeOrders.find((o) => o.id === selectedOrderId) || null,
    [activeOrders, selectedOrderId]
  );

  // Live bill calculation for current order
  const billBreakdown = useMemo(() => {
    if (!currentOrder) return null;

    const itemsForCalc = currentOrder.items.map((i) => ({
      price: i.price_snapshot,
      qty: i.qty,
      modifiersPrice: i.modifiers_snapshot.reduce((s, m) => s + (m.extra_price || 0), 0),
    }));

    return calculateBill({
      items: itemsForCalc,
      gstEnabled: restaurant.gst_enabled,
      gstRate: restaurant.gst_rate,
      pricesIncludeGst: restaurant.prices_include_gst,
      discount:
        discountType !== "none" && discountValue > 0
          ? { type: discountType, value: discountValue }
          : null,
      serviceChargePercent,
    });
  }, [currentOrder, restaurant, discountType, discountValue, serviceChargePercent]);

  // Adjust split payment amounts whenever bill grand total changes
  useMemo(() => {
    if (billBreakdown && paymentMode === "split") {
      const half = Math.round(billBreakdown.grandTotal / 2);
      setSplitCashAmount(half);
      setSplitUpiAmount(billBreakdown.grandTotal - half);
    }
  }, [billBreakdown?.grandTotal, paymentMode]);

  // Filtered active orders list
  const filteredActiveOrders = useMemo(() => {
    return activeOrders.filter((o) => {
      const matchesSearch =
        o.order_no.toLowerCase().includes(activeSearch.toLowerCase()) ||
        o.table_label.toLowerCase().includes(activeSearch.toLowerCase()) ||
        (o.customer_name && o.customer_name.toLowerCase().includes(activeSearch.toLowerCase()));

      const isTakeaway = o.table_label.toLowerCase().includes("takeaway");
      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "takeaway" && isTakeaway) ||
        (typeFilter === "table" && !isTakeaway);

      return matchesSearch && matchesType;
    });
  }, [activeOrders, activeSearch, typeFilter]);

  // Filtered settled bills list
  const filteredSettledBills = useMemo(() => {
    return settledBills.filter((b) => {
      return (
        (b.bill_number && b.bill_number.toLowerCase().includes(historySearch.toLowerCase())) ||
        b.order_no.toLowerCase().includes(historySearch.toLowerCase()) ||
        b.table_label.toLowerCase().includes(historySearch.toLowerCase()) ||
        (b.customer_name && b.customer_name.toLowerCase().includes(historySearch.toLowerCase()))
      );
    });
  }, [settledBills, historySearch]);

  // Handle Settle Bill Submit
  const handleSettleBill = async () => {
    if (!currentOrder || !billBreakdown) return;

    setIsSettling(true);
    setSettleError(null);

    // Prepare payments payload
    let paymentsPayload: PaymentEntry[] = [];
    if (paymentMode === "cash") {
      paymentsPayload = [{ method: "cash", amount: billBreakdown.grandTotal }];
    } else if (paymentMode === "upi") {
      paymentsPayload = [
        {
          method: "upi",
          amount: billBreakdown.grandTotal,
          reference: upiReference || undefined,
        },
      ];
    } else {
      // Split payment
      const totalSplit = splitCashAmount + splitUpiAmount;
      if (Math.abs(totalSplit - billBreakdown.grandTotal) > 0.05) {
        setIsSettling(false);
        setSettleError(
          `Split amounts (₹${totalSplit}) do not equal Grand Total (₹${billBreakdown.grandTotal})`
        );
        return;
      }

      if (splitCashAmount > 0) {
        paymentsPayload.push({ method: "cash", amount: splitCashAmount });
      }
      if (splitUpiAmount > 0) {
        paymentsPayload.push({
          method: "upi",
          amount: splitUpiAmount,
          reference: upiReference || undefined,
        });
      }
    }

    const res = await settleBillAction(restaurant.slug, {
      order_id: currentOrder.id,
      discount_type: discountType,
      discount_value: discountValue,
      service_charge_percent: serviceChargePercent,
      payments: paymentsPayload,
    });

    setIsSettling(false);

    if (res.success && res.data) {
      const settledOrder: ActiveBillableOrder = {
        ...currentOrder,
        bill_number: res.data.billNumber,
        grand_total: res.data.grandTotal,
        payment_status: "paid",
        status: "completed",
      };

      // Remove from active orders and prepend to settled bills
      setActiveOrders((prev) => prev.filter((o) => o.id !== currentOrder.id));
      setSettledBills((prev) => [settledOrder, ...prev]);

      // Set printable receipt data and open receipt modal
      setReceiptData({
        restaurant,
        order: settledOrder,
        billBreakdown,
        payments: paymentsPayload,
        cashierName: "Counter Staff",
      });
      setShowReceiptModal(true);

      // Select next active order
      const remaining = activeOrders.filter((o) => o.id !== currentOrder.id);
      setSelectedOrderId(remaining[0]?.id || null);

      // Reset billing adjustments
      setDiscountType("none");
      setDiscountValue(0);
      setServiceChargePercent(0);
      setUpiReference("");
    } else {
      setSettleError(res.error || "Failed to settle bill.");
    }
  };

  // Handle reprinting a past bill
  const handleReprint = (bill: ActiveBillableOrder) => {
    const itemsForCalc = bill.items.map((i) => ({
      price: i.price_snapshot,
      qty: i.qty,
      modifiersPrice: i.modifiers_snapshot.reduce((s, m) => s + (m.extra_price || 0), 0),
    }));

    const calc = calculateBill({
      items: itemsForCalc,
      gstEnabled: restaurant.gst_enabled,
      gstRate: restaurant.gst_rate,
      pricesIncludeGst: restaurant.prices_include_gst,
    });

    const paymentEntries: PaymentEntry[] = (bill.payments || []).map((p) => ({
      method: p.method,
      amount: p.amount,
      reference: p.reference || undefined,
    }));

    setReceiptData({
      restaurant,
      order: bill,
      billBreakdown: calc,
      payments:
        paymentEntries.length > 0
          ? paymentEntries
          : [{ method: "upi", amount: bill.grand_total }],
      cashierName: "Counter Staff",
    });
    setShowReceiptModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#E7DFD3] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FAF7F2] border border-[#E7DFD3] flex items-center justify-center text-[#B8402A]">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#1F1A17] font-display">
              Billing & Settlement
            </h1>
            <p className="text-xs text-[#6F655C]">
              Indian GST tax invoice billing, UPI QR generation, and receipt printing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("active")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              activeTab === "active"
                ? "bg-[#B8402A] text-white border-[#B8402A] shadow-xs"
                : "bg-white text-[#6F655C] border-[#E7DFD3] hover:bg-[#FAF7F2]"
            }`}
          >
            Unbilled Tables ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              activeTab === "history"
                ? "bg-[#B8402A] text-white border-[#B8402A] shadow-xs"
                : "bg-white text-[#6F655C] border-[#E7DFD3] hover:bg-[#FAF7F2]"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Bill History</span>
          </button>
        </div>
      </div>

      {activeTab === "active" ? (
        /* TWO-PANE BILLING TERMINAL */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANE: ACTIVE UNBILLED ORDERS (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl p-4 border border-[#E7DFD3] shadow-xs space-y-4">
            {/* Search & Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6F655C] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={activeSearch}
                  onChange={(e) => setActiveSearch(e.target.value)}
                  placeholder="Search table or order #..."
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#B8402A]"
                />
              </div>

              <div className="flex items-center gap-1.5 text-[11px]">
                {(["all", "table", "takeaway"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTypeFilter(filter)}
                    className={`px-2.5 py-1 rounded-lg font-bold capitalize transition ${
                      typeFilter === filter
                        ? "bg-[#1F1A17] text-white"
                        : "bg-[#FAF7F2] text-[#6F655C] hover:bg-slate-100"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredActiveOrders.length === 0 ? (
                <div className="text-center py-12 text-[#6F655C] text-xs space-y-2">
                  <UtensilsCrossed className="w-8 h-8 mx-auto text-[#6F655C]/40" />
                  <p>No active unbilled orders waiting.</p>
                </div>
              ) : (
                filteredActiveOrders.map((order) => {
                  const isSelected = order.id === selectedOrderId;
                  return (
                    <button
                      key={order.id}
                      onClick={() => {
                        setSelectedOrderId(order.id);
                        setDiscountType("none");
                        setDiscountValue(0);
                        setSettleError(null);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                        isSelected
                          ? "bg-[#FAF7F2] border-[#B8402A] ring-2 ring-[#B8402A]/20 shadow-xs"
                          : "bg-white border-[#E7DFD3] hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#1F1A17] font-display">
                            {order.table_label}
                          </span>
                          <span className="text-[10px] font-bold text-[#6F655C]">
                            #{order.order_no}
                          </span>
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                              order.source === "qr"
                                ? "bg-purple-50 text-purple-700"
                                : "bg-blue-50 text-blue-700"
                            }`}
                          >
                            {order.source}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#6F655C] mt-0.5">
                          {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                          {order.customer_name ? ` • ${order.customer_name}` : ""}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-extrabold text-[#1F1A17] block">
                          {formatINR(order.grand_total)}
                        </span>
                        <span className="text-[10px] text-[#6F655C] font-semibold">
                          {new Date(order.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT PANE: BILLING TERMINAL & SETTLEMENT (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-5">
            {currentOrder && billBreakdown ? (
              <>
                {/* Order Header */}
                <div className="flex items-start justify-between border-b border-[#E7DFD3] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black text-[#1F1A17] font-display">
                        Bill for {currentOrder.table_label}
                      </h2>
                      <span className="text-xs font-bold text-[#6F655C]">
                        (Order #{currentOrder.order_no})
                      </span>
                    </div>
                    {currentOrder.customer_name && (
                      <p className="text-xs text-[#6F655C] mt-0.5">
                        Guest: <strong className="text-[#1F1A17]">{currentOrder.customer_name}</strong>
                        {currentOrder.customer_phone ? ` (${currentOrder.customer_phone})` : ""}
                      </p>
                    )}
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                    <Clock className="w-3 h-3" />
                    Unpaid
                  </span>
                </div>

                {/* Items Summary Table */}
                <div className="space-y-2 border border-[#E7DFD3] rounded-xl p-3 bg-[#FAF7F2]/40">
                  <div className="flex justify-between text-[11px] font-bold text-[#6F655C] uppercase border-b border-[#E7DFD3] pb-1.5">
                    <span>Item</span>
                    <span>Amount</span>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto divide-y divide-[#E7DFD3]/60 pr-1">
                    {currentOrder.items.map((item, idx) => (
                      <div key={item.id || idx} className="pt-1.5 flex justify-between text-xs">
                        <div>
                          <span className="font-semibold text-[#1F1A17]">
                            <strong className="text-[#B8402A] mr-1.5">{item.qty}×</strong>
                            {item.name_snapshot}
                          </span>
                          {item.modifiers_snapshot && item.modifiers_snapshot.length > 0 && (
                            <p className="text-[10px] text-[#6F655C] pl-5">
                              {item.modifiers_snapshot.map((m) => m.name).join(", ")}
                            </p>
                          )}
                        </div>
                        <span className="font-bold text-[#1F1A17] tabular-nums">
                          {formatINR(
                            (item.price_snapshot +
                              item.modifiers_snapshot.reduce(
                                (s, m) => s + (m.extra_price || 0),
                                0
                              )) *
                              item.qty
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Discounts & Adjustments */}
                <div className="bg-[#FAF7F2] rounded-xl p-3.5 border border-[#E7DFD3] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1F1A17] flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-[#B8402A]" />
                      Discount / Offer
                    </span>
                    <div className="flex items-center gap-1 text-[11px]">
                      <button
                        onClick={() => {
                          setDiscountType("none");
                          setDiscountValue(0);
                        }}
                        className={`px-2 py-0.5 rounded font-bold transition ${
                          discountType === "none"
                            ? "bg-[#1F1A17] text-white"
                            : "bg-white text-[#6F655C] border border-[#E7DFD3]"
                        }`}
                      >
                        None
                      </button>
                      <button
                        onClick={() => setDiscountType("percentage")}
                        className={`px-2 py-0.5 rounded font-bold transition ${
                          discountType === "percentage"
                            ? "bg-[#1F1A17] text-white"
                            : "bg-white text-[#6F655C] border border-[#E7DFD3]"
                        }`}
                      >
                        %
                      </button>
                      <button
                        onClick={() => setDiscountType("flat")}
                        className={`px-2 py-0.5 rounded font-bold transition ${
                          discountType === "flat"
                            ? "bg-[#1F1A17] text-white"
                            : "bg-white text-[#6F655C] border border-[#E7DFD3]"
                        }`}
                      >
                        ₹ Flat
                      </button>
                    </div>
                  </div>

                  {discountType !== "none" && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max={discountType === "percentage" ? "100" : "10000"}
                        value={discountValue || ""}
                        onChange={(e) => setDiscountValue(Number(e.target.value) || 0)}
                        placeholder={discountType === "percentage" ? "e.g. 10%" : "e.g. ₹50"}
                        className="w-32 text-xs px-3 py-1.5 rounded-lg border border-[#E7DFD3] bg-white focus:outline-none focus:ring-2 focus:ring-[#B8402A]"
                      />
                      <span className="text-xs text-[#6F655C]">
                        {discountType === "percentage" ? "% of subtotal" : "₹ flat deduction"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Authoritative Tax & Grand Total Breakdown */}
                <div className="space-y-1.5 text-xs text-[#6F655C] border-t border-[#E7DFD3] pt-3">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-[#1F1A17] tabular-nums">
                      {formatINR(billBreakdown.itemsSubtotal)}
                    </span>
                  </div>

                  {billBreakdown.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount</span>
                      <span className="tabular-nums">
                        -{formatINR(billBreakdown.discountAmount)}
                      </span>
                    </div>
                  )}

                  {restaurant.gst_enabled && billBreakdown.taxTotal > 0 && (
                    <>
                      <div className="flex justify-between text-[11px]">
                        <span>CGST ({billBreakdown.cgstRate}%)</span>
                        <span className="tabular-nums">{formatINR(billBreakdown.cgstAmount)}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span>SGST ({billBreakdown.sgstRate}%)</span>
                        <span className="tabular-nums">{formatINR(billBreakdown.sgstAmount)}</span>
                      </div>
                    </>
                  )}

                  {billBreakdown.roundOff !== 0 && (
                    <div className="flex justify-between text-[11px]">
                      <span>Round Off</span>
                      <span className="tabular-nums">
                        {billBreakdown.roundOff > 0 ? "+" : ""}
                        {formatINR(billBreakdown.roundOff)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between items-baseline pt-2 border-t border-[#E7DFD3] font-bold text-[#1F1A17]">
                    <span className="text-sm">GRAND TOTAL</span>
                    <span className="text-xl font-black text-[#B8402A] font-display tabular-nums">
                      {formatINR(billBreakdown.grandTotal)}
                    </span>
                  </div>
                </div>

                {/* Payment Mode Selector */}
                <div className="space-y-3 pt-2 border-t border-[#E7DFD3]">
                  <label className="text-xs font-bold text-[#1F1A17] block">
                    Payment Method
                  </label>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMode("upi")}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        paymentMode === "upi"
                          ? "bg-purple-50 border-purple-400 text-purple-900 ring-2 ring-purple-200"
                          : "bg-white border-[#E7DFD3] text-[#1F1A17] hover:bg-slate-50"
                      }`}
                    >
                      <QrCode className="w-4 h-4 text-purple-700" />
                      <span>100% UPI</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode("cash")}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        paymentMode === "cash"
                          ? "bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-200"
                          : "bg-white border-[#E7DFD3] text-[#1F1A17] hover:bg-slate-50"
                      }`}
                    >
                      <Banknote className="w-4 h-4 text-emerald-700" />
                      <span>100% Cash</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMode("split")}
                      className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                        paymentMode === "split"
                          ? "bg-blue-50 border-blue-400 text-blue-900 ring-2 ring-blue-200"
                          : "bg-white border-[#E7DFD3] text-[#1F1A17] hover:bg-slate-50"
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-blue-700" />
                      <span>Split Payment</span>
                    </button>
                  </div>

                  {/* Split Inputs */}
                  {paymentMode === "split" && (
                    <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E7DFD3] space-y-2">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-[#6F655C] block mb-1">
                            Cash Portion (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={splitCashAmount}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              setSplitCashAmount(val);
                              setSplitUpiAmount(Math.max(billBreakdown.grandTotal - val, 0));
                            }}
                            className="w-full text-xs px-3 py-2 rounded-lg border border-[#E7DFD3] bg-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-[#6F655C] block mb-1">
                            UPI Portion (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={splitUpiAmount}
                            onChange={(e) => {
                              const val = Number(e.target.value) || 0;
                              setSplitUpiAmount(val);
                              setSplitCashAmount(Math.max(billBreakdown.grandTotal - val, 0));
                            }}
                            className="w-full text-xs px-3 py-2 rounded-lg border border-[#E7DFD3] bg-white font-bold"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between text-[11px] font-bold text-[#6F655C] pt-1">
                        <span>Total Allocated: ₹{splitCashAmount + splitUpiAmount}</span>
                        <span
                          className={
                            splitCashAmount + splitUpiAmount === billBreakdown.grandTotal
                              ? "text-emerald-700"
                              : "text-rose-600"
                          }
                        >
                          {splitCashAmount + splitUpiAmount === billBreakdown.grandTotal
                            ? "✓ Fully Balanced"
                            : `Diff: ₹${Math.abs(
                                billBreakdown.grandTotal - (splitCashAmount + splitUpiAmount)
                              )}`}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Optional UPI Ref */}
                  {(paymentMode === "upi" || paymentMode === "split") && (
                    <div>
                      <input
                        type="text"
                        value={upiReference}
                        onChange={(e) => setUpiReference(e.target.value)}
                        placeholder="Optional UPI Reference / UTR Number..."
                        className="w-full text-xs px-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white"
                      />
                    </div>
                  )}
                </div>

                {/* Settle Error Notice */}
                {settleError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-3 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{settleError}</span>
                  </div>
                )}

                {/* Action Buttons: Show UPI QR & Settle */}
                <div className="flex gap-2 pt-2">
                  {restaurant.upi_id && (
                    <button
                      type="button"
                      onClick={() => setShowUpiModal(true)}
                      className="px-4 py-3 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] hover:bg-slate-100 text-xs font-bold text-[#1F1A17] flex items-center gap-2 transition"
                    >
                      <QrCode className="w-4 h-4 text-purple-700" />
                      <span>Show UPI QR</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSettleBill}
                    disabled={isSettling}
                    className="flex-1 py-3 px-4 rounded-xl bg-[#B8402A] text-white text-xs font-bold hover:bg-[#A03520] active:scale-[0.98] transition shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>
                      {isSettling
                        ? "Settling Bill..."
                        : `Settle & Print (${formatINR(billBreakdown.grandTotal)})`}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-[#6F655C] space-y-2">
                <Receipt className="w-10 h-10 mx-auto text-[#6F655C]/40" />
                <p className="text-sm font-semibold text-[#1F1A17]">No Order Selected</p>
                <p className="text-xs">
                  Select an active unbilled table from the left pane to generate and settle its bill.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SETTLED BILLS HISTORY TAB */
        <div className="bg-white rounded-2xl p-5 border border-[#E7DFD3] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#1F1A17] font-display">
                Settled Bills & Receipts
              </h2>
              <p className="text-xs text-[#6F655C]">
                History of completed invoices with reprint capability.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#6F655C] absolute left-3 top-2.5" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search bill # or table..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#E7DFD3] bg-[#FAF7F2] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E7DFD3] text-[#6F655C] font-semibold">
                  <th className="py-2.5 px-3">Bill Number</th>
                  <th className="py-2.5 px-3">Table / Source</th>
                  <th className="py-2.5 px-3">Items</th>
                  <th className="py-2.5 px-3">Payment Method</th>
                  <th className="py-2.5 px-3 text-right">Grand Total</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DFD3]">
                {filteredSettledBills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#6F655C]">
                      No settled bills found.
                    </td>
                  </tr>
                ) : (
                  filteredSettledBills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-[#FAF7F2]/50 transition">
                      <td className="py-3 px-3 font-mono font-bold text-[#1F1A17]">
                        {bill.bill_number}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#1F1A17]">
                        {bill.table_label}
                        <span className="text-[10px] text-[#6F655C] block">
                          Order #{bill.order_no}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#6F655C]">
                        {bill.items.length} item{bill.items.length !== 1 ? "s" : ""}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex flex-wrap gap-1">
                          {bill.payments && bill.payments.length > 0 ? (
                            bill.payments.map((p, idx) => (
                              <span
                                key={idx}
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                                  p.method === "cash"
                                    ? "bg-emerald-50 text-emerald-800"
                                    : "bg-purple-50 text-purple-800"
                                }`}
                              >
                                {p.method}: {formatINR(p.amount)}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              Paid
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-black text-[#1F1A17] tabular-nums">
                        {formatINR(bill.grand_total)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleReprint(bill)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E7DFD3] text-[11px] font-bold text-[#1F1A17] hover:bg-white transition"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#B8402A]" />
                          <span>Reprint</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* UPI QR Modal */}
      {restaurant.upi_id && currentOrder && billBreakdown && (
        <UPIQRModal
          isOpen={showUpiModal}
          onClose={() => setShowUpiModal(false)}
          upiId={restaurant.upi_id}
          payeeName={restaurant.name}
          amount={paymentMode === "split" ? splitUpiAmount : billBreakdown.grandTotal}
          billNumber={currentOrder.order_no}
          onMarkPaidUPI={() => {
            setPaymentMode(paymentMode === "split" ? "split" : "upi");
          }}
        />
      )}

      {/* Printable Receipt Modal */}
      <ReceiptModal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        data={receiptData}
        slug={restaurant.slug}
      />
    </div>
  );
}
