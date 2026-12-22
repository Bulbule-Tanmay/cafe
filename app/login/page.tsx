import Link from "next/link";
import type { Metadata } from "next";
import { CryemicLogo } from "@/components/ui/cryemic-logo";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";
import { APP_CONFIG } from "@/lib/config";

export const metadata: Metadata = {
  title: "Staff Login",
  description: "Sign in to your restaurant station, POS terminal, and kitchen display.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnUrl?: string; error?: string }>;
}) {
  const { returnUrl, error } = await searchParams;

  return (
    <main className="relative isolate min-h-screen bg-white flex flex-col justify-center items-center p-4 overflow-hidden">
      <div
        aria-hidden="true"
        className="mp-hero-glow absolute -top-40 left-1/2 -translate-x-1/2 -z-10 w-[720px] h-[720px] rounded-full pointer-events-none"
      />
      <h1 className="sr-only">Sign In to Cryemic Restaurant Station</h1>
      <div className="w-full max-w-md space-y-6">
        <header className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <CryemicLogo size={42} />
            <span className="font-display text-2xl font-extrabold [font-stretch:88%] tracking-[-0.025em] text-ink">
              {APP_CONFIG.name}
            </span>
          </Link>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand-text">
            Staff &amp; Administration Portal
          </p>
        </header>

        <Card className="rounded-[24px] p-1">
          <CardHeader>
            <CardTitle className="text-xl">Sign in to your station</CardTitle>
            <CardDescription>
              Enter your email and password to access your restaurant dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm returnUrl={returnUrl} initialError={error} />
          </CardContent>
        </Card>

        <footer className="text-center space-y-2 text-xs text-ink-soft">
          <p>
            New restaurant partner?{" "}
            <Link href="/signup" className="text-brand-deep font-bold hover:underline">
              Register your restaurant
            </Link>
          </p>
          <p className="text-[11px]">
            Need help? Contact{" "}
            <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-ink font-semibold hover:underline">
              {APP_CONFIG.supportEmail}
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
