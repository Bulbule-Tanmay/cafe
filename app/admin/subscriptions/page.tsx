import { getSubscriptionsAndBillingData } from "@/features/admin/queries";
import { SubscriptionsView } from "@/features/admin/components/subscriptions-view";
import { ReconcileButton } from "@/features/admin/components/reconcile-button";

export const dynamic = "force-dynamic";

export default async function AdminSubscriptionsPage() {
  const data = await getSubscriptionsAndBillingData();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            Subscriptions & Billing Operations
          </h1>
          <p className="text-xs text-muted">
            Manage live Razorpay recurring autopay subscriptions, failed payment queues, and reconcile drift.
          </p>
        </div>

        <ReconcileButton />
      </div>

      <SubscriptionsView
        activeSubscriptions={data.activeSubscriptions}
        failedPayments={data.failedPayments}
        upcomingCharges={data.upcomingCharges}
        trialsEnding48h={data.trialsEnding48h}
      />
    </div>
  );
}
