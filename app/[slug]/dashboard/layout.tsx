import type { Metadata } from "next";
import { requireRestaurantAccess, getRestaurantEntitlement } from "@/lib/auth";
import { ImpersonationBanner } from "@/features/admin/components/impersonation-banner";
import { DashboardShell } from "@/features/dashboard/components/dashboard-shell";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function RestaurantDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Enforce real server-side auth guard & resolve restaurant context
  const { user, restaurant, membership, isImpersonating } = await requireRestaurantAccess(slug);
  const entitlement = getRestaurantEntitlement(restaurant.plan_status);

  return (
    <DashboardShell
      slug={slug}
      appName={APP_CONFIG.name}
      restaurantName={restaurant.name}
      planStatus={restaurant.plan_status}
      userEmail={user.email ?? ""}
      userRole={membership?.role ? membership.role.replace("_", " ") : "Staff"}
      warningMessage={entitlement.warningMessage}
      impersonationBanner={
        isImpersonating ? <ImpersonationBanner restaurantName={restaurant.name} /> : undefined
      }
    >
      {children}
    </DashboardShell>
  );
}
