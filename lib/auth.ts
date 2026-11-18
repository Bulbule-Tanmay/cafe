import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Role = "super_admin" | "owner" | "manager" | "cashier" | "waiter";

export interface MembershipRecord {
  id: string;
  user_id: string;
  restaurant_id: string | null;
  role: Role;
  is_active: boolean;
  restaurant?: {
    id: string;
    name: string;
    slug: string;
    plan_status: "trial" | "active" | "expired" | "suspended";
    trial_ends_at: string;
    active_until: string | null;
  } | null;
}

export interface UserContext {
  id: string;
  email: string;
  isSuperAdmin: boolean;
  impersonatingRestaurantId?: string | null;
}

export const ROLE_HIERARCHY: Record<Role, number> = {
  super_admin: 100,
  owner: 80,
  manager: 60,
  cashier: 40,
  waiter: 20,
};

/**
 * Gets the current authenticated Supabase user.
 */
export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Checks if the current user is a platform super-admin.
 */
export async function isSuperAdmin(userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("memberships")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "super_admin")
    .eq("is_active", true)
    .maybeSingle();

  return !!data;
}

/**
 * Gets the current user's membership and permissions for a specific restaurant.
 * Handles super-admin impersonation seamlessly.
 */
export async function getRestaurantAuthContext(restaurantSlug: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, membership: null, restaurant: null, isSuperAdmin: false, isImpersonating: false };
  }

  const supabase = await createClient();

  // 1. Fetch restaurant
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", restaurantSlug)
    .maybeSingle();

  if (!restaurant) {
    return { user, membership: null, restaurant: null, isSuperAdmin: false, isImpersonating: false };
  }

  // 2. Check if super admin
  const userIsSuperAdmin = await isSuperAdmin(user.id);

  // 3. Check impersonation cookie
  const cookieStore = await cookies();
  const impersonateCookie = cookieStore.get("dineflow_impersonate_restaurant_id")?.value;
  const isImpersonating = userIsSuperAdmin && impersonateCookie === restaurant.id;

  // 4. Fetch user's direct membership in this restaurant
  const { data: membership } = await supabase
    .from("memberships")
    .select("id, user_id, restaurant_id, role, is_active")
    .eq("user_id", user.id)
    .eq("restaurant_id", restaurant.id)
    .eq("is_active", true)
    .maybeSingle();

  return {
    user,
    membership: membership as MembershipRecord | null,
    restaurant,
    isSuperAdmin: userIsSuperAdmin,
    isImpersonating,
  };
}

/**
 * Guard that enforces required roles for a restaurant route.
 * Redirects or throws if unauthorized.
 */
export async function requireRestaurantAccess(
  restaurantSlug: string,
  allowedRoles: Role[] = ["owner", "manager", "cashier", "waiter"]
) {
  const ctx = await getRestaurantAuthContext(restaurantSlug);

  if (!ctx.user) {
    redirect(`/login?returnUrl=/${restaurantSlug}/dashboard`);
  }

  if (!ctx.restaurant) {
    redirect("/404");
  }

  // Super-admin can access anything
  if (ctx.isSuperAdmin) {
    return ctx;
  }

  if (!ctx.membership || !allowedRoles.includes(ctx.membership.role)) {
    redirect(`/${restaurantSlug}/dashboard/unauthorized`);
  }

  return ctx;
}

/**
 * Guard that enforces platform super-admin access.
 */
export async function requireSuperAdminAccess() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?returnUrl=/admin");
  }

  const superAdmin = await isSuperAdmin(user.id);
  if (!superAdmin) {
    redirect("/login?error=unauthorized");
  }

  return user;
}
