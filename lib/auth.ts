import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APP_CONFIG } from "@/lib/config";
import type { User, SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";

export type Role = "super_admin" | "owner" | "manager" | "cashier" | "waiter";

export type PlanStatus = "pending" | "active" | "past_due" | "expired" | "suspended";

export interface RestaurantRecord {
  id: string;
  name: string;
  slug: string;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  gstin?: string | null;
  gst_enabled: boolean;
  gst_rate: number;
  prices_include_gst: boolean;
  upi_id?: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  cuisine?: string[] | null;
  opening_hours?: Record<string, string> | null;
  order_acceptance_mode: "manual" | "auto";
  receipt_header?: string | null;
  receipt_footer?: string | null;
  plan_status: PlanStatus;
  trial_ends_at?: string | null;
  active_until?: string | null;
  notes_internal?: string | null;
  created_at: string;
  updated_at: string;
}

export interface MembershipRecord {
  id: string;
  user_id: string;
  restaurant_id: string | null;
  role: Role;
  is_active: boolean;
  restaurant?: RestaurantRecord | null;
}

export interface UserContext {
  id: string;
  email: string;
  isSuperAdmin: boolean;
  impersonatingRestaurantId?: string | null;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface Entitlement {
  status: PlanStatus;
  canAccessSetup: boolean;
  canAccessPOS: boolean;
  canAcceptLiveOrders: boolean;
  canOrderViaQR: boolean;
  canBill: boolean;
  isReadOnly: boolean;
  warningMessage?: string;
}

export const ROLE_HIERARCHY: Record<Role, number> = {
  super_admin: 100,
  owner: 80,
  manager: 60,
  cashier: 40,
  waiter: 20,
};

/**
 * Validates and sanitizes a return URL to prevent open redirect vulnerabilities.
 * Only allows same-origin relative paths starting with a single '/'.
 */
export function validateReturnUrl(url: string | null | undefined): string {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  // Must start with a single '/' and not '//' or '/\'
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "";
  }
  // Prevent protocol smuggling: javascript:, data:, http:, https:
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || trimmed.includes("javascript:") || trimmed.includes("data:")) {
    return "";
  }
  return trimmed;
}

/**
 * Gets the current authenticated Supabase user from the server session.
 * Cached per request so the layout and page share one result.
 */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
});

/**
 * Checks if the specified user is a platform super-admin.
 * Cached per request so duplicate checks in the same request are avoided.
 */
export const isSuperAdmin = cache(async (userId: string): Promise<boolean> => {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("memberships")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "super_admin")
      .eq("is_active", true)
      .maybeSingle();

    return !!data;
  } catch {
    return false;
  }
});

/**
 * Computes feature access entitlements based on restaurant subscription status.
 */
export function getRestaurantEntitlement(planStatus: PlanStatus): Entitlement {
  switch (planStatus) {
    case "pending":
      return {
        status: "pending",
        canAccessSetup: true,
        canAccessPOS: false,
        canAcceptLiveOrders: false,
        canOrderViaQR: false,
        canBill: false,
        isReadOnly: false,
        warningMessage: "Subscription pending. Please subscribe via Razorpay to activate live ordering, POS, and customer QR.",
      };
    case "active":
      return {
        status: "active",
        canAccessSetup: true,
        canAccessPOS: true,
        canAcceptLiveOrders: true,
        canOrderViaQR: true,
        canBill: true,
        isReadOnly: false,
      };
    case "past_due":
      return {
        status: "past_due",
        canAccessSetup: true,
        canAccessPOS: true,
        canAcceptLiveOrders: true,
        canOrderViaQR: true,
        canBill: true,
        isReadOnly: false,
        warningMessage: "Payment renewal is overdue. Please settle subscription dues to prevent service interruption.",
      };
    case "expired":
      return {
        status: "expired",
        canAccessSetup: false,
        canAccessPOS: false,
        canAcceptLiveOrders: false,
        canOrderViaQR: false,
        canBill: false,
        isReadOnly: true,
        warningMessage: "Subscription expired. Your dashboard is in read-only mode and customer ordering is paused.",
      };
    case "suspended":
    default:
      return {
        status: "suspended",
        canAccessSetup: false,
        canAccessPOS: false,
        canAcceptLiveOrders: false,
        canOrderViaQR: false,
        canBill: false,
        isReadOnly: true,
        warningMessage: "Restaurant account has been suspended by platform administration.",
      };
  }
}

/**
 * Resolves the authenticated user's context and membership for a restaurant.
 * Cached per request so the layout and page share one result.
 */
