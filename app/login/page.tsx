import Link from "next/link";
import { UtensilsCrossed } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";
import { APP_CONFIG } from "@/lib/config";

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
              {APP_CONFIG.name}
            </span>
          </Link>
          <p className="text-xs text-muted">
            Staff & Administration Portal
          </p>
        </div>

        {/* Login Form Card */}
        <Card className="shadow-xs">
          <CardHeader>
            <CardTitle>Sign in to your station</CardTitle>
            <CardDescription>
              Enter your email and password to access your restaurant dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm returnUrl={returnUrl} initialError={error} />
          </CardContent>
        </Card>

        {/* Support note */}
        <div className="text-center space-y-2 text-xs text-muted">
          <p>
            New restaurant partner?{" "}
            <Link href="/signup" className="text-primary font-medium hover:underline">
              Register your restaurant
            </Link>
          </p>
          <p className="text-[11px]">
            Need help? Contact{" "}
            <a href={`mailto:${APP_CONFIG.supportEmail}`} className="text-ink font-medium hover:underline">
              {APP_CONFIG.supportEmail}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
