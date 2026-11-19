import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Daily Auto-Lock Job for DineFlow.
 * Automatically marks restaurants as 'expired' when trial or active subscription ends.
 * Can be triggered by Vercel Cron or an authenticated manual ping.
 */
export async function GET(request: Request) {
  try {
    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();

    // 1. Find all active or trial restaurants that have passed their deadline
    // Condition A: active_until has passed
    // Condition B: active_until is null AND trial_ends_at has passed
    const { data: expiredCandidates, error: fetchError } = await supabase
      .from("restaurants")
      .select("id, name, slug, plan_status, trial_ends_at, active_until")
      .in("plan_status", ["trial", "active"])
      .or(`active_until.lt.${nowIso},and(active_until.is.null,trial_ends_at.lt.${nowIso})`);

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const lockedCount = expiredCandidates?.length || 0;
    const lockedIds: string[] = [];

    if (expiredCandidates && expiredCandidates.length > 0) {
      for (const rest of expiredCandidates) {
        // Update to expired
        await supabase
          .from("restaurants")
          .update({ plan_status: "expired" })
          .eq("id", rest.id);

        // Record in audit log
        await supabase.from("audit_log").insert({
          restaurant_id: rest.id,
          action: "plan_auto_locked",
          entity: "restaurants",
          entity_id: rest.id,
          meta: {
            previous_status: rest.plan_status,
            active_until: rest.active_until,
            trial_ends_at: rest.trial_ends_at,
            timestamp: nowIso,
          },
        });

        lockedIds.push(rest.slug);
      }
    }

    return NextResponse.json({
      status: "success",
      lockedCount,
      lockedSlugs: lockedIds,
      executedAt: nowIso,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
