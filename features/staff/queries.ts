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

  // Resolve user emails from auth
  const admin = createAdminClient();
  const { data: usersList } = await admin.auth.admin.listUsers();
  const userMap = new Map(usersList?.users?.map((u) => [u.id, u.email || ""]) || []);

  return memberships.map((m) => ({
    id: m.id,
    user_id: m.user_id,
    email: userMap.get(m.user_id) || "staff@cryemic.in",
    role: m.role as Role,
    is_active: m.is_active,
    created_at: m.created_at,
  }));
}
