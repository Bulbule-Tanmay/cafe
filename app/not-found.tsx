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
    <main className="min-h-screen bg-[#FAF7F2] text-[#1F1A17] flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-8 rounded-3xl border border-[#E7DFD3] shadow-sm text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#B8402A]/10 text-[#B8402A] flex items-center justify-center mx-auto">
          <UtensilsCrossed className="w-8 h-8" />
        </div>

        <header className="space-y-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#B8402A] bg-[#B8402A]/10 px-2.5 py-1 rounded-full">
            404 Error
          </span>
          <h1 className="font-display text-2xl font-black text-[#1F1A17]">
            Table or Page Not Found
          </h1>
          <p className="text-xs text-[#6F655C] leading-relaxed">
            The page or table QR link you followed might have expired, been moved, or does not exist.
          </p>
        </header>

        <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
          <Link href="/" className="flex-1">
            <Button className="w-full text-xs font-bold bg-[#B8402A] hover:bg-[#A03520] shadow-xs flex items-center justify-center gap-1.5">
              <Home className="w-4 h-4" />
              <span>Cryemic Home</span>
            </Button>
          </Link>
          <Link href="/cafe-mocha" className="flex-1">
            <Button variant="outline" className="w-full text-xs font-bold border-[#E7DFD3] hover:bg-[#FAF7F2] flex items-center justify-center gap-1.5">
              <Coffee className="w-4 h-4 text-[#B8402A]" />
              <span>Demo Café Menu</span>
            </Button>
          </Link>
        </div>

        <footer className="pt-4 border-t border-[#E7DFD3] text-[11px] text-[#6F655C]">
          <span>Restaurant Staff? </span>
          <Link href="/login" className="text-[#B8402A] font-bold hover:underline inline-flex items-center gap-1">
            <LogIn className="w-3 h-3 inline" />
            <span>Sign in to dashboard</span>
          </Link>
        </footer>
      </div>
    </main>
  );
}