import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users } from "lucide-react";

export default async function StaffPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[8px] bg-[#F4EDE2] flex items-center justify-center text-primary">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">Staff & Roles</h1>
          <p className="text-xs text-muted">Invite team members and assign role-based permissions.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Team Management</CardTitle>
          <CardDescription>Owner-only surface for invites, role assignments (Manager, Cashier, Waiter), and deactivations.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
