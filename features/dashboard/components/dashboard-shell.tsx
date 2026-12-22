"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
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
import { CryemicLogo } from "@/components/ui/cryemic-logo";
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
    <nav className="flex-1 p-2.5 space-y-0.5 overflow-y-auto text-sm">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.label}
            href={item.href}
            prefetch={true}
            onClick={onNavigate}
            className={`flex items-center justify-between px-3 py-2.5 md:py-2 rounded-full transition-colors font-medium group ${
              active
                ? "bg-wash text-brand-deep font-bold border border-[#2b9a0029]"
                : "text-ink-soft hover:text-ink hover:bg-wash/55 border border-transparent"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 transition-colors ${
                  active ? "text-brand-deep" : "text-ink-soft/80 group-hover:text-brand-deep"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </div>
            {active && <span className="w-2 h-2 rounded-full bg-brand shrink-0" />}
          </Link>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = (onNavigate?: () => void) => (
    <div className="p-3 border-t border-rule space-y-2.5">
      <Link
        href={`/${slug}`}
        target="_blank"
        onClick={onNavigate}
        className="flex items-center justify-between px-3.5 py-2 rounded-full bg-wash text-xs font-bold text-ink hover:bg-brand transition-colors border border-[#2b9a0029]"
      >
        <span className="flex items-center gap-2">
          <QrCode className="w-3.5 h-3.5 text-brand-deep" />
          Customer Menu
        </span>
        <ExternalLink className="w-3 h-3 text-ink-soft" />
      </Link>

      <div className="flex items-center justify-between pt-1 px-1">
        <div className="text-left min-w-0 flex-1 mr-2">
          <p className="text-xs font-bold text-ink leading-none truncate">
            {userEmail}
          </p>
          <p className="text-[10.5px] text-brand-text mt-1 capitalize font-semibold">
            {userRole}
          </p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="p-2 md:p-1.5 rounded-full text-ink-soft hover:text-danger hover:bg-[#FDF2F2] transition-colors cursor-pointer"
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
              : "bg-[#FEF7ED] border-[#F9DEB5] text-[#9A5B06]"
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
        <aside className="w-64 bg-white border-r border-rule flex-col shrink-0 hidden md:flex sticky top-0 h-screen">
          <div className="p-4 border-b border-rule flex items-center justify-between">
            <Link href={baseHref} className="flex items-center gap-2.5">
              <CryemicLogo size={36} />
              <div>
                <span className="font-display text-base font-extrabold [font-stretch:88%] tracking-[-0.02em] text-ink block leading-none">
                  {appName}
                </span>
                <p className="text-[10px] text-brand-text uppercase tracking-[0.08em] font-bold mt-1">
                  Café OS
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
              className="fixed inset-0 bg-ink/50 backdrop-blur-2xs animate-in fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />

            <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 pb-[env(safe-area-inset-bottom)] border-r border-rule">
              <div className="p-4 border-b border-rule flex items-center justify-between">
                <Link
                  href={baseHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 min-w-0"
                >
                  <CryemicLogo size={32} />
                  <div className="min-w-0">
                    <span className="font-display text-sm font-extrabold [font-stretch:88%] text-ink block leading-none truncate">
                      {restaurantName}
                    </span>
                    <p className="text-[10px] text-brand-text font-bold uppercase tracking-[0.06em] mt-0.5">
                      {appName} OS
                    </p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full text-ink-soft hover:text-ink hover:bg-wash shrink-0"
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
        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {/* Top Header Bar */}
          <header className="h-14 border-b border-rule bg-white/95 backdrop-blur-sm px-3 sm:px-4 md:px-6 flex items-center justify-between gap-2 sticky top-0 z-20">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-1 rounded-full text-ink-soft hover:text-ink hover:bg-wash md:hidden shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <h2 className="font-display text-sm sm:text-base font-extrabold [font-stretch:88%] tracking-[-0.02em] text-ink capitalize truncate">
                {restaurantName}
              </h2>

              <Badge
                variant={badgeVariant}
                className="text-[10px] font-bold py-0 shrink-0 hidden sm:inline-flex"
              >
                {statusLabel}
              </Badge>
              <Badge
                variant={badgeVariant}
                className="text-[10px] font-bold py-0 px-1.5 shrink-0 sm:hidden"
              >
                {shortStatusLabel}
              </Badge>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={baseHref}
                className="relative p-2 rounded-full border border-rule bg-white text-ink-soft hover:text-ink hover:bg-wash transition-colors"
                title="Live Orders Alert"
                aria-label="Live Orders Alert"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand animate-pulse" />
              </Link>
            </div>
          </header>

          {/* Content View */}
          <main className="flex-1 p-3 sm:p-4 md:p-6 pb-[calc(4.75rem+env(safe-area-inset-bottom))] md:pb-6 max-w-[1320px] w-full mx-auto">
            {children}
          </main>

          {/* Mobile Bottom Navigation Bar */}
          <nav
            aria-label="Primary dashboard navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-rule flex items-center justify-around z-30 px-1 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
          >
            {bottomNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  prefetch={true}
                  className={`flex-1 flex flex-col items-center justify-center py-1 rounded-full transition-colors ${
                    active ? "text-brand-deep font-bold bg-wash" : "text-ink-soft hover:text-ink"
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
