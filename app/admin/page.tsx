import { Building2, Utensils, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getRestaurantsList, getPlatformStats } from "@/features/admin/queries";
import { RestaurantTable } from "@/features/admin/components/restaurant-table";
import { CreateRestaurantDialog } from "@/features/admin/components/create-restaurant-dialog";

export default async function AdminDashboardPage() {
  const [restaurants, stats] = await Promise.all([
    getRestaurantsList(),
    getPlatformStats(),
  ]);

  const statCards = [
    {
      label: "Total Restaurants",
      value: stats.totalRestaurants.toString(),
      sub: `${stats.activeRestaurants} Active · ${stats.trialRestaurants} Trial`,
      icon: Building2,
      alert: false,
    },
    {
      label: "Orders This Month",
      value: stats.ordersThisMonth.toString(),
      sub: `${stats.ordersToday} placed today`,
      icon: Utensils,
      alert: false,
    },
    {
      label: "Expiring in 7 Days",
      value: stats.expiringIn7Days.toString(),
      sub: stats.expiringIn7Days > 0 ? "Requires payment follow-up" : "No urgent expiries",
      icon: stats.expiringIn7Days > 0 ? AlertTriangle : Clock,
      alert: stats.expiringIn7Days > 0,
    },
    {
      label: "Platform Status",
      value: "Healthy",
      sub: `${stats.expiredRestaurants} expired · ${stats.suspendedRestaurants} suspended`,
      icon: CheckCircle2,
      alert: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Title and Add Restaurant Modal */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Restaurant Network
          </h1>
          <p className="text-xs text-muted">
            Manage onboarding, manual monthly subscriptions, and support access across all cafés.
          </p>
        </div>

        <CreateRestaurantDialog />
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className={`p-5 ${stat.alert ? "border-warning/60 bg-[#FEF7ED]/40" : ""}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted">{stat.label}</span>
                <div
                  className={`w-8 h-8 rounded-[6px] flex items-center justify-center ${
                    stat.alert ? "bg-warning/20 text-warning" : "bg-[#F4EDE2] text-primary"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold tabular-nums text-ink">{stat.value}</p>
                <p className={`text-xs mt-0.5 ${stat.alert ? "text-warning font-semibold" : "text-muted"}`}>
                  {stat.sub}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Interactive Restaurant List with Live Search and Status Filters */}
      <RestaurantTable initialRestaurants={restaurants} />
    </div>
  );
}
