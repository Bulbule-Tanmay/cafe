import Link from "next/link";
import type { Metadata } from "next";
import { CryemicLogo } from "@/components/ui/cryemic-logo";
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
    <main className="relative isolate min-h-screen bg-white flex flex-col justify-center items-center p-4 py-12 overflow-hidden">
      <div
        aria-hidden="true"
        className="mp-hero-glow absolute -top-40 left-1/2 -translate-x-1/2 -z-10 w-[760px] h-[760px] rounded-full pointer-events-none"
      />
      <h1 className="sr-only">Register Your Restaurant on Cryemic</h1>
      <div className="w-full max-w-lg space-y-6">
        <header className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <CryemicLogo size={42} />
            <span className="font-display text-2xl font-extrabold [font-stretch:88%] tracking-[-0.025em] text-ink">
              {APP_CONFIG.name}
            </span>
          </Link>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand-text">
            Independent Café POS &amp; QR Table Ordering
          </p>
        </header>

        <Card className="rounded-[24px] p-1">
          <CardHeader>
            <CardTitle className="text-xl">Launch your café station</CardTitle>
            <CardDescription>
              Set up your digital menu, tables, and billing in under 5 minutes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SignupForm />
          </CardContent>
        </Card>

        <footer className="text-center space-y-2 text-xs text-ink-soft">
          <p>
            Already have an active account?{" "}
            <Link href="/login" className="text-brand-deep font-bold hover:underline">
              Sign in to your station
            </Link>
          </p>
          <p className="text-[11px]">
            By continuing, you agree to Cryemic&apos;s{" "}
            <Link href="/terms" className="hover:underline text-ink font-medium">Terms of Service</Link>
            {" "}and{" "}
            <Link href="/privacy" className="hover:underline text-ink font-medium">Privacy Policy</Link>.
          </p>
        </footer>
      </div>
    </main>
  );
}
