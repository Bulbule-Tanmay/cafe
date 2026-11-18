import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Receipt } from "lucide-react";

export default async function BillingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <Receipt className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Billing & Invoicing</h1>
          <p className="text-xs text-muted">GST invoices, split cash/UPI payments, and print receipts.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Billing Terminal</CardTitle>
          <CardDescription>Prepared for Phase 5 implementation (CGST+SGST, discounts, UPI QR, thermal-free print layout).</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
