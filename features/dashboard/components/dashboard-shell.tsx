"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Menu,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { logoutAction } from "@/features/auth/actions";

interface DashboardShellProps {
  slug: string;
  appName: string;
  restaurantName: string;
  planStatus: string;
  userEmail: string;
  userRole: string;
  warningMessage?: string | null;
  impersonationBanner?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  slug,
  appName,
  restaurantName,
  planStatus,
  userEmail,
  userRole,
  warningMessage,
  impersonationBanner,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const baseHref = `/${slug}/dashboard`;
  const navItems = [
    { label: "Live Orders", href: baseHref, icon: Bell, exact: true },
    { label: "New Order (POS)", href: `${baseHref}/pos`, icon: ShoppingBag },
    { label: "Tables", href: `${baseHref}/tables`, icon: LayoutGrid },
    { label: "Billing", href: `${baseHref}/billing`, icon: Receipt },
    { label: "Subscription", href: `${baseHref}/subscription`, icon: CreditCard },
    { label: "Menu", href: `${baseHref}/menu`, icon: BookOpen },
    { label: "Tables & QR", href: `${baseHref}/qr`, icon: QrCode },
    { label: "Inventory", href: `${baseHref}/inventory`, icon: Package },
    { label: "Reports", href: `${baseHref}/reports`, icon: BarChart3 },
    { label: "Marketing", href: `${baseHref}/marketing`, icon: Megaphone },
    { label: "Customers", href: `${baseHref}/customers`, icon: Contact },
    { label: "Staff", href: `${baseHref}/staff`, icon: Users },
    { label: "Settings", href: `${baseHref}/settings`, icon: Settings },
  ];

  const bottomNavItems = [
    { label: "Orders", href: baseHref, icon: Bell, exact: true },
    { label: "POS", href: `${baseHref}/pos`, icon: ShoppingBag },
    { label: "Tables", href: `${baseHref}/tables`, icon: LayoutGrid },
    { label: "Menu", href: `${baseHref}/menu`, icon: BookOpen },
    { label: "Billing", href: `${baseHref}/billing`, icon: Receipt },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const badgeVariant =
    planStatus === "active"
      ? "success"
      : planStatus === "pending" || planStatus === "past_due"
      ? "warning"
      : "danger";

  const statusLabel =
    planStatus === "active"
      ? "Subscription Active"
      : planStatus === "pending"
      ? "Pending Payment"
      : planStatus === "past_due"
      ? "Payment Overdue"
      : planStatus === "expired"
      ? "Plan Expired"
      : "Suspended";

  const shortStatusLabel =
    planStatus === "active"
      ? "Active"
      : planStatus === "pending"
      ? "Pending"
      : planStatus === "past_due"
      ? "Overdue"
      : planStatus === "expired"
      ? "Expired"
      : "Suspended";

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto text-sm">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.label}
            href={item.href}
            prefetch={true}
            onClick={onNavigate}
            className={`flex items-center justify-between px-3 py-2.5 md:py-2 rounded-[8px] md:rounded-[6px] transition-colors font-medium group ${
              active
                ? "bg-primary/10 text-primary font-semibold"
                : "text-ink hover:bg-bg"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  active ? "text-primary" : "text-muted group-hover:text-primary"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </div>
          </Link>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (onNavigate?: () => void) => (
    <div className="p-3 border-t border-line space-y-2">
      <Link
        href={`/${slug}`}
        target="_blank"
        onClick={onNavigate}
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
            {userEmail}
          </p>
          <p className="text-[10px] text-muted mt-1 capitalize font-medium">
            {userRole}
          </p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="p-2 md:p-1.5 rounded-[6px] text-muted hover:text-danger hover:bg-bg transition-colors"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4 md:w-3.5 md:h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {impersonationBanner}

      {warningMessage && (
        <div
          className={`px-3 sm:px-4 py-2 text-xs font-medium flex flex-wrap items-center justify-between gap-2 sticky top-0 z-40 border-b ${
            planStatus === "suspended" || planStatus === "expired"
              ? "bg-[#FDF2F2] border-[#F8C8C6] text-danger"
              : "bg-[#FEF7ED] border-[#F9DEB5] text-[#C97A12]"
          }`}
        >
          <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
            {planStatus === "expired" ? (
              <Lock className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
            )}
            <span className="leading-snug">{warningMessage}</span>
          </div>
          {(planStatus === "pending" ||
            planStatus === "past_due" ||
            planStatus === "expired") && (
            <Link
              href={`${baseHref}/subscription`}
              className="underline font-bold text-xs shrink-0 hover:opacity-80"
            >
              {planStatus === "pending" ? "Subscribe Now" : "Renew Subscription"}
            </Link>
          )}
        </div>
      )}

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Desktop Sidebar Navigation */}
        <aside className="w-64 bg-surface border-r border-line flex-col shrink-0 hidden md:flex sticky top-0 h-screen">
          <div className="p-4 border-b border-line flex items-center justify-between">
            <Link href={baseHref} className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[8px] bg-primary flex items-center justify-center text-white shadow-xs">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display text-base font-bold tracking-tight text-ink block leading-none">
                  {appName}
                </span>
                <p className="text-[10px] text-muted tracking-wide font-medium mt-0.5">
                  {appName} POS
                </p>
              </div>
            </Link>
          </div>

          {renderNavLinks()}
          {renderSidebarFooter()}
        </aside>

        {/* Mobile Slide-out Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-2xs animate-in fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />

            <div className="relative w-72 max-w-[85vw] bg-surface h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 pb-[env(safe-area-inset-bottom)]">
              <div className="p-4 border-b border-line flex items-center justify-between">
                <Link
                  href={baseHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <div className="w-8 h-8 rounded-[6px] bg-primary flex items-center justify-center text-white shrink-0">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-display text-sm font-bold text-ink block leading-none truncate">
                      {restaurantName}
                    </span>
                    <p className="text-[10px] text-muted mt-0.5">{appName} POS</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-[6px] text-muted hover:text-ink hover:bg-bg shrink-0"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {renderNavLinks(() => setMobileMenuOpen(false))}
              {renderSidebarFooter(() => setMobileMenuOpen(false))}
            </div>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header className="h-14 border-b border-line bg-surface px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 sticky top-0 z-20">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg md:hidden shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <h2 className="font-display text-sm sm:text-base font-semibold text-ink capitalize truncate">
                {restaurantName}
              </h2>

              <Badge
                variant={badgeVariant}
                className="text-[10px] font-semibold py-0 shrink-0 hidden sm:inline-flex"
              >
                {statusLabel}
              </Badge>
              <Badge
                variant={badgeVariant}
                className="text-[10px] font-semibold py-0 px-1.5 shrink-0 sm:hidden"
              >
                {shortStatusLabel}
              </Badge>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={baseHref}
                className="relative p-2 rounded-[8px] border border-line text-muted hover:text-ink hover:bg-bg transition-colors"
                title="Live Orders Alert"
                aria-label="Live Orders Alert"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary animate-pulse" />
              </Link>
            </div>
          </header>

          {/* Content View */}
          <main className="flex-1 p-3 sm:p-4 md:p-6 pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-6 max-w-[1280px] w-full mx-auto">
            {children}
          </main>

          {/* Mobile Bottom Navigation Bar */}
          <nav
            aria-label="Primary dashboard navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 bg-surface/95 backdrop-blur-xs border-t border-line flex items-center justify-around z-30 px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
          >
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  prefetch={true}
                  className={`flex-1 flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
                    active ? "text-primary font-semibold" : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] mt-0.5 leading-tight">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
