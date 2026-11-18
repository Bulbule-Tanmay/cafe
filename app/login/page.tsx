import Link from "next/link";
import { UtensilsCrossed, ShieldCheck, ArrowRight, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnUrl?: string; error?: string }>;
}) {
  const { returnUrl, error } = await searchParams;

  return (
    <div className="min-h-screen bg-bg flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[10px] bg-primary flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <span className="font-display text-2xl font-bold tracking-tight text-ink">
              DineFlow
            </span>
          </Link>
          <p className="text-xs text-muted">
            Staff & Administration Portal
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-[8px] bg-[#FDF2F2] border border-[#F8C8C6] text-xs text-danger font-medium text-center">
            {error === "unauthorized"
              ? "Access denied. Insufficient permissions."
              : "Authentication error. Please check your credentials."}
          </div>
        )}

        {/* Login Form Card */}
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle>Sign in to your station</CardTitle>
            <CardDescription>
              Enter your email and password to access the restaurant terminal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action={`/api/auth/login?returnUrl=${encodeURIComponent(returnUrl || "")}`} method="POST" className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  Email Address
                </label>
                <Input
                  type="email"
                  name="email"
                  placeholder="e.g. cashier@cafemocha.in"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-ink">
                    Password
                  </label>
                  <a href="#" className="text-xs text-primary hover:underline">
                    Forgot?
                  </a>
                </div>
                <Input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  required
                />
              </div>

              <Button type="submit" className="w-full mt-2">
                Sign In
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </form>

            {/* Quick Demo Access Bar for Evaluation */}
            <div className="pt-4 border-t border-line space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-muted uppercase tracking-wider">
                  Quick Demo Access
                </span>
                <span className="text-[10px] text-muted">Phase 1 Preview</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link href="/admin">
                  <Button variant="secondary" size="sm" className="w-full text-xs justify-start h-9">
                    <ShieldCheck className="w-3.5 h-3.5 mr-1 text-primary shrink-0" />
                    <span className="truncate">Platform Admin</span>
                  </Button>
                </Link>

                <Link href="/cafe-mocha/dashboard">
                  <Button variant="secondary" size="sm" className="w-full text-xs justify-start h-9">
                    <UserCheck className="w-3.5 h-3.5 mr-1 text-primary shrink-0" />
                    <span className="truncate">Cafe Mocha POS</span>
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Support note */}
        <p className="text-center text-[11px] text-muted">
          Need an account for your restaurant?{" "}
          <Link href="/contact" className="text-primary font-medium hover:underline">
            Contact DineFlow Onboarding
          </Link>
        </p>
      </div>
    </div>
  );
}
