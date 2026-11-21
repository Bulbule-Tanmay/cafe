import Link from "next/link";
import type { Metadata } from "next";
import { UtensilsCrossed, Building2, CreditCard, BarChart3, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { requireSuperAdminAccess } from "@/lib/auth";
import { logoutAction } from "@/features/auth/actions";
import { APP_CONFIG } from "@/lib/config";

// Admin pages read live data with the Supabase service-role key, so they must
// render per request and never be prerendered at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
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

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Top Bar */}
      <header className="h-16 border-b border-line bg-surface px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-[8px] bg-primary flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                {APP_CONFIG.name}
              </span>
              <Badge variant="warning" className="text-[10px] uppercase font-bold tracking-wider py-0 px-1.5">
                Admin
              </Badge>
            </div>
          </Link>
        </div>

        {/* Global Admin Navigation */}
        <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link
            href="/admin"
            className="px-3 py-1.5 rounded-[6px] text-ink hover:bg-bg transition-colors flex items-center gap-2"
          >
            <Building2 className="w-4 h-4 text-muted" />
            Restaurants
          </Link>
          <Link
            href="/admin/subscriptions"
            className="px-3 py-1.5 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors flex items-center gap-2"
          >
            <CreditCard className="w-4 h-4" />
            Subscriptions
          </Link>
          <Link
            href="/admin/stats"
            className="px-3 py-1.5 rounded-[6px] text-muted hover:text-ink hover:bg-bg transition-colors flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Platform Stats
          </Link>
        </nav>

        {/* Admin User Actions */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-semibold text-ink leading-tight">Super Administrator</p>
            <p className="text-[11px] text-muted font-medium">{user.email}</p>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="p-2 rounded-[6px] border border-line hover:bg-bg text-muted hover:text-danger transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </form>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
        {children}
      </main>
    </div>
  );
}
