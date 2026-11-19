import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { broadcastCampaign } from "@/features/marketing/push-sender";

/**
 * Scheduled Marketing Campaigns Dispatcher Cron Job.
 * Secured via Bearer token: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  try {
    // 1. Verify Authorization Bearer token
    const authHeader = request.headers.get("Authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }

    if (!authHeader || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const nowIso = new Date().toISOString();

    // 2. Find campaigns scheduled for now or earlier
    const { data: pendingCampaigns, error: fetchError } = await supabase
      .from("campaigns")
      .select("id, restaurant_id, title")
      .eq("status", "scheduled")
      .lte("scheduled_at", nowIso);

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const processedCampaigns: string[] = [];

    for (const camp of pendingCampaigns || []) {
      try {
        await broadcastCampaign(camp.id, camp.restaurant_id);
        processedCampaigns.push(camp.id);
      } catch (err) {
        console.error(`Failed to broadcast campaign ${camp.id}:`, err);
        await supabase
          .from("campaigns")
          .update({ status: "failed" })
          .eq("id", camp.id);
      }
    }

    return NextResponse.json({
      status: "success",
      processedCount: processedCampaigns.length,
      processedIds: processedCampaigns,
      executedAt: nowIso,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
