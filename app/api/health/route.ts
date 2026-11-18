import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Health check & keep-alive route.
 * Pings Supabase with a lightweight query to prevent free-tier project pausing.
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const startTime = Date.now();

    // Lightweight query on restaurants
    const { count, error } = await supabase
      .from("restaurants")
      .select("id", { count: "exact", head: true });

    const durationMs = Date.now() - startTime;

    if (error && error.code !== "PGRST116") {
      // In development placeholder environment, error may occur if Supabase credentials are empty
      return NextResponse.json({
        status: "warn",
        message: "Supabase connection error (check environment credentials)",
        error: error.message,
        timestamp: new Date().toISOString(),
      }, { status: 200 });
    }

    return NextResponse.json({
      status: "healthy",
      service: "DineFlow API",
      dbLatencyMs: durationMs,
      restaurantsRegistered: count ?? 0,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({
      status: "error",
      message,
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
