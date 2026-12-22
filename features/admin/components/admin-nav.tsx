"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  CreditCard,
  Clock,
  TrendingUp,
  Megaphone,
  Headphones,
  ScrollText,
  Activity,
  Settings,
} from "lucide-react";

export const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Cafes", href: "/admin/restaurants", icon: Store },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: CreditCard },
  { label: "Trials", href: "/admin/trials", icon: Clock },
  { label: "Revenue & GMV", href: "/admin/revenue", icon: TrendingUp },
  { label: "Growth / Marketing", href: "/admin/marketing", icon: Megaphone },
  { label: "Support", href: "/admin/support", icon: Headphones },
  { label: "Audit Log", href: "/admin/audit", icon: ScrollText },
  { label: "System Health", href: "/admin/health", icon: Activity },
  { label: "Platform Settings", href: "/admin/settings", icon: Settings },
];

interface AdminNavProps {
  onItemClick?: () => void;
}

export function AdminNav({ onItemClick }: AdminNavProps) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1 px-3 py-4 text-xs font-medium">
      <div className="px-3 pb-2 text-[10.5px] font-bold uppercase tracking-[0.08em] text-brand-text">
        Platform Operations
      </div>

      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onItemClick}
            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-full transition-colors border ${
              isActive
                ? "bg-wash text-brand-deep font-bold border-[#2b9a0029]"
                : "text-ink-soft hover:text-ink hover:bg-wash/55 border-transparent"
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? "text-brand-deep" : "text-ink-soft/80"
                }`}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {isActive && <span className="w-2 h-2 rounded-full bg-brand shrink-0" />}
          </Link>
        );
      })}
    </nav>
  );
}
