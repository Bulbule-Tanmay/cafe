"use client";

import { useState } from "react";
import {
  QrCode,
  Download,
  ExternalLink,
  Printer,
  Sparkles,
  X,
  Palette,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { TableCardPreview } from "./table-card-preview";
import {
  TableCardTheme,
  THEMES,
  downloadTableCard,
  downloadRawQRCode,
  printTableCard,
} from "../utils/table-card-canvas";

export interface QRModalProps {
  restaurantName?: string;
  restaurantSlug: string;
  tableLabel: string;
  tableSlug: string;
  tableSection?: string | null;
  qrDataUrl: string;
  fullUrl: string;
  triggerButton?: React.ReactNode;
}

export function QRModal({
  restaurantName,
  restaurantSlug,
  tableLabel,
  tableSlug,
  tableSection,
  qrDataUrl,
  fullUrl,
  triggerButton,
}: QRModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState<TableCardTheme>("terracotta");
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const effectiveShopName =
    restaurantName ||
    restaurantSlug
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const handleDownloadCard = async () => {
    try {
      setIsDownloading(true);
      await downloadTableCard({
        restaurantName: effectiveShopName,
        restaurantSlug,
        tableLabel,
        tableSlug,
        tableSection,
        qrDataUrl,
        fullUrl,
        theme,
      });
    } catch (err) {
      console.error("Failed to generate and download standee card:", err);
      alert("Unable to download standee card. Downloading raw QR instead.");
      downloadRawQRCode(qrDataUrl, `${restaurantSlug}-${tableSlug}-qr.png`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadRawQR = () => {
    downloadRawQRCode(qrDataUrl, `${restaurantSlug}-${tableSlug}-raw-qr.png`);
  };

  const handlePrintCard = async () => {
    try {
      setIsPrinting(true);
      await printTableCard({
        restaurantName: effectiveShopName,
        restaurantSlug,
        tableLabel,
        tableSlug,
        tableSection,
        qrDataUrl,
        fullUrl,
        theme,
      });
    } catch (err) {
      console.error("Print card error:", err);
    } finally {
      setIsPrinting(false);
    }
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
          className="h-8 px-2.5 text-xs font-semibold"
        >
          <QrCode className="w-3.5 h-3.5 mr-1 text-primary" />
          QR Standee
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-ink/60 backdrop-blur-xs animate-in fade-in overflow-y-auto">
          <div className="w-full max-w-md bg-surface rounded-[20px] border border-line shadow-2xl overflow-hidden my-auto">
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-line flex items-center justify-between text-left bg-[#eef7e7]">
              <div>
                <h3 className="font-display text-sm font-bold text-ink flex items-center gap-1.5">
                  <span>{tableLabel}</span>
                  <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Table Standee
                  </span>
                </h3>
                <p className="text-[11px] text-muted">{effectiveShopName} &bull; Dine-In QR</p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-white transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 space-y-4">
              {/* Theme Selector */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-ink px-1">
                  <span className="flex items-center gap-1">
                    <Palette className="w-3 h-3 text-primary" />
                    <span>Card Theme &amp; Palette</span>
                  </span>
                  <span className="text-muted font-normal text-[10px]">
                    Prints high-res 1200x1800 (300 DPI)
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(["terracotta", "linen", "midnight"] as TableCardTheme[]).map((t) => {
                    const cfg = THEMES[t];
                    const isSelected = theme === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTheme(t)}
                        className={`px-2.5 py-2 rounded-[10px] text-xs font-semibold border flex items-center justify-between transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5 text-primary shadow-xs font-bold"
                            : "border-line bg-surface text-muted hover:text-ink hover:bg-bg"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span
                            className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                            style={{
                              backgroundColor: cfg.bgSolid,
                            }}
                          />
                          <span>{cfg.badgeLabel}</span>
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-primary shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Card Preview */}
              <div className="bg-[#eef7e7] p-3 rounded-[16px] border border-line overflow-hidden flex items-center justify-center">
                <TableCardPreview
                  restaurantName={effectiveShopName}
                  restaurantSlug={restaurantSlug}
                  tableLabel={tableLabel}
                  tableSlug={tableSlug}
                  tableSection={tableSection}
                  qrDataUrl={qrDataUrl}
                  fullUrl={fullUrl}
                  theme={theme}
                />
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                {/* Primary: Download Standee Card */}
                <Button
                  type="button"
                  size="sm"
                  onClick={handleDownloadCard}
                  disabled={isDownloading}
                  className="w-full text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] text-white flex items-center justify-center gap-1.5 py-2.5 shadow-sm"
                >
                  {isDownloading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Generating High-Res Card...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>Download Branded Standee Card (PNG)</span>
                      <Sparkles className="w-3.5 h-3.5 ml-0.5 text-amber-200" />
                    </>
                  )}
                </Button>

                {/* Secondary Actions: Print Card, Download Raw QR, Test Menu */}
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handlePrintCard}
                    disabled={isPrinting}
                    className="text-xs font-semibold"
                    title="Print 4x6 table card directly"
                  >
                    {isPrinting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <Printer className="w-3.5 h-3.5 mr-1" />
                        Print Card
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleDownloadRawQR}
                    className="text-xs font-semibold text-muted hover:text-ink"
                    title="Download pure QR code without frame (for external graphic design)"
                  >
                    <QrCode className="w-3.5 h-3.5 mr-1" />
                    Raw QR
                  </Button>

                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full"
                  >
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="w-full text-xs font-semibold"
                      title="Open and preview customer menu link"
                    >
                      <ExternalLink className="w-3.5 h-3.5 mr-1" />
                      Test URL
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
