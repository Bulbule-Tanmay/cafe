import Link from "next/link";
import { Building2, Plus, Users, Utensils, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  // Demo baseline stats for platform owner
  const stats = [
    { label: "Total Restaurants", value: "1", sub: "1 Active", icon: Building2 },
    { label: "Orders Today", value: "0", sub: "Platform wide", icon: Utensils },
    { label: "Active Subscriptions", value: "1", sub: "0 Expiring soon", icon: CheckCircle2 },
    { label: "Free Trials", value: "0", sub: "14-day default", icon: Clock },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Restaurant Network
          </h1>
          <p className="text-sm text-muted">
            Manage restaurant onboarding, manual subscriptions, and support access.
          </p>
        </div>
        <Button className="shrink-0">
          <Plus className="w-4 h-4 mr-2" />
          Add Restaurant
        </Button>
      </div>

      {/* Platform Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">{stat.label}</span>
                <div className="w-8 h-8 rounded-[6px] bg-[#F4EDE2] flex items-center justify-center text-primary">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold tabular-nums text-ink">{stat.value}</p>
                <p className="text-xs text-muted mt-0.5">{stat.sub}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Seed Restaurant List Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Registered Restaurants</CardTitle>
            <CardDescription>
              All provisioned tenant restaurants and their active plan statuses.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-line overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF7F2] text-xs uppercase tracking-wider text-muted font-medium border-b border-line">
                <tr>
                  <th className="px-6 py-3">Restaurant</th>
                  <th className="px-6 py-3">City</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Active Until</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr className="hover:bg-[#FAF7F2]/60 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-ink">Cafe Mocha</div>
                    <div className="text-xs text-muted">/cafe-mocha</div>
                  </td>
                  <td className="px-6 py-4 text-muted">Bengaluru, KA</td>
                  <td className="px-6 py-4">
                    <Badge variant="success">Active</Badge>
                  </td>
                  <td className="px-6 py-4 tabular-nums text-muted text-xs">
                    365 days remaining
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      href="/cafe-mocha/dashboard"
                      className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                    >
                      View Dashboard →
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
