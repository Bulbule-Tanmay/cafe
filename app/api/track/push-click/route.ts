import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { validateReturnUrl } from "@/lib/auth";
import { normalizeAndValidateDeepLink } from "@/features/marketing/validations";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const campaignId = searchParams.get("campaignId");
  const recipientId = searchParams.get("rid");
  const rawRedirect = searchParams.get("redirect") || "/";

  // Normalize own-domain https:// links and reject external domains
  const checkedLink = normalizeAndValidateDeepLink(rawRedirect);
  const candidatePath = checkedLink.valid && checkedLink.value ? checkedLink.value : "/";
  const safeRedirect = validateReturnUrl(candidatePath) || "/";
  const redirectUrl = new URL(safeRedirect, request.url);

  if (campaignId && UUID_REGEX.test(campaignId)) {
    try {
      const supabase = createAdminClient();

      // Count at most one click per recipient when recipientId is provided
      if (recipientId && UUID_REGEX.test(recipientId)) {
        const { error: recErr } = await supabase.rpc("record_recipient_click", {
          p_campaign_id: campaignId,
          p_recipient_id: recipientId,
        });

        if (recErr) {
          // Fallback if migration 00026 isn't applied yet: only increment if clicked_at is null
          const { data: updated } = await supabase
            .from("campaign_recipients")
            .update({ clicked_at: new Date().toISOString() })
            .eq("id", recipientId)
            .eq("campaign_id", campaignId)
            .is("clicked_at", null)
            .select("id");

          if (updated && updated.length > 0) {
            await supabase.rpc("increment_campaign_clicks", { p_campaign_id: campaignId });
          }
        }
      } else {
        await supabase.rpc("increment_campaign_clicks", { p_campaign_id: campaignId });
      }
    } catch (err) {
      console.error("Failed to track push notification click:", err);
    }

    redirectUrl.searchParams.set("utm_campaign", campaignId);

    const response = NextResponse.redirect(redirectUrl);
    response.cookies.set("cryemic_campaign_id", campaignId, {
      path: "/",
      maxAge: 86400,
      sameSite: "lax",
      httpOnly: false,
    });

    return response;
  }

  return NextResponse.redirect(redirectUrl);
}
