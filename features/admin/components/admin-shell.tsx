"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  UtensilsCrossed,
  Menu,
  X,
  Search,
  LogOut,
  Shield,
  Command,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { AdminNav } from "./admin-nav";
import { CommandPalette } from "./command-palette";
import { getGlobalSearch } from "../queries";
import { APP_CONFIG } from "@/lib/config";
import { logoutAction } from "@/features/auth/actions";

interface AdminShellProps {
  userEmail: string;
  children: React.ReactNode;
}

export function AdminShell({ userEmail, children }: AdminShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Global Ctrl/Cmd + K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Top Header */}
      <header className="h-16 border-b border-line bg-surface px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          {/* Mobile hamburger menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-[6px] text-muted hover:text-ink hover:bg-bg lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Logo & Brand */}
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

        {/* Global Search / Command Palette Trigger */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-[8px] border border-line bg-bg hover:bg-surface text-muted text-xs transition-colors shadow-2xs group"
          >
            <Search className="w-3.5 h-3.5 text-muted group-hover:text-primary transition-colors" />
            <span className="hidden sm:inline">Jump to cafe, invoice, or user...</span>
            <span className="sm:hidden">Search...</span>
            <span className="hidden sm:inline-flex items-center gap-0.5 ml-2 px-1.5 py-0.5 text-[10px] font-mono text-muted bg-surface border border-line rounded">
              <Command className="w-2.5 h-2.5" /> K
            </span>
          </button>

          {/* Super Admin User Profile & Sign Out */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-xs font-semibold text-ink leading-tight flex items-center gap-1 justify-end">
                <Shield className="w-3 h-3 text-primary inline" />
                Super Admin
              </p>
              <p className="text-[11px] text-muted font-medium truncate max-w-[150px]">{userEmail}</p>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="p-2 rounded-[6px] border border-line hover:bg-bg text-muted hover:text-danger transition-colors"
                title="Sign out of Admin"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Body with Sidebar + Content */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block w-64 border-r border-line bg-surface shrink-0 min-h-[calc(100vh-4rem)]">
          <div className="sticky top-16">
            <AdminNav />
          </div>
        </aside>

        {/* Mobile Slide-out Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-2xs animate-in fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />

            {/* Slide-out Menu Panel */}
            <div className="relative w-72 max-w-[85vw] bg-surface h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
              <div className="p-4 border-b border-line flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[6px] bg-primary flex items-center justify-center text-white">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <span className="font-display font-bold text-ink">Super-Admin</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-[6px] text-muted hover:text-ink hover:bg-bg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <AdminNav onItemClick={() => setMobileMenuOpen(false)} />
              </div>

              <div className="p-4 border-t border-line text-xs text-muted">
                <p className="font-semibold text-ink truncate">{userEmail}</p>
                <p className="text-[11px] text-muted">Super Administrator</p>
              </div>
            </div>
          </div>
        )}

        {/* Content Pane */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        searchAction={getGlobalSearch}
      />
    </div>
  );
}
