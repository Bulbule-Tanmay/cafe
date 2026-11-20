import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateReturnUrl } from "@/lib/auth";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const campaignId = searchParams.get("campaignId");
  const rawRedirect = searchParams.get("redirect") || "/";

  // Sanitize return redirect to prevent open redirect vulnerabilities
  const safeRedirect = validateReturnUrl(rawRedirect) || "/";
  const redirectUrl = new URL(safeRedirect, request.url);

  if (campaignId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(campaignId)) {
    try {
      const supabase = createAdminClient();
      // Atomic increment via Postgres RPC (eliminates read-then-write race condition)
      const { error: rpcError } = await supabase.rpc("increment_campaign_clicks", {
        p_campaign_id: campaignId,
      });

      if (rpcError) {
        // Fallback in case RPC is not yet applied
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
      }
    } catch (err) {
      console.error("Failed to track push notification click:", err);
    }

    // Attach campaign attribution query param to URL
    redirectUrl.searchParams.set("utm_campaign", campaignId);

    const response = NextResponse.redirect(redirectUrl);

    // Set 24-hour attribution cookie for order tracking
    response.cookies.set("cryemic_campaign_id", campaignId, {
      path: "/",
      maxAge: 86400, // 24 hours
      sameSite: "lax",
      httpOnly: false,
    });

    return response;
  }

  return NextResponse.redirect(redirectUrl);
}
