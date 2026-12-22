"use client";

import { useState } from "react";
import type { TimeSeriesPoint } from "../types";
import { formatINR } from "@/lib/money";

interface MrrGrowthChartProps {
  data: TimeSeriesPoint[];
}

export function MrrGrowthChart({ data }: MrrGrowthChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="p-6 text-center text-xs text-muted">No MRR history available.</div>;
  }

  const values = data.map((d) => d.value);
  const min = Math.min(0, ...values);
  const max = Math.max(1000, ...values);
  const range = max - min || 1;

  const width = 500;
  const height = 180;
  const paddingX = 35;
  const paddingY = 25;
  const usableWidth = width - paddingX * 2;
  const usableHeight = height - paddingY * 2;

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * usableWidth;
    const y = height - paddingY - ((d.value - min) / range) * usableHeight;
    return { x, y, ...d };
  });

  const linePath = points.reduce(
    (acc, p, i) => `${acc} ${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`,
    ""
  );

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
    height - paddingY
  ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - paddingY).toFixed(1)} Z`;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-ink">MRR Trajectory (Monthly)</span>
        <span className="text-xs font-semibold text-primary tabular-nums">
          Current: {formatINR(values[values.length - 1] || 0)}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        aria-label="MRR Growth Line Chart"
      >
        <defs>
          <linearGradient id="mrrGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#167a00" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#167a00" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((pct, idx) => {
          const y = paddingY + usableHeight * (1 - pct);
          const val = Math.round(min + range * pct);
          return (
            <g key={idx}>
              <line
                x1={paddingX}
                y1={y}
                x2={width - paddingX}
                y2={y}
                stroke="#d7e3d0"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
              <text
                x={paddingX - 6}
                y={y + 3}
                textAnchor="end"
                fontSize="9"
                fill="#3b4836"
                className="tabular-nums font-mono"
              >
                ₹{val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaPath} fill="url(#mrrGradient)" />

        {/* Primary Line */}
        <path
          d={linePath}
          fill="none"
          stroke="#167a00"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Interactive Data points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIndex === i ? 6 : 4}
              fill="#FFFFFF"
              stroke="#167a00"
              strokeWidth={hoveredIndex === i ? 3 : 2}
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
            {/* X-axis label */}
            <text
              x={p.x}
              y={height - 8}
              textAnchor="middle"
              fontSize="9"
              fill="#3b4836"
              fontWeight={hoveredIndex === i ? "bold" : "normal"}
            >
              {p.label}
            </text>
          </g>
        ))}

        {/* Tooltip on hover */}
        {hoveredIndex !== null && points[hoveredIndex] && (
          <g>
            <rect
              x={Math.max(paddingX, Math.min(width - paddingX - 80, points[hoveredIndex].x - 40))}
              y={Math.max(4, points[hoveredIndex].y - 32)}
              width="80"
              height="22"
              rx="4"
              fill="#0f1a0c"
              className="shadow-md"
            />
            <text
              x={Math.max(paddingX, Math.min(width - paddingX - 80, points[hoveredIndex].x - 40)) + 40}
              y={Math.max(4, points[hoveredIndex].y - 32) + 14}
              textAnchor="middle"
              fontSize="10"
              fill="#FFFFFF"
              fontWeight="bold"
              className="tabular-nums"
            >
              {formatINR(points[hoveredIndex].value)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

interface TrialFunnelChartProps {
  funnel: {
    signups: number;
    trialStarts: number;
    mandatesCreated: number;
    paidConversions: number;
  };
}

export function TrialFunnelChart({ funnel }: TrialFunnelChartProps) {
  const steps = [
    { label: "Signups", count: funnel.signups, color: "bg-ink" },
    { label: "Trial Starts", count: funnel.trialStarts, color: "bg-primary" },
    { label: "Mandate Created", count: funnel.mandatesCreated, color: "bg-warning" },
    { label: "Paid Active", count: funnel.paidConversions, color: "bg-success" },
  ];

  const maxCount = Math.max(1, funnel.signups);

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold text-ink">Trial & Conversion Funnel</span>
        <span className="text-xs font-semibold text-muted">
          {funnel.signups > 0
            ? `${((funnel.paidConversions / funnel.signups) * 100).toFixed(1)}% overall`
            : "0%"}
        </span>
      </div>

      <div className="space-y-2.5">
        {steps.map((step, idx) => {
          const widthPct = Math.max(8, (step.count / maxCount) * 100);
          const prevCount = idx > 0 ? steps[idx - 1].count : 0;
          const dropoffPct =
            idx > 0 && prevCount > 0 ? ((step.count / prevCount) * 100).toFixed(0) : null;

          return (
            <div key={step.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-ink flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${step.color}`} />
                  {step.label}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-bold tabular-nums text-ink">{step.count}</span>
                  {dropoffPct && (
                    <span className="text-[10px] text-muted font-medium tabular-nums">
                      ({dropoffPct}% step)
                    </span>
                  )}
                </div>
              </div>
              <div className="w-full h-2.5 rounded-[4px] bg-bg overflow-hidden border border-line/40">
                <div
                  className={`h-full rounded-[3px] transition-all duration-300 ${step.color}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DailyOrdersChartProps {
  data: TimeSeriesPoint[];
}

export function DailyOrdersChart({ data }: DailyOrdersChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return <div className="p-6 text-center text-xs text-muted">No daily orders recorded.</div>;
  }

  const values = data.map((d) => d.value);
  const max = Math.max(10, ...values);
  const width = 500;
  const height = 150;
  const paddingX = 20;
  const paddingY = 20;
  const barWidth = Math.max(4, (width - paddingX * 2) / data.length - 3);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-ink">Daily Orders (Past 30 Days)</span>
        <span className="text-xs font-semibold text-muted tabular-nums">
          {values.reduce((a, b) => a + b, 0)} Total
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible select-none"
        aria-label="Daily Orders Bar Chart"
      >
        {/* Subtle grid line */}
        <line
          x1={paddingX}
          y1={height - paddingY}
          x2={width - paddingX}
          y2={height - paddingY}
          stroke="#d7e3d0"
          strokeWidth="1"
        />

        {data.map((d, i) => {
          const x = paddingX + (i / data.length) * (width - paddingX * 2);
          const barHeight = Math.max(2, (d.value / max) * (height - paddingY * 2));
          const y = height - paddingY - barHeight;
          const isHovered = hoveredIdx === i;

          return (
            <g key={d.date}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx="2"
                fill={isHovered ? "#167a00" : "#45c800"}
                className="cursor-pointer transition-colors"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
              {/* Tooltip on hover */}
              {isHovered && (
                <g>
                  <rect
                    x={Math.max(10, Math.min(width - 90, x - 35))}
                    y={Math.max(4, y - 28)}
                    width="80"
                    height="20"
                    rx="4"
                    fill="#0f1a0c"
                  />
                  <text
                    x={Math.max(10, Math.min(width - 90, x - 35)) + 40}
                    y={Math.max(4, y - 28) + 13}
                    textAnchor="middle"
                    fontSize="9"
                    fill="#FFFFFF"
                    fontWeight="bold"
                    className="tabular-nums"
                  >
                    {d.label}: {d.value} ord
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface CafeStatusBreakdownProps {
  cafes: {
    total: number;
    active: number;
    trialing: number;
    past_due: number;
    expired: number;
    suspended: number;
    pending: number;
  };
}

export function CafeStatusBreakdown({ cafes }: CafeStatusBreakdownProps) {
  const items = [
    { label: "Active", count: cafes.active, color: "bg-success text-success", border: "border-success/30" },
    { label: "Trialing", count: cafes.trialing, color: "bg-warning text-warning", border: "border-warning/30" },
    { label: "Past Due", count: cafes.past_due, color: "bg-danger text-danger", border: "border-danger/30" },
    { label: "Expired", count: cafes.expired, color: "bg-muted text-muted", border: "border-muted/30" },
    { label: "Suspended", count: cafes.suspended, color: "bg-ink text-ink", border: "border-ink/30" },
    { label: "Pending", count: cafes.pending, color: "bg-secondary text-secondary", border: "border-secondary/30" },
  ];

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-ink">Tenant Status Cohort</span>
        <span className="text-xs font-bold text-ink tabular-nums">{cafes.total} Cafes</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {items.map((it) => (
          <div
            key={it.label}
            className={`p-2.5 rounded-[8px] border bg-surface flex flex-col justify-between ${it.border}`}
          >
            <span className="text-[11px] font-semibold text-muted">{it.label}</span>
            <span className="text-lg font-bold tabular-nums text-ink mt-1">{it.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
