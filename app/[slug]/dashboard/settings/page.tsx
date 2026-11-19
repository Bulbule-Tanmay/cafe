import { notFound } from "next/navigation";
import { requireRestaurantAccess } from "@/lib/auth";
import { getRestaurantSettings } from "@/features/settings/queries";
import { SettingsManager } from "@/features/settings/components/settings-manager";
import { Settings } from "lucide-react";

export const metadata = {
  title: "Restaurant Settings — Cryemic",
  description: "Configure profile, GST taxes, UPI payments, receipts, and operations.",
};

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Guard: Owner-only access
  await requireRestaurantAccess(slug, ["owner"]);

  const settings = await getRestaurantSettings(slug);
  if (!settings) {
    return notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-[10px] bg-primary/10 flex items-center justify-center text-primary">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Restaurant Settings
          </h1>
          <p className="text-xs text-muted">
            Manage your store profile, Indian GST tax parameters, Bharat UPI QR payments, and receipt branding.
          </p>
        </div>
      </div>

      <SettingsManager settings={settings} />
    </div>
  );
}
