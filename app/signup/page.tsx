import Link from "next/link";
import type { Metadata } from "next";
import { UtensilsCrossed } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { SignupForm } from "@/features/auth/components/signup-form";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Register Your Restaurant",
  description: "Create your restaurant account, configure tables and QR codes, and start serving diners.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-bg flex flex-col justify-center items-center p-4 py-12">
      <h1 className="sr-only">Register Your Restaurant on Cryemic</h1>
      <div className="w-full max-w-lg space-y-6">
        {/* Brand Header */}
        <header className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[10px] bg-primary flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-2xl font-bold tracking-tight text-ink">
              {APP_CONFIG.name}
            </span>
          </Link>
          <p className="text-xs text-muted">
            Independent Restaurant POS &amp; QR Table Ordering
          </p>
        </header>

        {/* Signup Form Card */}
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle>Launch Your Restaurant Station</CardTitle>
            <CardDescription>
              Set up your digital menu, tables, and billing in under 5 minutes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignupForm />
          </CardContent>
        </Card>

        {/* Footer Links */}
        <footer className="text-center space-y-2 text-xs text-muted">
          <p>
            Already have an active account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Sign in to your station
            </Link>
          </p>
          <p className="text-[11px]">
            By continuing, you agree to Cryemic&apos;s{" "}
            <Link href="/terms" className="hover:underline text-ink">Terms of Service</Link>
            {" "}and{" "}
            <Link href="/privacy" className="hover:underline text-ink">Privacy Policy</Link>.
          </p>
        </footer>
      </div>
    </main>
  );
}