import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShoppingBag } from "lucide-react";

export default async function POSPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <ShoppingBag className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">New Order (POS)</h1>
          <p className="text-xs text-muted">Touch-friendly order entry terminal for counter staff.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>POS Terminal Module</CardTitle>
          <CardDescription>Prepared for Phase 5 implementation (two-pane layout, touch categories, modifiers, cart).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
