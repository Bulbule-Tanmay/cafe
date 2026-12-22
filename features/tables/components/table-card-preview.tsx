"use client";

import React from "react";
import { TableCardTheme, THEMES, ORDER_STEPS } from "../utils/table-card-canvas";
import { Sparkles, Camera, QrCode } from "lucide-react";

interface TableCardPreviewProps {
  restaurantName: string;
  restaurantSlug: string;
  tableLabel: string;
  tableSlug: string;
  tableSection?: string | null;
  qrDataUrl: string;
  fullUrl: string;
  theme: TableCardTheme;
}

export function TableCardPreview({
  restaurantName,
  restaurantSlug,
  tableLabel,
  tableSlug,
  tableSection,
  qrDataUrl,
  fullUrl,
  theme,
}: TableCardPreviewProps) {
  const currentTheme = THEMES[theme] || THEMES.terracotta;

  const bgStyle: React.CSSProperties =
    theme === "terracotta"
      ? {
          background: "linear-gradient(180deg, #167a00 0%, #0f5c00 100%)",
        }
      : theme === "midnight"
      ? {
          background: "linear-gradient(180deg, #0d140b 0%, #0d140b 100%)",
        }
      : {
          backgroundColor: "#eef7e7",
        };

  const displayUrl = fullUrl.replace(/^https?:\/\//i, "").replace(/\/$/, "");

  return (
    <div
      style={bgStyle}
      className="relative w-full max-w-[340px] mx-auto rounded-[24px] p-5 text-center shadow-xl border-2 transition-all duration-300 select-none overflow-hidden"
    >
      {/* Subtle background ambient circles */}
      {theme !== "linen" && (
        <>
          <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-white/5 pointer-events-none blur-sm" />
          <div className="absolute -bottom-12 -left-12 w-36 h-36 rounded-full bg-white/5 pointer-events-none blur-sm" />
        </>
      )}

      {/* Outer border decoration */}
      <div
        className="absolute inset-1.5 rounded-[20px] pointer-events-none border"
        style={{ borderColor: currentTheme.outerBorder }}
      />

      {/* Header Pill: DINE-IN ORDERING */}
      <div className="relative pt-1 pb-2">
        <div
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase border"
          style={{
            backgroundColor:
              theme === "linen" ? "rgba(184, 64, 42, 0.1)" : "rgba(255, 255, 255, 0.16)",
            borderColor:
              theme === "linen" ? "rgba(184, 64, 42, 0.25)" : "rgba(255, 255, 255, 0.28)",
            color: theme === "linen" ? "#167a00" : "#FFFFFF",
          }}
        >
          <Sparkles className="w-2.5 h-2.5" />
          <span>Dine-In Ordering</span>
        </div>
      </div>

      {/* Shop Name & Subtitle */}
      <div className="relative space-y-1 mb-3">
        <h2
          className="font-display font-black text-xl tracking-tight leading-tight"
          style={{ color: currentTheme.textColor }}
        >
          {restaurantName}
        </h2>
        <p
          className="text-[11px] leading-snug line-clamp-2"
          style={{ color: currentTheme.textMuted }}
        >
          Scan with your phone camera to view menu &amp; order
        </p>
      </div>

      {/* Table Badge */}
      <div className="relative mb-3.5">
        <div
          className="inline-flex items-center justify-center px-4 py-1.5 rounded-full font-display font-black text-sm tracking-wide shadow-sm"
          style={{
            backgroundColor: currentTheme.tableBadgeBg,
            color: currentTheme.tableBadgeText,
          }}
        >
          {tableLabel.toUpperCase()}
          {tableSection && (
            <span className="ml-1 font-semibold opacity-90 text-[11px]">
              &bull; {tableSection.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {/* White QR Code Card Container */}
      <div
        className="relative bg-white rounded-[18px] p-3.5 shadow-md border-2 mx-auto space-y-2"
        style={{ borderColor: currentTheme.cardBorder }}
      >
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-wide text-primary">
          <Camera className="w-3 h-3" />
          <span>POINT CAMERA TO SCAN</span>
        </div>

        <div className="p-1 bg-white rounded-[12px] inline-block mx-auto">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`${tableLabel} QR`}
              className="w-40 h-40 object-contain mx-auto"
            />
          ) : (
            <div className="w-40 h-40 flex items-center justify-center text-xs text-muted bg-surface rounded-[8px]">
              <QrCode className="w-8 h-8 opacity-40" />
            </div>
          )}
        </div>

        <p className="text-[9px] font-mono text-[#3b4836] truncate max-w-[240px] mx-auto">
          {displayUrl}
        </p>
      </div>

      {/* 3-Step Ordering Instructions */}
      <div
        className="relative mt-3 p-2.5 rounded-[14px] border"
        style={{
          backgroundColor: currentTheme.stepsBg,
          borderColor: currentTheme.stepsBorder,
        }}
      >
        <p
          className="text-[9px] font-black uppercase tracking-wider mb-2"
          style={{ color: currentTheme.accent }}
        >
          How To Order In 3 Easy Steps
        </p>

        <div className="grid grid-cols-3 gap-1 text-center">
          {ORDER_STEPS.map((step) => (
            <div key={step.num} className="space-y-0.5">
              <span
                className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-black"
                style={{
                  backgroundColor: currentTheme.accent,
                  color: theme === "midnight" ? "#0d140b" : "#FFFFFF",
                }}
              >
                {step.num}
              </span>
              <p
                className="text-[10px] font-bold leading-tight"
                style={{ color: currentTheme.stepsTitle }}
              >
                {step.title}
              </p>
              <p
                className="text-[8px] leading-tight"
                style={{ color: currentTheme.stepsSub }}
              >
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        <p
          className="text-[8px] font-bold mt-2 pt-1 border-t"
          style={{
            borderColor: currentTheme.footerDivider,
            color: currentTheme.accent,
          }}
        >
          ⚡ Instant 1-tap browser ordering &bull; No app download
        </p>
      </div>

      {/* Co-Branding Footer */}
      <div
        className="relative mt-3 pt-2.5 border-t text-center space-y-0.5"
        style={{ borderColor: currentTheme.footerDivider }}
      >
        <p
          className="text-[10px] font-black tracking-widest uppercase"
          style={{ color: currentTheme.textColor }}
        >
          POWERED BY CRYEMIC
        </p>
        <p
          className="text-[8px] font-medium"
          style={{ color: currentTheme.footerMuted }}
        >
          0% Commission Table Ordering &bull; cryemic.in
        </p>
      </div>
    </div>
  );
}
