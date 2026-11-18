import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LayoutGrid } from "lucide-react";

export default async function TablesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <LayoutGrid className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Floor & Table View</h1>
          <p className="text-xs text-muted">Table occupancy, running tickets, and time seated.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Floor Grid</CardTitle>
          <CardDescription>Prepared for Phase 5 implementation (table states: free, occupied, bill pending).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
