import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantCustomers } from "@/features/customers/queries";
import { CustomersManager } from "@/features/customers/components/customers-manager";
import { Users } from "lucide-react";

export const metadata = {
  title: "Customers CRM — Cryemic",
  description: "Diner directory, visit frequency, and lifetime spend history.",
};

export default async function CustomersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Guard: Owner and Manager only
  const { restaurant } = await requireRestaurantAccess(slug, ["owner", "manager"]);

  const customers = await getRestaurantCustomers(restaurant.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[10px] bg-primary/10 flex items-center justify-center text-primary">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Customer Directory & CRM
          </h1>
          <p className="text-xs text-muted">
            Track dining frequency, lifetime customer spend, and export compliant CSV records.
          </p>
        </div>
      </div>

      <CustomersManager slug={slug} customers={customers} />
    </div>
  );
}
