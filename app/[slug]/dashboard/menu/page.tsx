import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BookOpen } from "lucide-react";

export default async function MenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Menu Management</h1>
          <p className="text-xs text-muted">Categories, dishes, availability toggles, and modifiers.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Catalog & Items</CardTitle>
          <CardDescription>Prepared for Phase 3 implementation (drag reorder, WebP compression, modifier groups).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
