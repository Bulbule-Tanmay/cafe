import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ORDER_PROTECTION } from "@/lib/config";
import { verifyCronAuth } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * Daily Privacy & Abuse-Table Cleanup Cron:
 * 1. Deletes rate_limit_events older than 1 day.
 * 2. Anonymizes orders.customer_phone and customer_name older than 90 days (DPDP retention).
 * Secured via Bearer token: Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret) {
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }

    if (!verifyCronAuth(request.headers.get("Authorization"), cronSecret)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const rateCutoff = new Date(
      Date.now() - ORDER_PROTECTION.rateLimitRetentionDays * 24 * 60 * 60 * 1000
    ).toISOString();
    const phoneCutoff = new Date(
      Date.now() - ORDER_PROTECTION.phoneRetentionDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const { error: rateErr, count: deletedRateEvents } = await supabase
      .from("rate_limit_events")
      .delete({ count: "exact" })
      .lt("created_at", rateCutoff);

    if (rateErr) {
      return NextResponse.json({ error: "Rate limit cleanup failed" }, { status: 500 });
    }

    const { error: phoneErr, count: anonymizedOrders } = await supabase
      .from("orders")
      .update({ customer_phone: null, customer_name: null }, { count: "exact" })
      .lt("created_at", phoneCutoff)
      .or("customer_phone.not.is.null,customer_name.not.is.null");

    if (phoneErr) {
      return NextResponse.json({ error: "Order PII retention cleanup failed" }, { status: 500 });
    }

    return NextResponse.json({
      status: "ok",
      deletedRateEvents: deletedRateEvents ?? 0,
      anonymizedOrders: anonymizedOrders ?? 0,
      executedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Cleanup cron error:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Internal cleanup error" }, { status: 500 });
  }
}
