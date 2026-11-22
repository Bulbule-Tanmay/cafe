import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Cryemic Daily Wallet Expiry Cron Job.
 * Expires inactive reward wallet accounts after 90 days of inactivity.
 * Appends an 'expiry' transaction row to maintain the ledger invariant and zeroes balance.
 * Authenticated via Bearer token: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  try {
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
    const { data: expiredCount, error } = await supabase.rpc("expire_stale_wallets", {
      p_batch_size: 250,
    });

    if (error) {
      console.error("Wallet expiry cron RPC failed:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      status: "ok",
      expiredCount: Number(expiredCount || 0),
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    console.error("Wallet expiry cron exception:", err);
    return NextResponse.json({ error: "Internal cron execution error" }, { status: 500 });
  }
}
