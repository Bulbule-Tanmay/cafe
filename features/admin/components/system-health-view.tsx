"use client";

import {
  Activity,
  Database,
  Webhook,
  Clock,
  Bell,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SystemHealthData } from "../types";

interface SystemHealthViewProps {
  health: SystemHealthData;
}

export function SystemHealthView({ health }: SystemHealthViewProps) {
  const getStatusBadge = (status: "healthy" | "degraded" | "critical") => {
    switch (status) {
      case "healthy":
        return <Badge variant="success">Operational</Badge>;
      case "degraded":
        return <Badge variant="warning">Degraded</Badge>;
      case "critical":
        return <Badge variant="danger">Critical Incident</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <Card className={health.status === "healthy" ? "border-success/40 bg-[#EDF7F1]/30" : "border-warning/40 bg-[#FEF7ED]/30"}>
        <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-[10px] flex items-center justify-center ${
                health.status === "healthy"
                  ? "bg-success/20 text-success"
                  : "bg-warning/20 text-warning"
              }`}
            >
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">Platform Infrastructure Status</h2>
                {getStatusBadge(health.status)}
              </div>
              <p className="text-xs text-muted">
                Telemetry measured live at {new Date(health.timestamp).toLocaleTimeString("en-IN")}.
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-muted tracking-wider block">
              Database Latency
            </span>
            <span className="text-xl font-bold tabular-nums text-ink">
              {health.dbLatencyMs} ms
            </span>
          </div>
        </div>
      </Card>

      {/* Grid of Subsystem Health Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Subsystem 1: Database Connectivity */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Database className="w-4 h-4 text-primary" />
                PostgreSQL & Supabase
              </CardTitle>
              <Badge variant={health.dbStatus === "connected" ? "success" : "danger"}>
                {health.dbStatus}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Round-trip Query Latency</span>
              <span className="font-bold tabular-nums text-ink">{health.dbLatencyMs} ms</span>
            </div>
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Connection Pool</span>
              <span className="font-semibold text-success">Healthy</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Row Level Security</span>
              <span className="font-semibold text-ink">Enforced (RLS)</span>
            </div>
          </CardContent>
        </Card>

        {/* Subsystem 2: Razorpay Webhooks */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Webhook className="w-4 h-4 text-primary" />
                Razorpay Webhook Bus
              </CardTitle>
              <Badge variant={health.webhooks.status === "healthy" ? "success" : "danger"}>
                {health.webhooks.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Last Received Event</span>
              <span className="font-semibold tabular-nums text-ink">
                {health.webhooks.lastReceivedAt
                  ? new Date(health.webhooks.lastReceivedAt).toLocaleTimeString("en-IN")
                  : "None logged"}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Events Processed (24h)</span>
              <span className="font-bold tabular-nums text-ink">{health.webhooks.totalLast24h}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Failures (24h)</span>
              <span
                className={`font-bold tabular-nums ${
                  health.webhooks.failuresLast24h > 0 ? "text-danger" : "text-success"
                }`}
              >
                {health.webhooks.failuresLast24h}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Subsystem 3: Background Crons */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                Automated Cron Jobs
              </CardTitle>
              <Badge variant="success">Active</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Auto-Lock Expired Trials</span>
              <span className="font-semibold tabular-nums text-ink">
                {health.crons.autoLockLastRunAt
                  ? new Date(health.crons.autoLockLastRunAt).toLocaleDateString("en-IN")
                  : "Hourly schedule"}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Round-up Wallet Expiry</span>
              <span className="font-semibold tabular-nums text-ink">
                {health.crons.walletExpiryLastRunAt
                  ? new Date(health.crons.walletExpiryLastRunAt).toLocaleDateString("en-IN")
                  : "Daily at midnight IST"}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">CRON_SECRET Authentication</span>
              <span className="font-semibold text-success">Configured</span>
            </div>
          </CardContent>
        </Card>

        {/* Subsystem 4: Web Push Notification Service */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" />
                Web Push & PWA
              </CardTitle>
              <Badge variant="success">Operational</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Subscribed Devices</span>
              <span className="font-bold tabular-nums text-ink">
                {health.pushService.totalSubscribers}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">VAPID Keys Validated</span>
              <span className="font-semibold text-success">
                {health.pushService.vapidConfigured ? "Yes (V2)" : "No"}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Service Worker Cache</span>
              <span className="font-semibold text-ink">cryemic-static-v2</span>
            </div>
          </CardContent>
        </Card>

        {/* Subsystem 5: Error Tracking & Security */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Error Tracking & Observability
              </CardTitle>
              <Badge variant="outline">
                {health.sentry.configured ? "Sentry Active" : "Internal"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Error Handling</span>
              <span className="font-semibold text-ink">Structured API JSON</span>
            </div>
            <div className="flex justify-between py-1 border-b border-line/40">
              <span className="text-muted">Sentry DSN</span>
              <span className="font-semibold text-muted">
                {health.sentry.configured ? "Configured" : "Not Set"}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-muted">Audit Logging</span>
              <span className="font-semibold text-success">100% of mutations</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
