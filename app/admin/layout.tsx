import type { Metadata } from "next";
import { requireSuperAdminAccess } from "@/lib/auth";
import { AdminShell } from "@/features/admin/components/admin-shell";

// Admin pages read live data with the Supabase service-role key, so they must
// render per request and never be prerendered at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Cryemic Super-Admin | Platform Operations",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Enforce server-side platform super-admin authentication
  const user = await requireSuperAdminAccess();

  return <AdminShell userEmail={user.email || "admin@cryemic.in"}>{children}</AdminShell>;
}
