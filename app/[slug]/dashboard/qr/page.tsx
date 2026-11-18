import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { QrCode } from "lucide-react";

export default async function QrPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <QrCode className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Tables & QR Codes</h1>
          <p className="text-xs text-muted">Table setup and printable A4 sheets for customer ordering.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>QR Generator</CardTitle>
          <CardDescription>Prepared for Phase 3 implementation (single download and A4 printable batch layout).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
