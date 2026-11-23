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
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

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
      <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted">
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
            className={`flex items-center gap-3 px-3 py-2 rounded-[8px] transition-colors ${
              isActive
                ? "bg-primary text-white font-semibold shadow-xs"
                : "text-muted hover:text-ink hover:bg-bg"
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isActive ? "text-white" : "text-muted"
              }`}
            />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
