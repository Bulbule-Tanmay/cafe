"use client";

import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface MetricCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  trendPct?: number; // e.g. 14.5 or -5.2
  trendLabel?: string; // e.g. "vs last 30d"
  sparkline?: number[];
  variant?: "default" | "success" | "warning" | "danger";
}

export function MetricCard({
  label,
  value,
  sub,
  icon: Icon,
  trendPct,
  trendLabel = "vs prev period",
  sparkline,
  variant = "default",
}: MetricCardProps) {
  const isPositive = trendPct !== undefined && trendPct >= 0;

  // Mini inline SVG sparkline
  const renderSparkline = () => {
    if (!sparkline || sparkline.length < 2) return null;
    const min = Math.min(...sparkline);
    const max = Math.max(...sparkline);
    const range = max - min || 1;
    const width = 64;
    const height = 24;

    const points = sparkline
      .map((val, idx) => {
        const x = (idx / (sparkline.length - 1)) * width;
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="w-12 h-6 shrink-0 text-brand-text"
        aria-hidden="true"
      >
        <polyline
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  const getVariantStyles = () => {
    switch (variant) {
      case "warning":
        return "border-warning/50 bg-[#FEF7ED]/50";
      case "danger":
        return "border-danger/50 bg-[#FDF2F2]/50";
      case "success":
        return "border-[#2b9a0040] bg-wash/60";
      default:
        return "border-line bg-surface";
    }
  };

  return (
    <Card className={`p-4 sm:p-5 transition-shadow hover:shadow-xs overflow-hidden ${getVariantStyles()}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-ink-soft tracking-tight truncate">{label}</span>
        <div
          className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${
            variant === "warning"
              ? "bg-warning/20 text-warning"
              : variant === "danger"
              ? "bg-danger/20 text-danger"
              : variant === "success"
              ? "bg-success/20 text-success"
              : "bg-[#eef7e7] text-primary"
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 min-w-0">
        <div className="min-w-0 flex-1">
          <p className="font-display [font-stretch:88%] text-xl sm:text-[1.45rem] font-extrabold tracking-[-0.025em] tabular-nums text-ink truncate">
            {value}
          </p>
          {sub && <p className="text-[11px] text-ink-soft mt-0.5 truncate">{sub}</p>}
        </div>
        {renderSparkline()}
      </div>

      {trendPct !== undefined && (
        <div className="mt-3 pt-2.5 border-t border-line/60 flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1 font-semibold">
            {isPositive ? (
              <span className="inline-flex items-center gap-0.5 text-success">
                <TrendingUp className="w-3 h-3" />
                +{trendPct.toFixed(1)}%
              </span>
            ) : (
              <span className="inline-flex items-center gap-0.5 text-danger">
                <TrendingDown className="w-3 h-3" />
                {trendPct.toFixed(1)}%
              </span>
            )}
            <span className="text-muted font-normal">{trendLabel}</span>
          </div>
        </div>
      )}
    </Card>
  );
}
