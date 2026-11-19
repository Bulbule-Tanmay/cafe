import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { DateRangeKey } from "@/features/reports/types";
import { getSalesReportData } from "@/features/reports/queries";
import { ReportsDashboard } from "@/features/reports/components/reports-dashboard";

export default async function ReportsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ range?: string }>;
}) {
  const { slug } = await params;
  const { range: rangeParam } = await searchParams;

  const validRanges: DateRangeKey[] = ["today", "7d", "30d", "this_month", "all"];
  const range: DateRangeKey = validRanges.includes(rangeParam as DateRangeKey)
    ? (rangeParam as DateRangeKey)
    : "30d";

  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, name, slug, gst_enabled, gst_rate")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    console.error("Reports page error fetching restaurant:", error);
    return notFound();
  }

  const salesData = await getSalesReportData(restaurant.id, range);

  return (
    <ReportsDashboard
      restaurant={{
        ...restaurant,
        gst_rate: Number(restaurant.gst_rate),
      }}
      initialData={salesData}
    />
  );
}
