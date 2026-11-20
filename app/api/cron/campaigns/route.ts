import { NextResponse } from "next/server";
import { claimAndProcessQueue } from "@/features/marketing/push-sender";

/**
 * Scheduled Marketing Campaigns Dispatcher Cron Job.
 * Secured via Bearer token: Authorization: Bearer <CRON_SECRET>
 * Processes queued campaigns and triggered schedules via atomic worker loop.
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

    const nowIso = new Date().toISOString();

    // 2. Claim and process campaigns from queue within 25 second budget
    const { processedCampaigns } = await claimAndProcessQueue(25000);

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
