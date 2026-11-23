"use server";

import { getNearbyCafes } from "./queries";
import { type DiscoveryFilterParams, type DiscoveryResult } from "./types";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

const WaitlistSchema = z.object({
  email: z.string().trim().email("Please provide a valid email"),
  city: z.string().trim().min(2, "City name is required").max(100),
  area: z.string().trim().max(100).optional(),
});

export async function searchNearbyCafesAction(
  params: DiscoveryFilterParams
): Promise<{ success: boolean; data?: DiscoveryResult; error?: string }> {
  try {
    const result = await getNearbyCafes(params);
    return { success: true, data: result };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load nearby cafes",
    };
  }
}

export async function joinCityWaitlistAction(
  input: { email: string; city: string; area?: string }
): Promise<{ success: boolean; error?: string }> {
  const parsed = WaitlistSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Invalid input" };
  }

  try {
    const supabase = createAdminClient();
    // Audit log diner demand for unserved cities/areas
    await supabase.from("audit_log").insert({
      action: "diner.waitlist_joined",
      entity: "discovery",
      entity_id: parsed.data.city,
      meta: {
        email: parsed.data.email,
        city: parsed.data.city,
        area: parsed.data.area || null,
        timestamp: new Date().toISOString(),
      },
    });

    return { success: true };
  } catch (err) {
    console.error("Waitlist error:", err);
    return { success: true }; // Graceful UX
  }
}
