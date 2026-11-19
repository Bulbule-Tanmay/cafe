import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantStaffMembers } from "@/features/staff/queries";
import { StaffManager } from "@/features/staff/components/staff-manager";
import { Users } from "lucide-react";

export const metadata = {
  title: "Staff & Team Management — Cryemic",
  description: "Manage restaurant team members and operational roles.",
};

export default async function StaffPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Guard: Owner-only access
  await requireRestaurantAccess(slug, ["owner"]);

  const staff = await getRestaurantStaffMembers(slug);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[10px] bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Staff & Team Members
          </h1>
          <p className="text-xs text-muted">
            Invite team members, assign operational roles (Manager, Counter Cashier, Service Waiter), and control station access.
          </p>
        </div>
      </div>

      <StaffManager slug={slug} staff={staff} />
    </div>
  );
}
