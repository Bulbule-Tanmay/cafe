import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Package } from "lucide-react";

export default async function InventoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <Package className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Inventory & Raw Materials</h1>
          <p className="text-xs text-muted">Stock movements, low stock alerts, and wastage logging.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Inventory Tracker</CardTitle>
          <CardDescription>Prepared for Phase 6 implementation (stock in, wastage, auto-deduct recipes).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
