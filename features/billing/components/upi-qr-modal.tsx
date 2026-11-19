"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { formatINR } from "@/lib/money";
import { generateUPIQRCodeDataUrl } from "../utils/upi-qr";
import { X, QrCode, Check, Copy, ExternalLink, Loader2 } from "lucide-react";

interface UPIQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  upiId: string;
  payeeName: string;
  amount: number;
  billNumber?: string;
  onMarkPaidUPI?: () => void;
}

export function UPIQRModal({
  isOpen,
  onClose,
  upiId,
  payeeName,
  amount,
  billNumber,
  onMarkPaidUPI,
}: UPIQRModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen || !upiId || amount <= 0) return;

    let isMounted = true;
    setLoading(true);

    generateUPIQRCodeDataUrl({
      upiId,
      payeeName,
      amount,
      note: billNumber ? `Bill-${billNumber}` : `DineFlow-Bill`,
    })
      .then((url) => {
        if (isMounted) {
          setQrDataUrl(url);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to generate UPI QR code:", err);
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, upiId, payeeName, amount, billNumber]);

  if (!isOpen) return null;

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-[#E7DFD3] space-y-5 animate-in fade-in zoom-in-95 duration-150 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-1">
          <div className="w-10 h-10 rounded-full bg-[#B8402A]/10 text-[#B8402A] flex items-center justify-center mx-auto">
            <QrCode className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[#1F1A17] font-display">
            Scan & Pay with UPI
          </h2>
          <p className="text-xs text-[#6F655C]">
            GPay • PhonePe • Paytm • BHIM • Cred
          </p>
        </div>

        {/* QR Code Container */}
        <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#E7DFD3] flex flex-col items-center justify-center min-h-[260px]">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-xs text-[#6F655C]">
              <Loader2 className="w-6 h-6 animate-spin text-[#B8402A]" />
              <span>Generating UPI QR...</span>
            </div>
          ) : qrDataUrl ? (
            <div className="space-y-3 text-center">
              <div className="bg-white p-2 rounded-xl border border-[#E7DFD3] shadow-xs inline-block">
                <img
                  src={qrDataUrl}
                  alt="UPI QR Code"
                  width={220}
                  height={220}
                  className="rounded-lg"
                />
              </div>

              <div className="space-y-0.5">
                <p className="text-2xl font-black text-[#B8402A] font-display">
                  {formatINR(amount)}
                </p>
                <p className="text-xs font-semibold text-[#1F1A17]">{payeeName}</p>
                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#6F655C]">
                  <span>VPA: {upiId}</span>
                  <button
                    onClick={handleCopyUPI}
                    className="p-0.5 text-slate-500 hover:text-[#B8402A] transition"
                    title="Copy UPI ID"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-rose-600 text-center">
              Could not generate UPI QR code. Please verify the restaurant UPI ID in Settings.
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="space-y-2">
          {onMarkPaidUPI && (
            <button
              onClick={() => {
                onMarkPaidUPI();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Received via UPI (Record Payment)</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-[#E7DFD3] text-xs font-bold text-[#6F655C] hover:bg-slate-50 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
