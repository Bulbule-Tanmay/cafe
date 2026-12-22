import { Building2, AlertTriangle, CheckCircle2, TrendingUp, Calendar, CreditCard } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPlatformStats, getRestaurantsList } from "@/features/admin/queries";
import { formatINR } from "@/lib/money";

function getExpiringRestaurants(restaurants: Awaited<ReturnType<typeof getRestaurantsList>>) {
  const now = Date.now();
  return restaurants.filter((r) => {
    const target = r.active_until
      ? new Date(r.active_until)
      : r.trial_ends_at
      ? new Date(r.trial_ends_at)
      : new Date();
    const diff = target.getTime() - now;
    const days = Math.ceil(diff / 86400000);
    return days >= 0 && days <= 7 && (r.plan_status === "active" || r.plan_status === "trialing");
  });
}

export default async function PlatformStatsPage() {
  const [stats, restaurants] = await Promise.all([
    getPlatformStats(),
    getRestaurantsList(),
  ]);

  const expiringList = getExpiringRestaurants(restaurants);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          Platform Metrics & Analytics
        </h1>
        <p className="text-xs text-muted">
          Aggregated health, growth, and subscription metrics across all tenant cafés.
        </p>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <span className="text-xs font-semibold text-muted">Total Restaurants</span>
          <p className="text-3xl font-bold tabular-nums text-ink mt-2">
            {stats.totalRestaurants}
          </p>
          <div className="flex items-center gap-1.5 mt-2 text-xs">
            <Badge variant="success">{stats.activeRestaurants} Active</Badge>
            <Badge variant="warning">{stats.trialRestaurants} Trial</Badge>
          </div>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-muted">Orders This Month</span>
          <p className="text-3xl font-bold tabular-nums text-ink mt-2">
            {stats.ordersThisMonth}
          </p>
          <p className="text-xs text-muted mt-2">
            <span className="font-semibold text-ink">{stats.ordersToday}</span> orders recorded today
          </p>
        </Card>

        <Card className="p-5">
          <span className="text-xs font-semibold text-muted">Subscription Revenue</span>
          <p className="text-3xl font-bold tabular-nums text-ink mt-2">
            {formatINR(stats.totalRevenueRecordedINR)}
          </p>
          <p className="text-xs text-muted mt-2">Manual payments logged</p>
        </Card>

        <Card className={`p-5 ${stats.expiringIn7Days > 0 ? "border-warning/60 bg-[#FEF7ED]/40" : ""}`}>
          <span className="text-xs font-semibold text-muted">Expiring in 7 Days</span>
          <p className="text-3xl font-bold tabular-nums text-ink mt-2">
            {stats.expiringIn7Days}
          </p>
          <p className="text-xs text-warning font-semibold mt-2">
            {stats.expiringIn7Days > 0 ? "Follow up for payment" : "All plans in good standing"}
          </p>
        </Card>
      </div>

      {/* Expiring Soon Action List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Restaurants Expiring Within 7 Days</CardTitle>
              <CardDescription>
                Reach out manually for subscription renewal before auto-lock triggers.
              </CardDescription>
            </div>
            {expiringList.length > 0 && (
              <Badge variant="warning">{expiringList.length} Action Needed</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#eef7e7] text-muted font-medium border-b border-line">
                <tr>
                  <th className="px-5 py-3">Restaurant</th>
                  <th className="px-5 py-3">City</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3">Expiry Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {expiringList.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-muted">
                      No restaurants are expiring within the next 7 days.
                    </td>
                  </tr>
                ) : (
                  expiringList.map((rest) => (
                    <tr key={rest.id} className="hover:bg-[#eef7e7]/60">
                      <td className="px-5 py-3 font-semibold text-ink">
                        {rest.name}
                        <span className="block text-[11px] text-muted font-mono">/{rest.slug}</span>
                      </td>
                      <td className="px-5 py-3 text-muted">{rest.city || "—"}</td>
                      <td className="px-5 py-3 text-muted">{rest.phone || "—"}</td>
                      <td className="px-5 py-3 text-warning font-bold tabular-nums">
                        {rest.active_until
                          ? new Date(rest.active_until).toLocaleDateString("en-IN")
                          : rest.trial_ends_at
                          ? new Date(rest.trial_ends_at).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <a
                          href={`/admin/restaurants/${rest.id}`}
                          className="text-primary font-semibold hover:underline"
                        >
                          Extend Plan →
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
