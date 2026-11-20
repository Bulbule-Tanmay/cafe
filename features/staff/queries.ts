import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { StaffMemberRecord } from "./types";
import { Role } from "@/lib/auth";

/**
 * Fetches all staff members and their operational roles for a restaurant.
 */
export async function getRestaurantStaffMembers(
  restaurantSlug: string
): Promise<StaffMemberRecord[]> {
  const supabase = await createClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", restaurantSlug)
    .single();

  if (!restaurant) {
    return [];
  }

  const { data: memberships, error } = await supabase
    .from("memberships")
    .select("id, user_id, role, is_active, created_at")
    .eq("restaurant_id", restaurant.id)
    .order("created_at", { ascending: true });

  if (error || !memberships) {
    return [];
  }

  // Resolve user emails only for the specific user IDs we need (not all users)
  const admin = createAdminClient();
  const userIds = memberships.map((m) => m.user_id);
  const emailMap = new Map<string, string>();

  // Fetch each user individually - much faster than listUsers() for small teams
  await Promise.all(
    userIds.map(async (uid) => {
      try {
        const { data } = await admin.auth.admin.getUserById(uid);
        if (data?.user?.email) {
          emailMap.set(uid, data.user.email);
        }
      } catch {
        // skip
      }
    })
  );

  return memberships.map((m) => ({
    id: m.id,
    user_id: m.user_id,
    email: emailMap.get(m.user_id) || "staff@cryemic.in",
    role: m.role as Role,
    is_active: m.is_active,
    created_at: m.created_at,
  }));
}
