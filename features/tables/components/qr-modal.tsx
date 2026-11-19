"use client";

import { useState } from "react";
import { QrCode, Download, ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QRModalProps {
  restaurantSlug: string;
  tableLabel: string;
  tableSlug: string;
  qrDataUrl: string;
  fullUrl: string;
  triggerButton?: React.ReactNode;
}

export function QRModal({
  restaurantSlug,
  tableLabel,
  tableSlug,
  qrDataUrl,
  fullUrl,
  triggerButton,
}: QRModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${restaurantSlug}-${tableSlug}-qr.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <>
      {triggerButton ? (
        <span onClick={() => setIsOpen(true)} className="inline-block cursor-pointer">
          {triggerButton}
        </span>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(true)}
          className="h-8 px-2.5 text-xs"
        >
          <QrCode className="w-3.5 h-3.5 mr-1 text-primary" />
          QR Code
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-sm bg-surface rounded-[12px] border border-line shadow-lg overflow-hidden text-center">
            {/* Header */}
            <div className="px-5 py-3 border-b border-line flex items-center justify-between text-left">
              <div>
                <h3 className="font-display text-sm font-bold text-ink">
                  {tableLabel} QR Code
                </h3>
                <p className="text-[11px] text-muted">Customer Ordering Link</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* QR Body */}
            <div className="p-6 space-y-4 flex flex-col items-center">
              <div className="p-3 bg-white rounded-[12px] border-2 border-line shadow-xs">
                <img
                  src={qrDataUrl}
                  alt={`${tableLabel} QR Code`}
                  className="w-48 h-48 rounded-[8px]"
                />
              </div>

              <div>
                <p className="font-display font-bold text-base text-ink">{tableLabel}</p>
                <p className="text-xs text-muted font-mono mt-0.5 break-all max-w-[260px] mx-auto">
                  {fullUrl}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-line">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleDownload}
                  className="w-full text-xs"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Download PNG
                </Button>

                <a
                  href={fullUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full"
                >
                  <Button type="button" size="sm" className="w-full text-xs">
                    <ExternalLink className="w-3.5 h-3.5 mr-1" />
                    Open Page
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
