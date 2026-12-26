"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { formatINR, calculateBill } from "@/lib/money";
import { ActiveBillableOrder, PaymentEntry, PrintableReceiptData } from "../types";
import { settleBillAction, getWalletBalanceAction, getActiveBillsAction } from "../actions";
import { addItemsByStaffAction, removeOrderItemAction } from "@/features/orders/add-items-actions";
import { AddItemsDialog } from "@/features/orders/components/add-items-dialog";
import { calculateRoundup, ROUNDUP_MAX_INR } from "@/lib/wallet";
import { normalizeIndianPhone } from "@/lib/phone";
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
  Clock,
  Percent,
  AlertCircle,
  History,
  UtensilsCrossed,
  Wallet,
  Gift,
  CheckCircle2,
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
    roundup_enabled?: boolean;
    roundup_max_inr?: number;
  };
  initialActiveOrders: ActiveBillableOrder[];
  initialSettledBills: ActiveBillableOrder[];
  canRemoveItems?: boolean;
}

export function BillingView({
  restaurant,
  initialActiveOrders,
  initialSettledBills,
  canRemoveItems = false,
}: BillingViewProps) {
  const [showAddItems, setShowAddItems] = useState(false);
  const [activeOrders, setActiveOrders] = useState<ActiveBillableOrder[]>(initialActiveOrders);
  const [settledBills, setSettledBills] = useState<ActiveBillableOrder[]>(initialSettledBills);

  // Active view tab: "active" | "history"
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  // Mobile master-detail pane state (desktop shows both side-by-side)
  const [mobilePane, setMobilePane] = useState<"list" | "bill">("list");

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

  // Customer phone & wallet rewards state
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [isLoadingWallet, setIsLoadingWallet] = useState<boolean>(false);
  const [walletRedeemAmount, setWalletRedeemAmount] = useState<number>(0);

  // Cash tender & round-up reward state
  const [cashReceived, setCashReceived] = useState<number | string>("");
  const [applyRoundupReward, setApplyRoundupReward] = useState<boolean>(true);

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

  // Keep unpaid orders current, so added items reach the bill without reloading.
  // Paused while a payment is in progress; the server rejects a stale total anyway.
  const refreshActiveOrders = useCallback(async () => {
    const res = await getActiveBillsAction(restaurant.slug);
    if (res.success && res.data) {
      const next = res.data;
      setActiveOrders((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    }
  }, [restaurant.slug]);

  useEffect(() => {
    if (isSettling || showUpiModal) return;
    const timer = setInterval(() => void refreshActiveOrders().catch(() => {}), 5000);
    return () => clearInterval(timer);
  }, [isSettling, showUpiModal, refreshActiveOrders]);

  const handleRemoveItem = async (itemId: string, name: string) => {
    if (!window.confirm(`Remove 1 × ${name} from this order?`)) return;
    const res = await removeOrderItemAction(restaurant.slug, itemId);
    setSettleError(res.success ? null : res.error || "Failed to remove item");
    await refreshActiveOrders();
  };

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

  // Net remaining due after wallet redemption
  const netBillDue = useMemo(() => {
    if (!billBreakdown) return 0;
    return Math.max(0, billBreakdown.grandTotal - walletRedeemAmount);
  }, [billBreakdown, walletRedeemAmount]);

  // Synchronize customer phone and fetch wallet balance whenever selected order changes
  useEffect(() => {
    if (currentOrder) {
      const initialPhone = currentOrder.customer_phone || "";
      Promise.resolve().then(() => {
        setCustomerPhone(initialPhone);
        setWalletRedeemAmount(0);
        setCashReceived("");
        setApplyRoundupReward(true);
        if (Number(currentOrder.discount_total || 0) > 0) {
          setDiscountType("flat");
          setDiscountValue(Number(currentOrder.discount_total));
        } else {
          setDiscountType("none");
          setDiscountValue(0);
        }
      });

      if (initialPhone) {
        const norm = normalizeIndianPhone(initialPhone);
        if (norm.isValid && norm.normalized) {
          const validPhone = norm.normalized;
          Promise.resolve().then(() => {
            setIsLoadingWallet(true);
            getWalletBalanceAction(restaurant.slug, validPhone)
              .then((res) => {
                if (res.success && res.data) {
                  setWalletBalance(res.data.balance);
                } else {
                  setWalletBalance(0);
                }
              })
              .catch(() => setWalletBalance(0))
              .finally(() => setIsLoadingWallet(false));
          });
        } else {
          Promise.resolve().then(() => setWalletBalance(0));
        }
      } else {
        Promise.resolve().then(() => setWalletBalance(0));
      }
    }
    // Only reset inputs when the order, its discount or its phone changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOrderId, currentOrder?.id, currentOrder?.discount_total, currentOrder?.customer_phone, restaurant.slug]);

  // Function to manually re-query wallet balance on phone change
  const handleLookupWallet = async (phone: string) => {
    const norm = normalizeIndianPhone(phone);
    if (norm.isValid && norm.normalized) {
      setIsLoadingWallet(true);
      try {
        const res = await getWalletBalanceAction(restaurant.slug, norm.normalized);
        if (res.success && res.data) {
          setWalletBalance(res.data.balance);
        } else {
          setWalletBalance(0);
        }
      } catch {
        setWalletBalance(0);
      } finally {
        setIsLoadingWallet(false);
      }
    } else {
      setWalletBalance(0);
    }
  };

  // Adjust split payment amounts whenever bill grand total or wallet redemption changes
  useEffect(() => {
    if (paymentMode === "split") {
      const half = Math.round(netBillDue / 2);
      Promise.resolve().then(() => {
        setSplitCashAmount(half);
        setSplitUpiAmount(netBillDue - half);
      });
    }
  }, [netBillDue, paymentMode]);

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
    const paymentsPayload: PaymentEntry[] = [];

    // 1. If wallet rewards were redeemed
    if (walletRedeemAmount > 0) {
      paymentsPayload.push({
        method: "wallet",
        amount: walletRedeemAmount,
      });
    }

    const netRemaining = Math.max(0, billBreakdown.grandTotal - walletRedeemAmount);

    let effectiveRoundup = 0;
    let effectiveChangeReturned = 0;

    if (netRemaining > 0) {
      if (paymentMode === "cash") {
        const receivedNum = Number(cashReceived) || netRemaining;
        if (receivedNum > netRemaining) {
          const diff = receivedNum - netRemaining;
          const roundupCalc = calculateRoundup(
            netRemaining,
            receivedNum,
            restaurant.roundup_max_inr ?? ROUNDUP_MAX_INR
          );
          if (applyRoundupReward && customerPhone) {
            effectiveRoundup = roundupCalc.eligibleRoundup;
          }
          effectiveChangeReturned = diff - effectiveRoundup;
        }

        paymentsPayload.push({
          method: "cash",
          amount: netRemaining,
          amount_received: receivedNum > netRemaining ? receivedNum : undefined,
          change_returned: effectiveChangeReturned > 0 ? effectiveChangeReturned : undefined,
          roundup_credit: effectiveRoundup > 0 ? effectiveRoundup : undefined,
        });
      } else if (paymentMode === "upi") {
        paymentsPayload.push({
          method: "upi",
          amount: netRemaining,
          reference: upiReference || undefined,
        });
      } else {
        // Split payment
        const totalSplit = splitCashAmount + splitUpiAmount;
        if (Math.abs(totalSplit - netRemaining) > 0.05) {
          setIsSettling(false);
          setSettleError(
            `Split amounts (₹${totalSplit}) do not equal Net Due (₹${netRemaining})`
          );
          return;
        }

        if (splitCashAmount > 0) {
          const receivedNum = Number(cashReceived) || splitCashAmount;
          if (receivedNum > splitCashAmount) {
            const diff = receivedNum - splitCashAmount;
            const roundupCalc = calculateRoundup(
              splitCashAmount,
              receivedNum,
              restaurant.roundup_max_inr ?? ROUNDUP_MAX_INR
            );
            if (applyRoundupReward && customerPhone) {
              effectiveRoundup = roundupCalc.eligibleRoundup;
            }
            effectiveChangeReturned = diff - effectiveRoundup;
          }

          paymentsPayload.push({
            method: "cash",
            amount: splitCashAmount,
            amount_received: receivedNum > splitCashAmount ? receivedNum : undefined,
            change_returned: effectiveChangeReturned > 0 ? effectiveChangeReturned : undefined,
            roundup_credit: effectiveRoundup > 0 ? effectiveRoundup : undefined,
          });
        }
        if (splitUpiAmount > 0) {
          paymentsPayload.push({
            method: "upi",
            amount: splitUpiAmount,
            reference: upiReference || undefined,
          });
        }
      }
    }

    const res = await settleBillAction(restaurant.slug, {
      order_id: currentOrder.id,
      discount_type: discountType,
      discount_value: discountValue,
      service_charge_percent: serviceChargePercent,
      payments: paymentsPayload,
      roundup_credit: effectiveRoundup,
      amount_received: Number(cashReceived) || undefined,
      customer_phone: customerPhone || undefined,
      wallet_redeem_amount: walletRedeemAmount,
    });

    setIsSettling(false);

    if (res.success && res.data) {
      const settledOrder: ActiveBillableOrder = {
        ...currentOrder,
        bill_number: res.data.billNumber,
        grand_total: res.data.grandTotal,
        roundup_credit: res.data.roundupCredit,
        wallet_redeemed: walletRedeemAmount,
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
      setMobilePane("list");

      // Reset billing adjustments
      setDiscountType("none");
      setDiscountValue(0);
      setServiceChargePercent(0);
      setUpiReference("");
      setWalletRedeemAmount(0);
      setCashReceived("");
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
      amount_received: p.amount_received ?? undefined,
      change_returned: p.change_returned ?? undefined,
      roundup_credit: p.roundup_credit ?? undefined,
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-[#d7e3d0] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#eef7e7] border border-[#d7e3d0] flex items-center justify-center text-[#167a00]">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#0f1a0c] font-display">
              Billing & Settlement
            </h1>
            <p className="text-xs text-[#3b4836]">
              Indian GST tax invoice billing, UPI QR generation, and receipt printing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setActiveTab("active")}
            className={`flex-1 sm:flex-none justify-center whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
              activeTab === "active"
                ? "bg-[#167a00] text-white border-[#167a00] shadow-xs"
                : "bg-white text-[#3b4836] border-[#d7e3d0] hover:bg-[#eef7e7]"
            }`}
          >
            Unbilled ({activeOrders.length})
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex-1 sm:flex-none justify-center whitespace-nowrap px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              activeTab === "history"
                ? "bg-[#167a00] text-white border-[#167a00] shadow-xs"
                : "bg-white text-[#3b4836] border-[#d7e3d0] hover:bg-[#eef7e7]"
            }`}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span>Bill History</span>
          </button>
        </div>
      </div>

      {activeTab === "active" ? (
        /* TWO-PANE BILLING TERMINAL */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* LEFT PANE: ACTIVE UNBILLED ORDERS (5 cols) */}
          <div className={`lg:col-span-5 bg-white rounded-2xl p-4 border border-[#d7e3d0] shadow-xs space-y-4 ${mobilePane === "bill" ? "hidden lg:block" : "block"}`}>
            {/* Search & Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#3b4836] absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={activeSearch}
                  onChange={(e) => setActiveSearch(e.target.value)}
                  placeholder="Search table or order #..."
                  className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167a00]"
                />
              </div>

              <div className="flex items-center gap-1.5 text-[11px]">
                {(["all", "table", "takeaway"] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setTypeFilter(filter)}
                    className={`px-2.5 py-1 rounded-lg font-bold capitalize transition ${
                      typeFilter === filter
                        ? "bg-[#0f1a0c] text-white"
                        : "bg-[#eef7e7] text-[#3b4836] hover:bg-slate-100"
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
                <div className="text-center py-12 text-[#3b4836] text-xs space-y-2">
                  <UtensilsCrossed className="w-8 h-8 mx-auto text-[#3b4836]/40" />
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
                        setMobilePane("bill");
                        if (Number(order.discount_total || 0) > 0) {
                          setDiscountType("flat");
                          setDiscountValue(Number(order.discount_total));
                        } else {
                          setDiscountType("none");
                          setDiscountValue(0);
                        }
                        setSettleError(null);
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition flex items-center justify-between ${
                        isSelected
                          ? "bg-[#eef7e7] border-[#167a00] ring-2 ring-[#167a00]/20 shadow-xs"
                          : "bg-white border-[#d7e3d0] hover:border-slate-300"
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-[#0f1a0c] font-display">
                            {order.table_label}
                          </span>
                          <span className="text-[10px] font-bold text-[#3b4836]">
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
                        <p className="text-[11px] text-[#3b4836] mt-0.5">
                          {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                          {order.customer_name ? ` • ${order.customer_name}` : ""}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-extrabold text-[#0f1a0c] block">
                          {formatINR(order.grand_total)}
                        </span>
                        {Number(order.push_cashback_credit || 0) > 0 && (
                          <span className="inline-block text-[9px] font-bold text-[#167a00] bg-[#eef7e7] border border-[#167a00]/25 px-1.5 py-0.5 rounded mt-0.5">
                            Cashback +{formatINR(Number(order.push_cashback_credit))}
                          </span>
                        )}
                        <span className="text-[10px] text-[#3b4836] font-semibold block">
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
          <div className={`lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 border border-[#d7e3d0] shadow-xs space-y-4 sm:space-y-5 ${mobilePane === "list" ? "hidden lg:block" : "block"}`}>
            {/* Mobile Back Button */}
            <button
              type="button"
              onClick={() => setMobilePane("list")}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-bold text-[#3b4836] hover:text-[#0f1a0c] pb-2 border-b border-[#d7e3d0] w-full"
            >
              <span>← Back to Unbilled Orders ({activeOrders.length})</span>
            </button>

            {currentOrder && billBreakdown ? (
              <>
                {/* Order Header */}
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#d7e3d0] pb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h2 className="text-base font-black text-[#0f1a0c] font-display">
                        Bill for {currentOrder.table_label}
                      </h2>
                      <span className="text-xs font-bold text-[#3b4836]">
                        (Order #{currentOrder.order_no})
                      </span>
                    </div>
                    {currentOrder.customer_name && (
                      <p className="text-xs text-[#3b4836] mt-0.5">
                        Guest: <strong className="text-[#0f1a0c]">{currentOrder.customer_name}</strong>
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
                <div className="space-y-2 border border-[#d7e3d0] rounded-xl p-3 bg-[#eef7e7]/40">
                  <div className="flex justify-between text-[11px] font-bold text-[#3b4836] uppercase border-b border-[#d7e3d0] pb-1.5">
                    <span>Item</span>
                    <span>Amount</span>
                  </div>

                  <div className="space-y-1.5 max-h-48 overflow-y-auto divide-y divide-[#d7e3d0]/60 pr-1">
                    {currentOrder.items.map((item, idx) => (
                      <div key={item.id || idx} className="pt-1.5 flex justify-between text-xs">
                        <div>
                          <span className="font-semibold text-[#0f1a0c]">
                            <strong className="text-[#167a00] mr-1.5">{item.qty}×</strong>
                            {item.name_snapshot}
                          </span>
                          {item.modifiers_snapshot && item.modifiers_snapshot.length > 0 && (
                            <p className="text-[10px] text-[#3b4836] pl-5">
                              {item.modifiers_snapshot.map((m) => m.name).join(", ")}
                            </p>
                          )}
                        </div>
                        <span className="font-bold text-[#0f1a0c] tabular-nums flex items-start gap-1.5">
                          {formatINR(
                            (item.price_snapshot +
                              item.modifiers_snapshot.reduce(
                                (s, m) => s + (m.extra_price || 0),
                                0
                              )) *
                              item.qty
                          )}
                          {canRemoveItems && (
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id, item.name_snapshot)}
                              className="px-1 text-slate-400 hover:text-rose-600"
                              title="Remove one"
                              aria-label={`Remove one ${item.name_snapshot}`}
                            >
                              −
                            </button>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                  {/* Takeaway orders have no table */}
                  {currentOrder.table_id && (
                    <button
                      type="button"
                      onClick={() => setShowAddItems(true)}
                      className="w-full py-1.5 rounded-lg border border-dashed border-[#167a00] text-[#167a00] text-[11px] font-bold bg-white hover:bg-[#eef7e7]"
                    >
                      + Add item
                    </button>
                  )}
                </div>

                {showAddItems && (
                  <AddItemsDialog
                    slug={restaurant.slug}
                    title={`Add to ${currentOrder.table_label} #${currentOrder.order_no}`}
                    onSubmit={(items, requestId) =>
                      addItemsByStaffAction(restaurant.slug, { order_id: currentOrder.id, request_id: requestId, items })
                    }
                    onAdded={() => void refreshActiveOrders()}
                    onClose={() => setShowAddItems(false)}
                  />
                )}

                {/* Discounts & Adjustments */}
                <div className="bg-[#eef7e7] rounded-xl p-3.5 border border-[#d7e3d0] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0f1a0c] flex items-center gap-1.5">
                      <Percent className="w-3.5 h-3.5 text-[#167a00]" />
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
                            ? "bg-[#0f1a0c] text-white"
                            : "bg-white text-[#3b4836] border border-[#d7e3d0]"
                        }`}
                      >
                        None
                      </button>
                      <button
                        onClick={() => setDiscountType("percentage")}
                        className={`px-2 py-0.5 rounded font-bold transition ${
                          discountType === "percentage"
                            ? "bg-[#0f1a0c] text-white"
                            : "bg-white text-[#3b4836] border border-[#d7e3d0]"
                        }`}
                      >
                        %
                      </button>
                      <button
                        onClick={() => setDiscountType("flat")}
                        className={`px-2 py-0.5 rounded font-bold transition ${
                          discountType === "flat"
                            ? "bg-[#0f1a0c] text-white"
                            : "bg-white text-[#3b4836] border border-[#d7e3d0]"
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
                        className="w-32 text-xs px-3 py-1.5 rounded-lg border border-[#d7e3d0] bg-white focus:outline-none focus:ring-2 focus:ring-[#167a00]"
                      />
                      <span className="text-xs text-[#3b4836]">
                        {discountType === "percentage" ? "% of subtotal" : "₹ flat deduction"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Diner Phone & Loyalty Rewards */}
                <div className="bg-[#eef7e7] rounded-xl p-3.5 border border-[#d7e3d0] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0f1a0c] flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-[#167a00]" />
                      Diner Mobile &amp; Rewards
                    </span>
                    {isLoadingWallet && (
                      <span className="text-[10px] text-[#3b4836] animate-pulse">Checking balance...</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomerPhone(val);
                        if (val.replace(/\D/g, "").length >= 10) {
                          handleLookupWallet(val);
                        }
                      }}
                      onBlur={() => handleLookupWallet(customerPhone)}
                      placeholder="10-digit mobile number..."
                      className="flex-1 text-xs px-3 py-1.5 rounded-lg border border-[#d7e3d0] bg-white font-mono focus:outline-none focus:ring-2 focus:ring-[#167a00]"
                    />
                    <button
                      type="button"
                      onClick={() => handleLookupWallet(customerPhone)}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white border border-[#d7e3d0] text-[#0f1a0c] hover:bg-slate-50 transition"
                    >
                      Check
                    </button>
                  </div>

                  {/* Wallet Balance Display & Redemption */}
                  {walletBalance > 0 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs animate-in fade-in">
                      <div className="space-y-0.5">
                        <span className="font-bold text-amber-900 flex items-center gap-1">
                          <Gift className="w-3.5 h-3.5 text-amber-600" />
                          Reward Balance: {formatINR(walletBalance)}
                        </span>
                        <p className="text-[10px] text-amber-700">
                          {walletRedeemAmount > 0
                            ? `₹${walletRedeemAmount} applied as reward payment`
                            : "Can be applied towards this bill"}
                        </p>
                      </div>

                      {walletRedeemAmount > 0 ? (
                        <button
                          type="button"
                          onClick={() => setWalletRedeemAmount(0)}
                          className="px-2.5 py-1 text-[11px] font-bold rounded bg-white text-rose-700 border border-rose-200 hover:bg-rose-50"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setWalletRedeemAmount(Math.min(walletBalance, billBreakdown.grandTotal))
                          }
                          className="px-2.5 py-1 text-[11px] font-bold rounded bg-amber-600 text-white hover:bg-amber-700 shadow-xs"
                        >
                          Apply ₹{Math.min(walletBalance, billBreakdown.grandTotal)}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Authoritative Tax & Grand Total Breakdown */}
                <div className="space-y-1.5 text-xs text-[#3b4836] border-t border-[#d7e3d0] pt-3">
                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-semibold text-[#0f1a0c] tabular-nums">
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

                  <div className="flex justify-between items-baseline pt-2 border-t border-[#d7e3d0] font-bold text-[#0f1a0c]">
                    <span className="text-sm">GRAND TOTAL</span>
                    <span className="text-xl font-black text-[#167a00] font-display tabular-nums">
                      {formatINR(billBreakdown.grandTotal)}
                    </span>
                  </div>

                  {Number(currentOrder.push_cashback_credit || 0) > 0 && (
                    <div className="flex justify-between items-center text-xs font-bold text-[#167a00] bg-[#eef7e7] border border-[#167a00]/25 rounded-lg px-2.5 py-1.5">
                      <span>Notification Cashback Credited (Wallet)</span>
                      <span className="tabular-nums">
                        +{formatINR(Number(currentOrder.push_cashback_credit))}
                      </span>
                    </div>
                  )}

                  {walletRedeemAmount > 0 && (
                    <div className="pt-1.5 border-t border-dashed border-[#d7e3d0] space-y-1">
                      <div className="flex justify-between text-amber-700 font-bold">
                        <span>Rewards Redeemed</span>
                        <span className="tabular-nums">-{formatINR(walletRedeemAmount)}</span>
                      </div>
                      <div className="flex justify-between items-baseline font-bold text-[#0f1a0c]">
                        <span className="text-xs uppercase tracking-wider">Net Amount Due</span>
                        <span className="text-lg font-black text-emerald-700 font-display tabular-nums">
                          {formatINR(netBillDue)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Mode Selector */}
                <div className="space-y-3 pt-2 border-t border-[#d7e3d0]">
                  <label className="text-xs font-bold text-[#0f1a0c] block">
                    Payment Method {netBillDue === 0 ? "(Fully Paid by Rewards)" : ""}
                  </label>

                  {netBillDue === 0 ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs flex items-center justify-between text-emerald-900 font-bold">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        100% of bill covered by Diner Rewards!
                      </span>
                      <span className="font-mono text-sm">{formatINR(walletRedeemAmount)}</span>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMode("upi")}
                          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-1.5 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold transition ${
                            paymentMode === "upi"
                              ? "bg-purple-50 border-purple-400 text-purple-900 ring-2 ring-purple-200"
                              : "bg-white border-[#d7e3d0] text-[#0f1a0c] hover:bg-slate-50"
                          }`}
                        >
                          <QrCode className="w-4 h-4 text-purple-700 shrink-0" />
                          <span className="hidden sm:inline">100% UPI</span>
                          <span className="sm:hidden">UPI</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMode("cash")}
                          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-1.5 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold transition ${
                            paymentMode === "cash"
                              ? "bg-emerald-50 border-emerald-400 text-emerald-900 ring-2 ring-emerald-200"
                              : "bg-white border-[#d7e3d0] text-[#0f1a0c] hover:bg-slate-50"
                          }`}
                        >
                          <Banknote className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span className="hidden sm:inline">100% Cash</span>
                          <span className="sm:hidden">Cash</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMode("split")}
                          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-1.5 sm:px-3 rounded-xl border text-[11px] sm:text-xs font-bold transition ${
                            paymentMode === "split"
                              ? "bg-blue-50 border-blue-400 text-blue-900 ring-2 ring-blue-200"
                              : "bg-white border-[#d7e3d0] text-[#0f1a0c] hover:bg-slate-50"
                          }`}
                        >
                          <CreditCard className="w-4 h-4 text-blue-700 shrink-0" />
                          <span className="hidden sm:inline">Split Payment</span>
                          <span className="sm:hidden">Split</span>
                        </button>
                      </div>

                      {/* Split Inputs */}
                      {paymentMode === "split" && (
                        <div className="bg-[#eef7e7] p-3 rounded-xl border border-[#d7e3d0] space-y-2">
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-[11px] font-semibold text-[#3b4836] block mb-1">
                                Cash Portion (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={splitCashAmount}
                                onChange={(e) => {
                                  const val = Number(e.target.value) || 0;
                                  setSplitCashAmount(val);
                                  setSplitUpiAmount(Math.max(netBillDue - val, 0));
                                }}
                                className="w-full text-xs px-3 py-2 rounded-lg border border-[#d7e3d0] bg-white font-bold"
                              />
                            </div>

                            <div>
                              <label className="text-[11px] font-semibold text-[#3b4836] block mb-1">
                                UPI Portion (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                value={splitUpiAmount}
                                onChange={(e) => {
                                  const val = Number(e.target.value) || 0;
                                  setSplitUpiAmount(val);
                                  setSplitCashAmount(Math.max(netBillDue - val, 0));
                                }}
                                className="w-full text-xs px-3 py-2 rounded-lg border border-[#d7e3d0] bg-white font-bold"
                              />
                            </div>
                          </div>

                          <div className="flex justify-between text-[11px] font-bold text-[#3b4836] pt-1">
                            <span>Total Allocated: ₹{splitCashAmount + splitUpiAmount}</span>
                            <span
                              className={
                                splitCashAmount + splitUpiAmount === netBillDue
                                  ? "text-emerald-700"
                                  : "text-rose-600"
                              }
                            >
                              {splitCashAmount + splitUpiAmount === netBillDue
                                ? "✓ Fully Balanced"
                                : `Diff: ₹${Math.abs(netBillDue - (splitCashAmount + splitUpiAmount))}`}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Cash Tender & Round-Up Calculation */}
                      {(paymentMode === "cash" || (paymentMode === "split" && splitCashAmount > 0)) && (() => {
                        const activeCashDue = paymentMode === "cash" ? netBillDue : splitCashAmount;
                        const recNum = Number(cashReceived) || 0;
                        const diff = Math.max(0, recNum - activeCashDue);
                        const rCalc = calculateRoundup(
                          activeCashDue,
                          recNum,
                          restaurant.roundup_max_inr ?? ROUNDUP_MAX_INR
                        );
                        const eligRoundup = rCalc.eligibleRoundup;
                        const isRoundupActive = applyRoundupReward && Boolean(customerPhone) && eligRoundup > 0;
                        const actualRoundup = isRoundupActive ? eligRoundup : 0;
                        const changeBack = Math.max(0, diff - actualRoundup);

                        const quickNotes = [
                          activeCashDue,
                          Math.ceil(activeCashDue / 100) * 100,
                          Math.ceil(activeCashDue / 500) * 500,
                        ].filter((n, idx, arr) => n >= activeCashDue && arr.indexOf(n) === idx);

                        return (
                          <div className="bg-[#eef7e7] p-3.5 rounded-xl border border-[#d7e3d0] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="text-[11px] font-bold text-[#0f1a0c] flex items-center gap-1.5">
                                <Banknote className="w-3.5 h-3.5 text-emerald-700" />
                                Cash Tendered
                              </label>
                              <div className="flex flex-wrap items-center gap-1">
                                {quickNotes.map((note) => (
                                  <button
                                    key={note}
                                    type="button"
                                    onClick={() => setCashReceived(note)}
                                    className="px-2 py-0.5 rounded text-[10px] font-bold bg-white border border-[#d7e3d0] text-[#0f1a0c] hover:bg-slate-50 transition"
                                  >
                                    ₹{note}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <input
                              type="number"
                              min={activeCashDue}
                              value={cashReceived}
                              onChange={(e) => setCashReceived(e.target.value)}
                              placeholder={`Enter cash handed (₹${activeCashDue})...`}
                              className="w-full text-xs px-3 py-2 rounded-lg border border-[#d7e3d0] bg-white font-bold font-mono focus:outline-none focus:ring-2 focus:ring-[#167a00]"
                            />

                            {recNum > activeCashDue && (
                              <div className="space-y-2 pt-1 border-t border-[#d7e3d0]">
                                <div className="flex justify-between text-xs font-semibold text-[#0f1a0c]">
                                  <span>Gross Change:</span>
                                  <span className="font-mono font-bold">{formatINR(diff)}</span>
                                </div>

                                {restaurant.roundup_enabled !== false && eligRoundup > 0 && (
                                  <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 space-y-1.5">
                                    <label className="flex items-start gap-2 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={applyRoundupReward}
                                        onChange={(e) => setApplyRoundupReward(e.target.checked)}
                                        className="mt-0.5 rounded border-amber-300 text-[#167a00] focus:ring-[#167a00]"
                                      />
                                      <div className="text-xs">
                                        <span className="font-bold text-amber-900 block">
                                          ✨ Voluntary Round-Up: Add ₹{eligRoundup} to diner rewards
                                        </span>
                                        <span className="text-[10px] text-amber-700 block">
                                          Max ₹{restaurant.roundup_max_inr ?? ROUNDUP_MAX_INR} cap per purchase. Credited towards customer&apos;s next visit.
                                        </span>
                                      </div>
                                    </label>

                                    {!customerPhone && (
                                      <p className="text-[10px] text-rose-600 font-semibold pl-5">
                                        ⚠️ Enter customer&apos;s 10-digit mobile number above to credit rewards.
                                      </p>
                                    )}
                                  </div>
                                )}

                                <div className="flex justify-between items-baseline pt-1 text-xs font-bold text-[#0f1a0c]">
                                  <span>Cash Change to Return:</span>
                                  <span className="text-sm font-black text-emerald-700 font-mono">
                                    {formatINR(changeBack)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Optional UPI Ref */}
                      {(paymentMode === "upi" || paymentMode === "split") && (
                        <div>
                          <input
                            type="text"
                            value={upiReference}
                            onChange={(e) => setUpiReference(e.target.value)}
                            placeholder="Optional UPI Reference / UTR Number..."
                            className="w-full text-xs px-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white"
                          />
                        </div>
                      )}
                    </>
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
                <div className="flex flex-col-reverse sm:flex-row gap-2 pt-2">
                  {restaurant.upi_id && (
                    <button
                      type="button"
                      onClick={() => setShowUpiModal(true)}
                      className="w-full sm:w-auto justify-center px-4 py-3 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] hover:bg-slate-100 text-xs font-bold text-[#0f1a0c] flex items-center gap-2 transition"
                    >
                      <QrCode className="w-4 h-4 text-purple-700" />
                      <span>Show UPI QR</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSettleBill}
                    disabled={isSettling}
                    className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] active:scale-[0.98] transition shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>
                      {isSettling
                        ? "Settling Bill..."
                        : walletRedeemAmount >= billBreakdown.grandTotal
                        ? `Settle via Rewards (${formatINR(billBreakdown.grandTotal)})`
                        : `Settle & Print (${formatINR(billBreakdown.grandTotal)})`}
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-[#3b4836] space-y-2">
                <Receipt className="w-10 h-10 mx-auto text-[#3b4836]/40" />
                <p className="text-sm font-semibold text-[#0f1a0c]">No Order Selected</p>
                <p className="text-xs">
                  Select an active unbilled table from the left pane to generate and settle its bill.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* SETTLED BILLS HISTORY TAB */
        <div className="bg-white rounded-2xl p-5 border border-[#d7e3d0] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0f1a0c] font-display">
                Settled Bills & Receipts
              </h2>
              <p className="text-xs text-[#3b4836]">
                History of completed invoices with reprint capability.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#3b4836] absolute left-3 top-2.5" />
              <input
                type="text"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="Search bill # or table..."
                className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Mobile Card List (no horizontal table scroll) */}
          <div className="md:hidden space-y-3">
            {filteredSettledBills.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#3b4836]">
                No settled bills found.
              </p>
            ) : (
              filteredSettledBills.map((bill) => (
                <div
                  key={bill.id}
                  className="p-3.5 rounded-xl border border-[#d7e3d0] bg-[#eef7e7]/40 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-[#0f1a0c] truncate">
                        {bill.bill_number}
                      </p>
                      <p className="text-[11px] font-semibold text-[#3b4836] mt-0.5">
                        {bill.table_label} • Order #{bill.order_no} • {bill.items.length} item{bill.items.length !== 1 ? "s" : ""}
                      </p>
                      {Number(bill.roundup_credit || 0) > 0 && (
                        <span className="inline-block text-[10px] text-amber-700 font-semibold mt-0.5">
                          ✨ +₹{bill.roundup_credit} reward
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-black text-[#0f1a0c] tabular-nums shrink-0">
                      {formatINR(bill.grand_total)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#d7e3d0]/80">
                    <div className="flex flex-wrap gap-1">
                      {bill.payments && bill.payments.length > 0 ? (
                        bill.payments.map((p, idx) => (
                          <span
                            key={idx}
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                              p.method === "cash"
                                ? "bg-emerald-50 text-emerald-800"
                                : p.method === "wallet"
                                ? "bg-amber-100 text-amber-900"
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

                    <button
                      onClick={() => handleReprint(bill)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#d7e3d0] bg-white text-[11px] font-bold text-[#0f1a0c] hover:bg-slate-50 transition"
                    >
                      <Printer className="w-3.5 h-3.5 text-[#167a00]" />
                      <span>Reprint</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#d7e3d0] text-[#3b4836] font-semibold">
                  <th className="py-2.5 px-3">Bill Number</th>
                  <th className="py-2.5 px-3">Table / Source</th>
                  <th className="py-2.5 px-3">Items</th>
                  <th className="py-2.5 px-3">Payment Method</th>
                  <th className="py-2.5 px-3 text-right">Grand Total</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d7e3d0]">
                {filteredSettledBills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-[#3b4836]">
                      No settled bills found.
                    </td>
                  </tr>
                ) : (
                  filteredSettledBills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-[#eef7e7]/50 transition">
                      <td className="py-3 px-3 font-mono font-bold text-[#0f1a0c]">
                        {bill.bill_number}
                        {Number(bill.roundup_credit || 0) > 0 && (
                          <span className="block text-[10px] text-amber-700 font-sans font-semibold">
                            ✨ +₹{bill.roundup_credit} reward
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-semibold text-[#0f1a0c]">
                        {bill.table_label}
                        <span className="text-[10px] text-[#3b4836] block">
                          Order #{bill.order_no}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#3b4836]">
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
                                    : p.method === "wallet"
                                    ? "bg-amber-100 text-amber-900"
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
                      <td className="py-3 px-3 text-right font-black text-[#0f1a0c] tabular-nums">
                        {formatINR(bill.grand_total)}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => handleReprint(bill)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#d7e3d0] text-[11px] font-bold text-[#0f1a0c] hover:bg-white transition"
                        >
                          <Printer className="w-3.5 h-3.5 text-[#167a00]" />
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
