"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import {
  sendDinerOtpAction,
  verifyDinerOtpAction,
  getDinerWalletAction,
} from "@/features/orders/actions";
import {
  Sparkles,
  ShieldCheck,
  RotateCw,
  ArrowLeft,
  Store,
  ChevronRight,
  Info,
  Clock,
  CheckCircle2,
  Receipt,
  KeyRound,
} from "lucide-react";

interface WalletData {
  totalBalance: number;
  wallets: Array<{
    restaurantName: string;
    restaurantSlug: string;
    balance: number;
  }>;
  transactions: Array<{
    id: string;
    restaurantName: string;
    type: string;
    amount: number;
    createdAt: string;
  }>;
}

export default function MyRewardsPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "wallet">("phone");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [walletData, setWalletData] = useState<WalletData | null>(null);

  const loadWallet = useCallback(async (phoneToLoad: string) => {
    setLoading(true);
    setErrorMessage(null);
    const res = await getDinerWalletAction(phoneToLoad);
    setLoading(false);
    if (res.success && res.data) {
      setWalletData(res.data);
      setStep("wallet");
    } else {
      setErrorMessage(res.error || "Failed to load wallet details");
    }
  }, []);

  // Check if session token exists or phone stored
  useEffect(() => {
    try {
      const stored = localStorage.getItem("cryemic_diner_phone");
      const isVerified = sessionStorage.getItem("cryemic_diner_verified");
      if (stored && stored.length === 10) {
        window.setTimeout(() => {
          setPhone(stored);
          if (isVerified === stored) {
            void loadWallet(stored);
          }
        }, 0);
      }
    } catch {
      // Ignore
    }
  }, [loadWallet]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, "").slice(-10);
    if (clean.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);

    const res = await sendDinerOtpAction({ phone: clean });
    setLoading(false);
    if (res.success) {
      setStep("otp");
      try {
        localStorage.setItem("cryemic_diner_phone", clean);
      } catch {
        // Ignore
      }
    } else {
      setErrorMessage(res.error || "Failed to send verification code");
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, "").slice(-10);
    const cleanOtp = otp.trim();
    if (cleanOtp.length < 6) {
      setErrorMessage("Please enter the 6-digit OTP code.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);

    const res = await verifyDinerOtpAction({ phone: cleanPhone, code: cleanOtp });
    if (res.success) {
      try {
        sessionStorage.setItem("cryemic_diner_verified", cleanPhone);
      } catch {
        // Ignore
      }
      await loadWallet(cleanPhone);
    } else {
      setLoading(false);
      setErrorMessage(res.error || "Incorrect verification code");
    }
  };

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col items-center pb-20">
      {/* Top Header */}
      <header className="w-full bg-white border-b border-[#d7e3d0] sticky top-0 z-20">
        <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore Cafés</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/my-orders"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3b4836] hover:text-[#0f1a0c] transition"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>My Orders</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full max-w-2xl px-4 pt-6 space-y-6">
        {/* Title Bar */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-700" />
            <span>Round-Up Rewards</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-black text-[#0f1a0c] tracking-tight">
            My Rewards Wallet
          </h1>
          <p className="text-xs text-[#3b4836]">
            Earn up to ₹9 in spare change round-up credit on every purchase. View your balances and redeem at the counter.
          </p>
        </div>

        {/* STEP 1: PHONE INPUT */}
        {step === "phone" && (
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#d7e3d0] shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0f1a0c]">Secure Wallet Access</h2>
                <p className="text-xs text-[#3b4836]">
                  Enter your 10-digit mobile number to receive a one-time verification code.
                </p>
              </div>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-3">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#3b4836]">
                  +91
                </span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                  placeholder="9876543210"
                  className="w-full pl-11 pr-3 py-2.5 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-xs font-mono font-bold text-[#0f1a0c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167a00]"
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-600 font-medium">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={loading || phone.length < 10}
                className="w-full py-2.5 px-4 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending Code...</span>
                  </>
                ) : (
                  <span>Send One-Time Passcode</span>
                )}
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === "otp" && (
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#d7e3d0] shadow-xs space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0f1a0c]">Enter Verification Code</h2>
                <p className="text-xs text-[#3b4836]">
                  Sent to +91 {phone}. <button onClick={() => setStep("phone")} className="text-[#167a00] font-bold hover:underline">Change</button>
                </p>
              </div>
            </div>

            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit OTP (e.g. 123456)"
                className="w-full text-center tracking-widest text-lg font-mono font-bold py-2.5 rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#167a00]"
              />

              {errorMessage && (
                <p className="text-xs text-rose-600 font-medium">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-2.5 px-4 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify &amp; Unlock Wallet</span>
                )}
              </button>
            </form>
          </div>
        )}

        {/* STEP 3: WALLET DASHBOARD */}
        {step === "wallet" && walletData && (
          <div className="space-y-5">
            {/* Total Balance Hero Banner */}
            <div className="bg-gradient-to-br from-amber-500 to-amber-700 text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-bl-full pointer-events-none" />
              <div className="relative z-10 space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Total Round-Up Balance
                </span>
                <div className="font-display text-4xl sm:text-5xl font-black tracking-tight tabular-nums">
                  {formatINR(walletData.totalBalance)}
                </div>
                <p className="text-xs text-amber-100/90 max-w-sm pt-1">
                  Valid across {walletData.wallets.length} participating café{walletData.wallets.length !== 1 ? "s" : ""}.
                </p>
              </div>
            </div>

            {/* How to Redeem Callout */}
            <div className="bg-white rounded-2xl p-4 border border-[#d7e3d0] shadow-xs flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs text-[#3b4836] space-y-1">
                <p className="font-bold text-[#0f1a0c]">How to Redeem at Checkout:</p>
                <p className="leading-relaxed">
                  Mention your mobile number (+91 {phone}) when paying for dine-in or takeaway at the café counter. Your spare change balance can be deducted directly from your bill!
                </p>
                <p className="text-[11px] text-amber-800 font-medium pt-1">
                  ⏳ Note: Round-up rewards expire 90 days after each purchase.
                </p>
              </div>
            </div>

            {/* Café Wallets Breakdown */}
            <section className="space-y-3">
              <h2 className="text-sm font-bold text-[#0f1a0c] uppercase tracking-wider">
                Café Balances ({walletData.wallets.length})
              </h2>

              {walletData.wallets.length === 0 ? (
                <div className="bg-white rounded-2xl p-6 border border-[#d7e3d0] text-center text-xs text-[#3b4836]">
                  No round-up credits earned yet. Round-up rewards will automatically collect here whenever you pay with cash or UPI at participating Cryemic cafés!
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {walletData.wallets.map((w, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-4 border border-[#d7e3d0] shadow-xs flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Store className="w-4 h-4 text-[#167a00]" />
                          <h3 className="font-bold text-sm text-[#0f1a0c] truncate">
                            {w.restaurantName}
                          </h3>
                        </div>
                        <span className="font-display font-black text-sm text-[#167a00] tabular-nums">
                          {formatINR(w.balance)}
                        </span>
                      </div>

                      {w.restaurantSlug && (
                        <Link
                          href={`/${w.restaurantSlug}/takeaway`}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#eef7e7] hover:bg-[#F3EDE2] text-xs font-bold text-[#0f1a0c] border border-[#d7e3d0] transition shadow-2xs"
                        >
                          <span>Order Takeaway</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recent Ledger Transactions */}
            {walletData.transactions.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-sm font-bold text-[#0f1a0c] uppercase tracking-wider">
                  Recent Activity
                </h2>

                <div className="bg-white rounded-2xl p-4 border border-[#d7e3d0] shadow-xs divide-y divide-[#d7e3d0]">
                  {walletData.transactions.map((t) => {
                    const isCredit = t.type === "roundup_credit" || t.type === "push_cashback";
                    return (
                      <div key={t.id} className="py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-[#0f1a0c]">
                            {t.type === "roundup_credit"
                              ? "Round-up Reward Credit"
                              : t.type === "push_cashback"
                              ? "Notification Cashback Credit"
                              : t.type === "redeem"
                              ? "Redeemed at Counter"
                              : "Balance Adjustment"}
                          </p>
                          <p className="text-[11px] text-[#3b4836]">
                            {t.restaurantName} · {new Date(t.createdAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                          </p>
                        </div>
                        <span
                          className={`font-black font-display text-sm tabular-nums ${
                            isCredit ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {isCredit ? "+" : "-"}{formatINR(t.amount)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