export const getRestaurantAuthContext = cache(async (restaurantSlug: string) => {
  const [user, cookieStore] = await Promise.all([
    getCurrentUser(),
    cookies(),
  ]);

  if (!user) {
    return { user: null, membership: null, restaurant: null, isSuperAdmin: false, isImpersonating: false };
  }

  const supabase = await createClient();

  // 1. Fetch restaurant and check super-admin in parallel
  const [{ data: restaurant }, userIsSuperAdmin] = await Promise.all([
    supabase
      .from("restaurants")
      .select(`
        id,
        name,
        slug,
        phone,
        address,
        city,
        state,
        pincode,
        gstin,
        gst_enabled,
        gst_rate,
        prices_include_gst,
        upi_id,
        logo_url,
        cover_url,
        receipt_header,
        receipt_footer,
        plan_status,
        trial_ends_at,
        active_until,
        order_acceptance_mode,
        created_at,
        updated_at
      `)
      .eq("slug", restaurantSlug)
      .maybeSingle(),
    isSuperAdmin(user.id),
  ]);

  if (!restaurant) {
    return { user, membership: null, restaurant: null, isSuperAdmin: false, isImpersonating: false };
  }

  // 2. Fetch membership record
  const { data: membership } = await supabase
    .from("memberships")
    .select("id, user_id, restaurant_id, role, is_active")
    .eq("user_id", user.id)
    .eq("restaurant_id", restaurant.id)
    .eq("is_active", true)
    .maybeSingle();

  const impersonateCookie = cookieStore.get(APP_CONFIG.impersonationCookieName)?.value;
  const isImpersonating = userIsSuperAdmin && impersonateCookie === restaurant.id;

  return {
    user,
    membership: membership as MembershipRecord | null,
    restaurant: restaurant as RestaurantRecord,
    isSuperAdmin: userIsSuperAdmin,
    isImpersonating,
  };
});

/**
 * Route-level guard that enforces required roles for a restaurant page.
 * Redirects unauthenticated or unauthorized users safely.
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

  // Super-admin or verified support impersonation can access anything
  if (ctx.isSuperAdmin || ctx.isImpersonating) {
    return ctx;
  }

  if (!ctx.membership || !allowedRoles.includes(ctx.membership.role)) {
    redirect(`/${restaurantSlug}/dashboard/unauthorized`);
  }

  return ctx;
}

/**
 * Route-level guard that enforces platform super-admin access.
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

/**
 * Guard wrapper for Server Actions requiring restaurant staff authorization.
 * Resolves restaurant and role server-side, never trusting IDs from the client.
 */
export async function withRestaurantAuth<T>(
  slug: string,
  allowedRoles: Role[],
  handler: (ctx: {
    user: User;
    restaurant: RestaurantRecord;
    membership: MembershipRecord;
    supabase: SupabaseClient;
  }) => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Authentication required. Please sign in." };
    }

    const supabase = await createClient();

    // Parallelize restaurant lookup and super-admin check
    const [{ data: restaurant, error: restError }, userIsSuperAdmin] = await Promise.all([
      supabase
        .from("restaurants")
        .select("*")
        .eq("slug", slug)
        .maybeSingle(),
      isSuperAdmin(user.id),
    ]);

    if (restError || !restaurant) {
      return { success: false, error: "Restaurant not found." };
    }

    // Verify super-admin and impersonation
    const cookieStore = await cookies();
    const impersonatedId = cookieStore.get(APP_CONFIG.impersonationCookieName)?.value;
    const isImpersonating = userIsSuperAdmin && impersonatedId === restaurant.id;

    if (userIsSuperAdmin || isImpersonating) {
      const syntheticMembership: MembershipRecord = {
        id: "super_admin_session",
        user_id: user.id,
        restaurant_id: restaurant.id,
        role: "super_admin",
        is_active: true,
      };
      return await handler({
        user,
        restaurant: restaurant as RestaurantRecord,
        membership: syntheticMembership,
        supabase,
      });
    }

    // Verify tenant membership & role
    const { data: membership, error: memError } = await supabase
      .from("memberships")
      .select("id, user_id, restaurant_id, role, is_active")
      .eq("user_id", user.id)
      .eq("restaurant_id", restaurant.id)
      .eq("is_active", true)
      .maybeSingle();

    if (memError || !membership) {
      return { success: false, error: "Access denied: You are not an active member of this restaurant." };
    }

    if (!allowedRoles.includes(membership.role as Role)) {
      return { success: false, error: `Access denied: Required role (${allowedRoles.join(", ")}).` };
    }

    return await handler({
      user,
      restaurant: restaurant as RestaurantRecord,
      membership: membership as MembershipRecord,
      supabase,
    });
  } catch (err: unknown) {
    console.error("Authenticated action error:", err);
    return { success: false, error: "An unexpected error occurred while processing your request." };
  }
}

/**
 * Guard wrapper for Server Actions requiring super-admin authorization.
 */
export async function withSuperAdminAuth<T>(
  handler: (ctx: { user: User; supabase: SupabaseClient }) => Promise<ActionResult<T>>
): Promise<ActionResult<T>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { success: false, error: "Authentication required. Please sign in." };
    }

    const superAdmin = await isSuperAdmin(user.id);
    if (!superAdmin) {
      return { success: false, error: "Access denied: Platform super-admin privileges required." };
    }

    const supabase = await createClient();
    return await handler({ user, supabase });
  } catch (err: unknown) {
    console.error("Super-admin action error:", err);
    return { success: false, error: "An unexpected error occurred while processing your request." };
  }
}
