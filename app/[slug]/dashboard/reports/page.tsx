import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart3 } from "lucide-react";

export default async function ReportsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <BarChart3 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Reports & Analytics</h1>
          <p className="text-xs text-muted">Daily sales, GST reports, top items, and payment breakdown.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Sales Insights</CardTitle>
          <CardDescription>Prepared for Phase 6 implementation (charts, GST summary, CSV export).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
