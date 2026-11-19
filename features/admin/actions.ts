"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser, isSuperAdmin } from "@/lib/auth";
import {
  CreateRestaurantSchema,
  UpdateRestaurantSchema,
  RecordSubscriptionSchema,
  ToggleSuspendSchema,
  CreateRestaurantInput,
  UpdateRestaurantInput,
  RecordSubscriptionInput,
  ToggleSuspendInput,
} from "./validations";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Creates a new restaurant tenant and provisions default structures.
 */
export async function createRestaurantAction(
  rawInput: CreateRestaurantInput
): Promise<ActionResult<{ id: string; slug: string }>> {
  const user = await getCurrentUser();
  if (user && !(await isSuperAdmin(user.id))) {
    return { success: false, error: "Only super administrators can provision restaurants." };
  }

  const parseResult = CreateRestaurantSchema.safeParse(rawInput);
  if (!parseResult.success) {
    return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
  }

  const { name, slug, owner_email, phone, city, state, trial_days, notes_internal } =
    parseResult.data;

  const supabase = createAdminClient();

  // Check if slug already taken
  const { data: existing } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (existing) {
    return { success: false, error: `Slug '${slug}' is already in use by another restaurant.` };
  }

  const trialEndsAt = new Date(Date.now() + trial_days * 86400000).toISOString();

  // 1. Insert Restaurant
  const { data: newRest, error: restError } = await supabase
    .from("restaurants")
    .insert({
      name,
      slug,
      phone: phone || null,
      city: city || null,
      state: state || null,
      plan_status: "trial",
      trial_ends_at: trialEndsAt,
      notes_internal: notes_internal || null,
    })
    .select("id, slug")
    .single();

  if (restError || !newRest) {
    return { success: false, error: restError?.message || "Failed to create restaurant record." };
  }

  // 2. Add sample category and table so restaurant isn't blank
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
  await supabase.from("audit_log").insert({
    restaurant_id: newRest.id,
    user_id: user?.id || null,
    action: "restaurant_created",
    entity: "restaurants",
    entity_id: newRest.id,
    meta: { name, slug, owner_email, trial_days },
  });

  revalidatePath("/admin");
  return { success: true, data: { id: newRest.id, slug: newRest.slug } };
}

/**
 * Updates restaurant profile settings.
 */
export async function updateRestaurantAction(
  restaurantId: string,
  rawInput: UpdateRestaurantInput
): Promise<ActionResult> {
  const parseResult = UpdateRestaurantSchema.safeParse(rawInput);
  if (!parseResult.success) {
    return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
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
}

/**
 * Records manual subscription payment and extends plan validity.
 */
export async function recordSubscriptionPaymentAction(
  rawInput: RecordSubscriptionInput
): Promise<ActionResult> {
  const parseResult = RecordSubscriptionSchema.safeParse(rawInput);
  if (!parseResult.success) {
    return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
  }

  const { restaurant_id, amount_inr, paid_on, active_until, note } = parseResult.data;
  const user = await getCurrentUser();
  const supabase = createAdminClient();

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
    created_by: user?.id || null,
  });

  if (logError) {
    return { success: false, error: logError.message };
  }

  // 3. Audit log
  await supabase.from("audit_log").insert({
    restaurant_id,
    user_id: user?.id || null,
    action: "subscription_extended",
    entity: "subscription_log",
    entity_id: restaurant_id,
    meta: { amount_inr, active_until, paid_on },
  });

  revalidatePath(`/admin/restaurants/${restaurant_id}`);
  revalidatePath("/admin/subscriptions");
  revalidatePath("/admin");
  return { success: true };
}

/**
 * Toggles restaurant suspension.
 */
export async function toggleSuspendRestaurantAction(
  rawInput: ToggleSuspendInput
): Promise<ActionResult> {
  const parseResult = ToggleSuspendSchema.safeParse(rawInput);
  if (!parseResult.success) {
    return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
  }

  const { restaurant_id, suspended, reason } = parseResult.data;
  const user = await getCurrentUser();
  const supabase = createAdminClient();

  // Fetch current restaurant data to decide target status
  const { data: rest } = await supabase
    .from("restaurants")
    .select("trial_ends_at, active_until")
    .eq("id", restaurant_id)
    .single();

  let targetStatus = "suspended";
  if (!suspended && rest) {
    const now = new Date();
    const expiry = rest.active_until ? new Date(rest.active_until) : new Date(rest.trial_ends_at);
    targetStatus = expiry > now ? "active" : "expired";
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
    user_id: user?.id || null,
    action: suspended ? "restaurant_suspended" : "restaurant_unsuspended",
    entity: "restaurants",
    entity_id: restaurant_id,
    meta: { reason, targetStatus },
  });

  revalidatePath(`/admin/restaurants/${restaurant_id}`);
  revalidatePath("/admin");
  return { success: true };
}

/**
 * Starts support impersonation ("View as restaurant").
 * Sets a secure cookie and redirects to the restaurant dashboard.
 */
export async function impersonateRestaurantAction(restaurantId: string, restaurantSlug: string) {
  const user = await getCurrentUser();
  const cookieStore = await cookies();

  // Set impersonation cookie (valid for 4 hours)
  cookieStore.set("dineflow_impersonate_restaurant_id", restaurantId, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 4 * 60 * 60,
  });

  // Audit log support access
  const supabase = createAdminClient();
  await supabase.from("audit_log").insert({
    restaurant_id: restaurantId,
    user_id: user?.id || null,
    action: "support_impersonation_start",
    entity: "restaurants",
    entity_id: restaurantId,
    meta: { slug: restaurantSlug, timestamp: new Date().toISOString() },
  });

  redirect(`/${restaurantSlug}/dashboard`);
}

/**
 * Exits support impersonation mode.
 */
export async function exitImpersonationAction(returnToAdmin = true) {
  const cookieStore = await cookies();
  const currentImpersonatedId = cookieStore.get("dineflow_impersonate_restaurant_id")?.value;

  cookieStore.delete("dineflow_impersonate_restaurant_id");

  if (currentImpersonatedId) {
    const user = await getCurrentUser();
    const supabase = createAdminClient();
    await supabase.from("audit_log").insert({
      restaurant_id: currentImpersonatedId,
      user_id: user?.id || null,
      action: "support_impersonation_end",
      entity: "restaurants",
      entity_id: currentImpersonatedId,
    });
  }

  if (returnToAdmin) {
    redirect("/admin");
  }
}
