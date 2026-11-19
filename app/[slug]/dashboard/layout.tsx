import Link from "next/link";
import { cookies } from "next/headers";
import {
  Bell,
  UtensilsCrossed,
  LayoutGrid,
  ShoppingBag,
  Receipt,
  BookOpen,
  QrCode,
  Package,
  BarChart3,
  Users,
  Settings,
  ShieldAlert,
  LogOut,
  ExternalLink,
  AlertTriangle,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createAdminClient } from "@/lib/supabase/admin";
import { ImpersonationBanner } from "@/features/admin/components/impersonation-banner";

export default async function RestaurantDashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1. Fetch restaurant data
  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, name, slug, plan_status, trial_ends_at, active_until")
    .eq("slug", slug)
    .maybeSingle();

  // 2. Check for support impersonation cookie
  const cookieStore = await cookies();
  const impersonatedId = cookieStore.get("dineflow_impersonate_restaurant_id")?.value;
  const isImpersonating = restaurant && impersonatedId === restaurant.id;

  const planStatus = restaurant?.plan_status || "trial";
  const isExpired = planStatus === "expired";
  const isSuspended = planStatus === "suspended";

  // Navigation items for the 10 unified dashboard modules
  const navItems = [
    { label: "Live Orders", href: `/${slug}/dashboard`, icon: Bell, badge: "3" },
    { label: "New Order (POS)", href: `/${slug}/dashboard/pos`, icon: ShoppingBag },
    { label: "Tables", href: `/${slug}/dashboard/tables`, icon: LayoutGrid },
    { label: "Billing", href: `/${slug}/dashboard/billing`, icon: Receipt },
    { label: "Menu", href: `/${slug}/dashboard/menu`, icon: BookOpen },
    { label: "Tables & QR", href: `/${slug}/dashboard/qr`, icon: QrCode },
    { label: "Inventory", href: `/${slug}/dashboard/inventory`, icon: Package },
    { label: "Reports", href: `/${slug}/dashboard/reports`, icon: BarChart3 },
    { label: "Staff", href: `/${slug}/dashboard/staff`, icon: Users },
    { label: "Settings", href: `/${slug}/dashboard/settings`, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Super Admin Support Mode Banner */}
      {isImpersonating && restaurant && (
        <ImpersonationBanner restaurantName={restaurant.name} />
      )}

      {/* Subscription Expired Read-Only Warning Banner */}
      {isExpired && (
        <div className="bg-[#FEF7ED] border-b border-[#F9DEB5] text-[#C97A12] px-4 py-2.5 text-xs font-medium flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              <strong>Subscription Expired:</strong> Your restaurant plan has ended. The dashboard is in read-only mode and customer QR ordering is temporarily paused.
            </span>
          </div>
          <Link
            href="/admin"
            className="underline font-bold text-xs shrink-0 ml-4 hover:text-[#9E3522]"
          >
            Renew Subscription
          </Link>
        </div>
      )}

      {/* Account Suspended Banner */}
      {isSuspended && (
        <div className="bg-[#FDF2F2] border-b border-[#F8C8C6] text-danger px-4 py-2.5 text-xs font-medium flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>Account Suspended:</strong> This restaurant is temporarily deactivated by administrator.
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Desktop Left Sidebar (220px fixed) */}
        <aside className="hidden md:flex w-[220px] flex-col border-r border-line bg-surface shrink-0 h-screen sticky top-0">
          {/* Brand Header */}
          <div className="p-4 border-b border-line flex items-center justify-between">
            <Link href={`/${slug}/dashboard`} className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[8px] bg-primary flex items-center justify-center text-white shrink-0 shadow-xs">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold tracking-tight text-ink leading-tight truncate capitalize">
                  {restaurant?.name || slug.replace(/-/g, " ")}
                </p>
                <p className="text-[10px] text-muted tracking-wide font-medium">DineFlow POS</p>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center justify-between px-3 py-2 rounded-[6px] text-ink hover:bg-bg transition-colors font-medium group"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-muted group-hover:text-primary transition-colors" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="w-5 h-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer: Customer QR preview & staff info */}
          <div className="p-3 border-t border-line space-y-2">
            <Link
              href={`/${slug}/table-1`}
              target="_blank"
              className="flex items-center justify-between px-3 py-2 rounded-[6px] bg-[#FAF7F2] text-xs font-medium text-ink hover:bg-[#F2ECE1] transition-colors"
            >
              <span className="flex items-center gap-2">
                <QrCode className="w-3.5 h-3.5 text-muted" />
                Customer Menu
              </span>
              <ExternalLink className="w-3 h-3 text-muted" />
            </Link>

            <div className="flex items-center justify-between pt-1">
              <div className="text-left">
                <p className="text-xs font-semibold text-ink leading-none">Counter Staff</p>
                <p className="text-[10px] text-muted mt-0.5">Shift Active</p>
              </div>
              <Link
                href="/login"
                className="p-1.5 rounded-[6px] text-muted hover:text-danger hover:bg-bg transition-colors"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header className="h-14 border-b border-line bg-surface px-4 md:px-6 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-base font-semibold text-ink capitalize">
                {restaurant?.name || slug.replace(/-/g, " ")}
              </h2>
              <Badge
                variant={
                  planStatus === "active"
                    ? "success"
                    : planStatus === "trial"
                    ? "warning"
                    : "danger"
                }
                className="text-[10px] font-semibold py-0"
              >
                {planStatus === "active"
                  ? "Subscription Active"
                  : planStatus === "trial"
                  ? "14-Day Free Trial"
                  : "Plan Expired"}
              </Badge>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="relative p-2 rounded-[8px] border border-line text-muted hover:text-ink hover:bg-bg transition-colors"
                title="Live Orders Alert"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
              </button>
              <div className="h-4 w-px bg-line mx-1" />
              <Link
                href="/admin"
                className="text-xs font-medium text-muted hover:text-ink px-2 py-1 rounded-[6px] hover:bg-bg transition-colors hidden sm:block"
              >
                Admin View
              </Link>
            </div>
          </header>

          {/* Content View */}
          <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 max-w-[1280px] w-full mx-auto">
            {children}
          </main>

          {/* Mobile Bottom Navigation Bar */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-surface border-t border-line flex items-center justify-around z-30 px-2">
            <Link
              href={`/${slug}/dashboard`}
              className="flex flex-col items-center justify-center text-xs font-medium text-primary py-1"
            >
              <Bell className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Orders</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/pos`}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">POS</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/tables`}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Tables</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/menu`}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Menu</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/billing`}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <Receipt className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Billing</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
