import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { APP_CONFIG } from "@/lib/config";

/**
 * Public lightweight health check.
 * Strictly avoids leaking tenant counts or business intelligence.
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const startTime = Date.now();

    // Lightweight query: check database connectivity without returning row counts
    const { error } = await supabase
      .from("restaurants")
      .select("id")
      .limit(1)
      .maybeSingle();

    const durationMs = Date.now() - startTime;

    if (error && error.code !== "PGRST116") {
      return NextResponse.json(
        {
          status: "degraded",
          service: `${APP_CONFIG.name} API`,
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: "healthy",
      service: `${APP_CONFIG.name} API`,
      latencyMs: durationMs,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Service unavailable";
    return NextResponse.json(
      {
        status: "error",
        message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
