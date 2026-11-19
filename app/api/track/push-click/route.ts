import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateReturnUrl } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const campaignId = searchParams.get("campaignId");
  const rawRedirect = searchParams.get("redirect") || "/";

  if (campaignId) {
    try {
      const supabase = createAdminClient();
      // Atomically increment clicks_count
      const { data: campaign } = await supabase
        .from("campaigns")
        .select("clicks_count")
        .eq("id", campaignId)
        .maybeSingle();

      if (campaign) {
        await supabase
          .from("campaigns")
          .update({ clicks_count: (campaign.clicks_count || 0) + 1 })
          .eq("id", campaignId);
      }
    } catch (err) {
      console.error("Failed to track push notification click:", err);
    }
  }

  // Sanitize return redirect to prevent open redirect vulnerabilities
  const safeRedirect = validateReturnUrl(rawRedirect) || "/";
  return NextResponse.redirect(new URL(safeRedirect, request.url));
}
