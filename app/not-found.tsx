import Link from "next/link";
import type { Metadata } from "next";
import { UtensilsCrossed, Home, Coffee, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "404 — Table or Page Not Found",
  description: "The page or table QR link you followed might have expired, been moved, or does not exist.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#d7e3d0] shadow-sm text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#167a00]/10 text-[#167a00] flex items-center justify-center mx-auto">
          <UtensilsCrossed className="w-8 h-8" />
        </div>

        <header className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#167a00] bg-[#167a00]/10 px-2.5 py-1 rounded-full">
            404 Error
          </span>
          <h1 className="font-display text-2xl font-black text-[#0f1a0c]">
            Table or Page Not Found
          </h1>
          <p className="text-xs text-[#3b4836] leading-relaxed">
            The page or table QR link you followed might have expired, been moved, or does not exist.
          </p>
        </header>

        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
          <Link href="/" className="flex-1">
            <Button className="w-full text-xs font-bold bg-[#167a00] hover:bg-[#0f5c00] shadow-xs flex items-center justify-center gap-1.5">
              <Home className="w-4 h-4" />
              <span>Cryemic Home</span>
            </Button>
          </Link>
          <Link href="/cafe-mocha" className="flex-1">
            <Button variant="outline" className="w-full text-xs font-bold border-[#d7e3d0] hover:bg-[#eef7e7] flex items-center justify-center gap-1.5">
              <Coffee className="w-4 h-4 text-[#167a00]" />
              <span>Demo Café Menu</span>
            </Button>
          </Link>
        </div>

        <footer className="pt-4 border-t border-[#d7e3d0] text-[11px] text-[#3b4836]">
          <span>Restaurant Staff? </span>
          <Link href="/login" className="text-[#167a00] font-bold hover:underline inline-flex items-center gap-1">
            <LogIn className="w-3 h-3 inline" />
            <span>Sign in to dashboard</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}