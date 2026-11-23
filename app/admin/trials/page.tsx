import { getTrialsData } from "@/features/admin/queries";
import { TrialsDashboard } from "@/features/admin/components/trials-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminTrialsPage() {
  const trials = await getTrialsData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
          7-Day Free Trial Management
        </h1>
        <p className="text-xs text-muted">
          Active free trials, Autopay mandate statuses, anti-repeat claim protection, and extension controls.
        </p>
      </div>

      <TrialsDashboard initialTrials={trials} />
    </div>
  );
}
