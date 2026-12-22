"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { formatINR } from "@/lib/money";
import { Smartphone, Download, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UpiQrGeneratorClient() {
  const [upiId, setUpiId] = useState("cafemocha@icici");
  const [merchantName, setMerchantName] = useState("Cafe Mocha");
  const [amount, setAmount] = useState<number>(450);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    async function updateQR() {
      if (!upiId.includes("@")) return;
      const cleanUpi = upiId.trim();
      const cleanName = merchantName.trim() || "Cafe Merchant";
      const upiUrl = `upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(
        cleanName
      )}&am=${amount.toFixed(2)}&cu=INR&tn=Bill%20Payment`;

      try {
        const url = await QRCode.toDataURL(upiUrl, {
          margin: 1,
          width: 280,
          color: {
            dark: "#0f1a0c",
            light: "#FFFFFF",
          },
        });
        setQrDataUrl(url);
      } catch (err) {
        console.error("QR Generation error", err);
      }
    }
    updateQR();
  }, [upiId, merchantName, amount]);

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#d7e3d0] shadow-xs space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Controls */}
        <div className="md:col-span-7 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Your Business UPI ID (VPA) *
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. mycafe@okicici or mycafe@hdfcbank"
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Merchant / Outlet Name *
            </label>
            <input
              type="text"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              placeholder="e.g. Roasters Cafe & Bakery"
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0f1a0c] mb-1">
              Bill Amount (₹) *
            </label>
            <input
              type="number"
              min={1}
              max={100000}
              value={amount}
              onChange={(e) => setAmount(Math.max(1, Number(e.target.value)))}
              className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-[#d7e3d0] bg-[#eef7e7] text-[#0f1a0c]"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-1">
            <span className="font-bold block">✓ Direct-to-Bank Settlement</span>
            <p className="text-[11px] leading-relaxed">
              When customers scan this QR using GPay, PhonePe, Paytm, or BHIM, the money transfers directly into your linked bank account with 0% commission.
            </p>
          </div>
        </div>

        {/* QR Preview Card */}
        <div className="md:col-span-5 flex flex-col items-center text-center p-6 bg-[#eef7e7] rounded-3xl border border-[#d7e3d0] space-y-4">
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-[#3b4836] uppercase tracking-wide">
              {merchantName}
            </span>
            <p className="font-display text-2xl font-black text-[#0f1a0c]">
              {formatINR(amount)}
            </p>
          </div>

          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`Dynamic UPI QR for ${formatINR(amount)}`}
              className="w-48 h-48 rounded-2xl border-2 border-white shadow-sm"
            />
          ) : (
            <div className="w-48 h-48 rounded-2xl bg-white border border-[#d7e3d0] flex items-center justify-center text-xs text-muted">
              Generating...
            </div>
          )}

          <div className="space-y-2 w-full">
            <span className="text-[10px] text-[#3b4836] block font-semibold">
              Scan with GPay, PhonePe, Paytm or any UPI app
            </span>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`upi-qr-${amount}.png`}
                className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-white border border-[#d7e3d0] hover:bg-slate-50 text-xs font-bold text-[#0f1a0c] transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download QR PNG</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}