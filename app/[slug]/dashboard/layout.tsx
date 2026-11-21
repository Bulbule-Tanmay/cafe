import Link from "next/link";
import type { Metadata } from "next";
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
  LogOut,
  ExternalLink,
  AlertTriangle,
  Lock,
  CreditCard,
  Contact,
  Megaphone,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { requireRestaurantAccess, getRestaurantEntitlement } from "@/lib/auth";
import { ImpersonationBanner } from "@/features/admin/components/impersonation-banner";
import { logoutAction } from "@/features/auth/actions";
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

  // 1. Enforce real server-side auth guard & resolve restaurant context
  const { user, restaurant, membership, isImpersonating } = await requireRestaurantAccess(slug);
  const entitlement = getRestaurantEntitlement(restaurant.plan_status);

  // Navigation items for the 10 unified dashboard modules
  const navItems = [
    { label: "Live Orders", href: `/${slug}/dashboard`, icon: Bell },
    { label: "New Order (POS)", href: `/${slug}/dashboard/pos`, icon: ShoppingBag },
    { label: "Tables", href: `/${slug}/dashboard/tables`, icon: LayoutGrid },
    { label: "Billing", href: `/${slug}/dashboard/billing`, icon: Receipt },
    { label: "Subscription", href: `/${slug}/dashboard/subscription`, icon: CreditCard },
    { label: "Menu", href: `/${slug}/dashboard/menu`, icon: BookOpen },
    { label: "Tables & QR", href: `/${slug}/dashboard/qr`, icon: QrCode },
    { label: "Inventory", href: `/${slug}/dashboard/inventory`, icon: Package },
    { label: "Reports", href: `/${slug}/dashboard/reports`, icon: BarChart3 },
    { label: "Marketing", href: `/${slug}/dashboard/marketing`, icon: Megaphone },
    { label: "Customers", href: `/${slug}/dashboard/customers`, icon: Contact },
    { label: "Staff", href: `/${slug}/dashboard/staff`, icon: Users },
    { label: "Settings", href: `/${slug}/dashboard/settings`, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Super Admin Support Mode Banner */}
      {isImpersonating && (
        <ImpersonationBanner restaurantName={restaurant.name} />
      )}

      {/* Subscription Entitlement Warning Banner */}
      {entitlement.warningMessage && (
        <div
          className={`px-4 py-2.5 text-xs font-medium flex items-center justify-between sticky top-0 z-40 border-b ${
            restaurant.plan_status === "suspended" || restaurant.plan_status === "expired"
              ? "bg-[#FDF2F2] border-[#F8C8C6] text-danger"
              : "bg-[#FEF7ED] border-[#F9DEB5] text-[#C97A12]"
          }`}
        >
          <div className="flex items-center gap-2">
            {restaurant.plan_status === "expired" ? (
              <Lock className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{entitlement.warningMessage}</span>
          </div>
          {(restaurant.plan_status === "pending" ||
            restaurant.plan_status === "past_due" ||
            restaurant.plan_status === "expired") && (
            <Link
              href={`/${slug}/dashboard/subscription`}
              className="underline font-bold text-xs shrink-0 ml-4 hover:opacity-80"
            >
              {restaurant.plan_status === "pending" ? "Subscribe Now" : "Renew Subscription"}
            </Link>
          )}
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Desktop Sidebar Navigation */}
        <aside className="w-64 bg-surface border-r border-line flex flex-col shrink-0 hidden md:flex sticky top-0 h-screen">
          {/* Brand Header */}
          <div className="p-4 border-b border-line flex items-center justify-between">
            <Link href={`/${slug}/dashboard`} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-primary flex items-center justify-center text-white shadow-xs">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display text-base font-bold tracking-tight text-ink block leading-none">
                  {APP_CONFIG.name}
                </span>
                <p className="text-[10px] text-muted tracking-wide font-medium mt-0.5">
                  {APP_CONFIG.name} POS
                </p>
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
                  prefetch={true}
                  className="flex items-center justify-between px-3 py-2 rounded-[6px] text-ink hover:bg-bg transition-colors font-medium group"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-muted group-hover:text-primary transition-colors" />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer: Customer QR preview & staff info */}
          <div className="p-3 border-t border-line space-y-2">
            <Link
              href={`/${slug}`}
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
              <div className="text-left min-w-0 flex-1 mr-2">
                <p className="text-xs font-semibold text-ink leading-none truncate">
                  {user.email}
                </p>
                <p className="text-[10px] text-muted mt-1 capitalize font-medium">
                  {membership?.role ? membership.role.replace("_", " ") : "Staff"}
                </p>
              </div>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="p-1.5 rounded-[6px] text-muted hover:text-danger hover:bg-bg transition-colors"
                  title="Sign out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header className="h-14 border-b border-line bg-surface px-4 md:px-6 flex items-center justify-between sticky top-0 z-20">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-base font-semibold text-ink capitalize truncate">
                {restaurant.name}
              </h2>
              <Badge
                variant={
                  restaurant.plan_status === "active"
                    ? "success"
                    : restaurant.plan_status === "pending" || restaurant.plan_status === "past_due"
                    ? "warning"
                    : "danger"
                }
                className="text-[10px] font-semibold py-0 shrink-0"
              >
                {restaurant.plan_status === "active"
                  ? "Subscription Active"
                  : restaurant.plan_status === "pending"
                  ? "Pending Payment"
                  : restaurant.plan_status === "past_due"
                  ? "Payment Overdue"
                  : restaurant.plan_status === "expired"
                  ? "Plan Expired"
                  : "Suspended"}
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
              prefetch={true}
              className="flex flex-col items-center justify-center text-xs font-medium text-primary py-1"
            >
              <Bell className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Orders</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/pos`}
              prefetch={true}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">POS</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/tables`}
              prefetch={true}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Tables</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/menu`}
              prefetch={true}
              className="flex flex-col items-center justify-center text-xs font-medium text-muted hover:text-ink py-1"
            >
              <BookOpen className="w-4 h-4" />
              <span className="text-[10px] mt-0.5">Menu</span>
            </Link>
            <Link
              href={`/${slug}/dashboard/billing`}
              prefetch={true}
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
