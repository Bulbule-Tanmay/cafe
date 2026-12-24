import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAllowedPushEndpoint } from "@/features/marketing/validations";

const ResubscribeSchema = z.object({
  oldEndpoint: z.string().url().optional().nullable(),
  endpoint: z.string().url().refine(isAllowedPushEndpoint),
  p256dh: z.string().min(1),
  auth: z.string().min(1),
});

/**
 * Handles service-worker pushsubscriptionchange events when a browser rotates keys/endpoint.
 * Updates only already-active rows matching oldEndpoint, preserving restaurant_id,
 * customer_id, marketing_consent, and is_staff_test.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = ResubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid subscription payload" }, { status: 400 });
  }

  const { oldEndpoint, endpoint, p256dh, auth } = parsed.data;
  if (!oldEndpoint) {
    return NextResponse.json({ updated: 0 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("push_subscriptions")
    .update({
      endpoint,
      p256dh,
      auth,
      updated_at: new Date().toISOString(),
    })
    .eq("endpoint", oldEndpoint)
    .eq("is_active", true)
    .select("id");

  if (error) {
    return NextResponse.json({ error: "Failed to rotate subscription" }, { status: 500 });
  }

  return NextResponse.json({ updated: (data || []).length });
}
