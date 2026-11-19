import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { APP_CONFIG } from "@/lib/config";

/**
 * Deep diagnostic health check for uptime monitors & internal operations.
 * Requires Bearer token authentication matching CRON_SECRET or HEALTH_SECRET.
 */
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("Authorization");
    const secret = process.env.HEALTH_SECRET || process.env.CRON_SECRET;

    if (!secret || authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = createAdminClient();
    const startTime = Date.now();

    const { count: restaurantCount, error: restError } = await supabase
      .from("restaurants")
      .select("id", { count: "exact", head: true });

    const { count: activeCount, error: activeError } = await supabase
      .from("restaurants")
      .select("id", { count: "exact", head: true })
      .eq("plan_status", "active");

    const durationMs = Date.now() - startTime;

    if (restError || activeError) {
      return NextResponse.json(
        {
          status: "unhealthy",
          dbError: restError?.message || activeError?.message,
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: "healthy",
      service: `${APP_CONFIG.name} Deep Diagnostics`,
      dbLatencyMs: durationMs,
      metrics: {
        totalRestaurants: restaurantCount ?? 0,
        activeSubscriptions: activeCount ?? 0,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
