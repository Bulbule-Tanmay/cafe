import Link from "next/link";
import { ShieldAlert, ArrowLeft, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { logoutAction } from "@/features/auth/actions";

export default async function UnauthorizedDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center p-6 border-line shadow-xs">
        <CardContent className="space-y-4 pt-4">
          <div className="w-12 h-12 rounded-full bg-[#FDF2F2] border border-[#F8C8C6] text-danger flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-xl font-bold text-ink">
              Access Restricted
            </h1>
            <p className="text-xs text-muted max-w-sm mx-auto">
              You do not have permission to access this module in &apos;{slug}&apos;.
              Please contact the restaurant owner or switch to an authorized staff profile.
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-2">
            <Link href={`/${slug}/dashboard`}>
              <Button variant="secondary" size="sm" className="w-full sm:w-auto">
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                Return to Dashboard
              </Button>
            </Link>

            <form action={logoutAction} className="w-full sm:w-auto">
              <Button variant="outline" size="sm" type="submit" className="w-full text-danger hover:text-danger">
                <LogOut className="w-4 h-4 mr-1.5" />
                Sign Out
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
