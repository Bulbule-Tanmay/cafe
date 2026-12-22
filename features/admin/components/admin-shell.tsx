"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Menu,
  X,
  Search,
  LogOut,
  Shield,
  Command,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CryemicLogo } from "@/components/ui/cryemic-logo";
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
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Header */}
      <header className="h-16 border-b border-rule bg-white/95 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 -ml-2 rounded-full text-ink-soft hover:text-ink hover:bg-wash lg:hidden cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href="/admin" className="flex items-center gap-2.5 group">
            <CryemicLogo size={36} />
            <div className="flex items-center gap-2">
              <span className="font-display text-xl font-extrabold [font-stretch:88%] tracking-[-0.025em] text-ink">
                {APP_CONFIG.name}
              </span>
              <Badge variant="primary" className="text-[10px] uppercase font-bold tracking-[0.08em] py-0 px-2">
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
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-rule bg-wash/55 hover:bg-wash hover:border-[#2b9a0040] text-ink-soft text-xs transition-colors group cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-ink-soft group-hover:text-brand-deep transition-colors" />
            <span className="hidden sm:inline font-medium">Jump to cafe, invoice, or user...</span>
            <span className="sm:hidden font-medium">Search...</span>
            <span className="hidden sm:inline-flex items-center gap-0.5 ml-2 px-1.5 py-0.5 text-[10px] font-mono text-ink-soft bg-white border border-rule rounded-full">
              <Command className="w-2.5 h-2.5" /> K
            </span>
          </button>

          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-xs font-bold text-ink leading-tight flex items-center gap-1 justify-end">
                <Shield className="w-3 h-3 text-brand-deep inline" />
                Super Admin
              </p>
              <p className="text-[11px] text-ink-soft font-medium truncate max-w-[160px]">{userEmail}</p>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="p-2 rounded-full border border-rule hover:bg-[#FDF2F2] text-ink-soft hover:text-danger transition-colors cursor-pointer"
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
        <aside className="hidden lg:block w-64 border-r border-rule bg-white shrink-0 min-h-[calc(100vh-4rem)]">
          <div className="sticky top-16">
            <AdminNav />
          </div>
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-ink/50 backdrop-blur-2xs animate-in fade-in"
              onClick={() => setMobileMenuOpen(false)}
            />

            <div className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200 border-r border-rule">
              <div className="p-4 border-b border-rule flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CryemicLogo size={32} />
                  <span className="font-display font-extrabold [font-stretch:88%] text-ink">
                    Super Admin
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full text-ink-soft hover:text-ink hover:bg-wash cursor-pointer"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto">
                <AdminNav onItemClick={() => setMobileMenuOpen(false)} />
              </div>

              <div className="p-4 border-t border-rule text-xs text-ink-soft">
                <p className="font-bold text-ink truncate">{userEmail}</p>
                <p className="text-[11px] text-brand-text font-semibold">Super Administrator</p>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-white">
          {children}
        </main>
      </div>

      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        searchAction={getGlobalSearch}
      />
    </div>
  );
}
