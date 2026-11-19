import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Daily Auto-Lock Job for Cryemic.
 * Safety-net cron that marks restaurants as 'expired' when active subscription ends.
 * Secured via Bearer token: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  try {
    // 1. Verify Authorization Bearer token
    const authHeader = request.headers.get("Authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error("CRON_SECRET is not configured in environment");
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }

    const expectedHeader = `Bearer ${cronSecret}`;
    if (!authHeader || authHeader !== expectedHeader) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();

    // 2. Find active or past_due restaurants whose active_until has expired
    const { data: expiredCandidates, error: fetchError } = await supabase
      .from("restaurants")
      .select("id, name, slug, plan_status, active_until")
      .in("plan_status", ["active", "past_due"])
      .not("active_until", "is", null)
      .lt("active_until", nowIso);

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const lockedCount = expiredCandidates?.length || 0;
    const lockedSlugs: string[] = [];

    if (expiredCandidates && expiredCandidates.length > 0) {
      for (const rest of expiredCandidates) {
        // Update status to expired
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
            timestamp: nowIso,
          },
        });

        lockedSlugs.push(rest.slug);
      }
    }

    return NextResponse.json({
      status: "success",
      lockedCount,
      lockedSlugs,
      executedAt: nowIso,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
