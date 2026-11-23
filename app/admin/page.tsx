import { getSuperAdminMetrics } from "@/features/admin/queries";
import { OverviewDashboard } from "@/features/admin/components/overview-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const metrics = await getSuperAdminMetrics("30d");

  return <OverviewDashboard initialMetrics={metrics} />;
}
