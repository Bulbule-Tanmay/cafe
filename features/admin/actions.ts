"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { withSuperAdminAuth } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { APP_CONFIG } from "@/lib/config";
import {
  CreateRestaurantSchema,
  UpdateRestaurantSchema,
  RecordSubscriptionSchema,
  ToggleSuspendSchema,
  type CreateRestaurantInput,
  type UpdateRestaurantInput,
  type RecordSubscriptionInput,
  type ToggleSuspendInput,
} from "./validations";

/**
 * Creates a new restaurant tenant (Super-admin only).
 * In Cryemic, new restaurants start in 'pending' status (no free trial).
 */
export async function createRestaurantAction(
  rawInput: CreateRestaurantInput
): Promise<ActionResult<{ id: string; slug: string }>> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const parseResult = CreateRestaurantSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
    }

    const { name, slug, owner_email, phone, city, state, notes_internal } =
      parseResult.data;

    // Check if slug already taken
    const { data: existing } = await supabase
      .from("restaurants")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existing) {
      return { success: false, error: `Slug '${slug}' is already in use by another restaurant.` };
    }

    // 1. Insert Restaurant with pending status (NO trial)
    const { data: newRest, error: restError } = await supabase
      .from("restaurants")
      .insert({
        name,
        slug,
        phone: phone || null,
        city: city || null,
        state: state || null,
        plan_status: "pending",
        trial_ends_at: null,
        notes_internal: notes_internal || null,
        order_acceptance_mode: "manual",
      })
      .select("id, slug")
      .single();

    if (restError || !newRest) {
      return { success: false, error: restError?.message || "Failed to create restaurant record." };
    }

    // 2. Add sample category and table
    await supabase.from("categories").insert({
      restaurant_id: newRest.id,
      name: "Beverages",
      sort_order: 1,
      is_active: true,
    });

    await supabase.from("dining_tables").insert({
      restaurant_id: newRest.id,
      label: "Table 1",
      slug: "table-1",
      seats: 2,
      is_active: true,
    });

    // 3. Audit log
    await logAuditEvent({
      restaurantId: newRest.id,
      userId: user.id,
      action: "restaurant_created_by_admin",
      entity: "restaurants",
      entityId: newRest.id,
      meta: { name, slug, owner_email },
    });

    revalidatePath("/admin");
    return { success: true, data: { id: newRest.id, slug: newRest.slug } };
  });
}

/**
 * Updates restaurant profile settings (Super-admin only).
 */
export async function updateRestaurantAction(
  restaurantId: string,
  rawInput: UpdateRestaurantInput
): Promise<ActionResult> {
  return withSuperAdminAuth(async ({ supabase }) => {
    const parseResult = UpdateRestaurantSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
    }

    const { error } = await supabase
      .from("restaurants")
      .update(parseResult.data)
      .eq("id", restaurantId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/admin/restaurants/${restaurantId}`);
    revalidatePath("/admin");
    return { success: true };
  });
}

/**
 * Records manual subscription payment or comp extension (Super-admin only).
 */
export async function recordSubscriptionPaymentAction(
  rawInput: RecordSubscriptionInput
): Promise<ActionResult> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const parseResult = RecordSubscriptionSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
    }

    const { restaurant_id, amount_inr, paid_on, active_until, note } = parseResult.data;

    // 1. Update restaurant active_until date & set plan_status to 'active'
    const activeUntilDate = new Date(active_until).toISOString();
    const { error: restError } = await supabase
      .from("restaurants")
      .update({
        active_until: activeUntilDate,
        plan_status: "active",
      })
      .eq("id", restaurant_id);

    if (restError) {
      return { success: false, error: restError.message };
    }

    // 2. Insert subscription log entry
    const { error: logError } = await supabase.from("subscription_log").insert({
      restaurant_id,
      action: "manual_payment_recorded",
      amount_inr,
      paid_on,
      active_until_set: activeUntilDate,
      note: note || null,
      created_by: user.id,
    });

    if (logError) {
      return { success: false, error: logError.message };
    }

    // 3. Audit log
    await logAuditEvent({
      restaurantId: restaurant_id,
      userId: user.id,
      action: "subscription_extended",
      entity: "subscription_log",
      entityId: restaurant_id,
      meta: { amount_inr, active_until, paid_on, reason: note },
    });

    revalidatePath(`/admin/restaurants/${restaurant_id}`);
    revalidatePath("/admin/subscriptions");
    revalidatePath("/admin");
    return { success: true };
  });
}

/**
 * Toggles restaurant suspension (Super-admin only).
 */
export async function toggleSuspendRestaurantAction(
  rawInput: ToggleSuspendInput
): Promise<ActionResult> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const parseResult = ToggleSuspendSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
    }

    const { restaurant_id, suspended, reason } = parseResult.data;

    // Fetch current restaurant data to determine target status
    const { data: rest } = await supabase
      .from("restaurants")
      .select("active_until")
      .eq("id", restaurant_id)
      .single();

    let targetStatus: "active" | "expired" | "suspended" = "suspended";
    if (!suspended && rest) {
      const now = new Date();
      const expiry = rest.active_until ? new Date(rest.active_until) : null;
      targetStatus = expiry && expiry > now ? "active" : "expired";
    }

    const { error } = await supabase
      .from("restaurants")
      .update({ plan_status: targetStatus })
      .eq("id", restaurant_id);

    if (error) {
      return { success: false, error: error.message };
    }

    // Audit log
    await supabase.from("audit_log").insert({
      restaurant_id,
      user_id: user.id,
      action: suspended ? "restaurant_suspended" : "restaurant_unsuspended",
      entity: "restaurants",
      entity_id: restaurant_id,
      meta: { reason, targetStatus },
    });

    revalidatePath(`/admin/restaurants/${restaurant_id}`);
    revalidatePath("/admin");
    return { success: true };
  });
}

/**
 * Starts support impersonation ("View as restaurant").
 * Super-admin only. Sets a secure short-lived cookie and redirects.
 */
export async function impersonateRestaurantAction(restaurantId: string, restaurantSlug: string) {
  const result = await withSuperAdminAuth(async ({ user, supabase }) => {
    const cookieStore = await cookies();

    cookieStore.set(APP_CONFIG.impersonationCookieName, restaurantId, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 4 * 60 * 60, // 4 hours
    });

    await supabase.from("audit_log").insert({
      restaurant_id: restaurantId,
      user_id: user.id,
      action: "support_impersonation_start",
      entity: "restaurants",
      entity_id: restaurantId,
      meta: { slug: restaurantSlug, timestamp: new Date().toISOString() },
    });

    return { success: true };
  });

  if (result.success) {
    redirect(`/${restaurantSlug}/dashboard`);
  } else {
    redirect("/admin?error=unauthorized");
  }
}

/**
 * Exits support impersonation mode.
 */
export async function exitImpersonationAction(returnToAdmin = true) {
  const cookieStore = await cookies();
  const currentImpersonatedId = cookieStore.get(APP_CONFIG.impersonationCookieName)?.value;

  cookieStore.delete(APP_CONFIG.impersonationCookieName);

  if (currentImpersonatedId) {
    await withSuperAdminAuth(async ({ user, supabase }) => {
      await supabase.from("audit_log").insert({
        restaurant_id: currentImpersonatedId,
        user_id: user.id,
        action: "support_impersonation_end",
        entity: "restaurants",
        entity_id: currentImpersonatedId,
      });
      return { success: true };
    });
  }

  if (returnToAdmin) {
    redirect("/admin");
  }
}
