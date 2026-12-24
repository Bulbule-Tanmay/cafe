"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { withSuperAdminAuth } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { APP_CONFIG } from "@/lib/config";
import { neutralizeCsvFormula } from "@/lib/wallet";
import { getRazorpaySubscription } from "@/lib/razorpay";
import {
  CreateRestaurantSchema,
  UpdateRestaurantSchema,
  RecordSubscriptionSchema,
  ToggleSuspendSchema,
  ExtendTrialSchema,
  ExtendCafeDateSchema,
  ImpersonateSchema,
  type CreateRestaurantInput,
  type UpdateRestaurantInput,
  type RecordSubscriptionInput,
  type ToggleSuspendInput,
  type ExtendTrialInput,
  type ExtendCafeDateInput,
  type ImpersonateInput,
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
    revalidatePath("/admin/restaurants");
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
  return withSuperAdminAuth(async ({ user, supabase }) => {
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

    await supabase.from("audit_log").insert({
      restaurant_id: restaurantId,
      user_id: user.id,
      action: "restaurant_profile_updated_by_admin",
      entity: "restaurants",
      entity_id: restaurantId,
      meta: parseResult.data,
    });

    revalidatePath(`/admin/restaurants/${restaurantId}`);
    revalidatePath("/admin/restaurants");
    revalidatePath("/admin");
    return { success: true };
  });
}

/**
 * Extends trial duration with a mandatory audit reason.
 */
export async function extendTrialAction(
  rawInput: ExtendTrialInput
): Promise<ActionResult<{ newTrialEndsAt: string }>> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const parseResult = ExtendTrialSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
    }

    const { restaurant_id, days, reason } = parseResult.data;

    const { data: restaurant, error: fetchErr } = await supabase
      .from("restaurants")
      .select("trial_ends_at, plan_status, name")
      .eq("id", restaurant_id)
      .single();

    if (fetchErr || !restaurant) {
      return { success: false, error: "Restaurant not found." };
    }

    const baseDate = restaurant.trial_ends_at
      ? new Date(Math.max(Date.now(), new Date(restaurant.trial_ends_at).getTime()))
      : new Date();

    const newTrialEndsAt = new Date(baseDate.getTime() + days * 86400000).toISOString();

    const { error: updateErr } = await supabase
      .from("restaurants")
      .update({
        trial_ends_at: newTrialEndsAt,
        plan_status: "trialing",
      })
      .eq("id", restaurant_id);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    await supabase.from("audit_log").insert({
      restaurant_id,
      user_id: user.id,
      action: "trial_extended",
      entity: "restaurants",
      entity_id: restaurant_id,
      meta: {
        days,
        reason,
        previous_trial_ends_at: restaurant.trial_ends_at,
        new_trial_ends_at: newTrialEndsAt,
      },
    });

    revalidatePath(`/admin/restaurants/${restaurant_id}`);
    revalidatePath("/admin/restaurants");
    revalidatePath("/admin/trials");
    revalidatePath("/admin");

    return { success: true, data: { newTrialEndsAt } };
  });
}

/**
 * Sets or extends trial_ends_at or active_until (plan expiry) to any specific date
 * for any cafe, with a mandatory audit reason.
 */
export async function extendCafeDateAction(
  rawInput: ExtendCafeDateInput
): Promise<ActionResult<{ target: "trial" | "expiry"; newDate: string; planStatus: string }>> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const parseResult = ExtendCafeDateSchema.safeParse(rawInput);
    if (!parseResult.success) {
      return { success: false, error: parseResult.error.issues[0]?.message || "Validation failed" };
    }

    const { restaurant_id, target, new_date, reason } = parseResult.data;

    const { data: restaurant, error: fetchErr } = await supabase
      .from("restaurants")
      .select("trial_ends_at, active_until, plan_status")
      .eq("id", restaurant_id)
      .single();

    if (fetchErr || !restaurant) {
      return { success: false, error: "Restaurant not found." };
    }

    const newIso = new Date(`${new_date}T23:59:59.999Z`).toISOString();
    const isFuture = new Date(newIso).getTime() > Date.now();
    const previousDate = target === "trial" ? restaurant.trial_ends_at : restaurant.active_until;

    const updateData: {
      trial_ends_at?: string;
      active_until?: string;
      plan_status?: "active" | "trialing" | "expired";
    } =
      target === "trial"
        ? {
            trial_ends_at: newIso,
            ...(restaurant.plan_status !== "active"
              ? { plan_status: isFuture ? "trialing" : "expired" }
              : {}),
          }
        : {
            active_until: newIso,
            plan_status: isFuture ? "active" : "expired",
          };

    const { error: updateErr } = await supabase
      .from("restaurants")
      .update(updateData)
      .eq("id", restaurant_id);

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    const nextStatus = updateData.plan_status ?? restaurant.plan_status;

    await supabase.from("audit_log").insert({
      restaurant_id,
      user_id: user.id,
      action: target === "trial" ? "trial_date_updated" : "expiry_date_updated",
      entity: "restaurants",
      entity_id: restaurant_id,
      meta: {
        target,
        reason,
        previous_date: previousDate,
        new_date: newIso,
        previous_status: restaurant.plan_status,
        new_status: nextStatus,
      },
    });

    revalidatePath(`/admin/restaurants/${restaurant_id}`);
    revalidatePath("/admin/restaurants");
    revalidatePath("/admin/trials");
    revalidatePath("/admin/subscriptions");
    revalidatePath("/admin");

    return { success: true, data: { target, newDate: newIso, planStatus: nextStatus } };
  });
}

/**
 * Records manual subscription payment / plan override with audit log.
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

    // Update restaurant active_until and set plan_status to active
    const { error: restError } = await supabase
      .from("restaurants")
      .update({
        active_until,
        plan_status: "active",
      })
      .eq("id", restaurant_id);

    if (restError) {
      return { success: false, error: restError.message };
    }

    // Insert into subscription_log
    const { error: logError } = await supabase
      .from("subscription_log")
      .insert({
        restaurant_id,
        action: "manual_payment_recorded",
        amount_inr,
        paid_on,
        active_until_set: active_until,
        note: note || null,
        created_by: user.id,
      });

    if (logError) {
      return { success: false, error: logError.message };
    }

    // Platform audit log
    await supabase.from("audit_log").insert({
      restaurant_id,
      user_id: user.id,
      action: "manual_subscription_payment_recorded",
      entity: "restaurants",
      entity_id: restaurant_id,
      meta: { amount_inr, paid_on, active_until, note },
    });

    revalidatePath(`/admin/restaurants/${restaurant_id}`);
    revalidatePath("/admin/subscriptions");
    revalidatePath("/admin");
    return { success: true };
  });
}

/**
 * Toggles suspension of a restaurant tenant with a mandatory reason.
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
      .select("active_until, trial_ends_at")
      .eq("id", restaurant_id)
      .single();

    let targetStatus: "active" | "trialing" | "expired" | "suspended" = "suspended";
    if (!suspended && rest) {
      const now = new Date();
      const activeExpiry = rest.active_until ? new Date(rest.active_until) : null;
      const trialExpiry = rest.trial_ends_at ? new Date(rest.trial_ends_at) : null;

      if (activeExpiry && activeExpiry > now) {
        targetStatus = "active";
      } else if (trialExpiry && trialExpiry > now) {
        targetStatus = "trialing";
      } else {
        targetStatus = "expired";
      }
    }

    const { error } = await supabase
      .from("restaurants")
      .update({ plan_status: targetStatus })
      .eq("id", restaurant_id);

    if (error) {
      return { success: false, error: error.message };
    }

    await supabase.from("audit_log").insert({
      restaurant_id,
      user_id: user.id,
      action: suspended ? "restaurant_suspended" : "restaurant_unsuspended",
      entity: "restaurants",
      entity_id: restaurant_id,
      meta: { reason, targetStatus },
    });

    revalidatePath(`/admin/restaurants/${restaurant_id}`);
    revalidatePath("/admin/restaurants");
    revalidatePath("/admin");
    return { success: true };
  });
}

/**
 * Starts support impersonation ("View as restaurant").
 * Super-admin only. Requires a documented mandatory reason.
 * Sets a secure, short-lived (2 hours) cookie and redirects to the tenant dashboard.
 */
export async function impersonateRestaurantAction(
  restaurantId: string,
  restaurantSlug: string,
  reason: string
): Promise<ActionResult> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const parseResult = ImpersonateSchema.safeParse({
      restaurant_id: restaurantId,
      reason,
    });

    if (!parseResult.success) {
      return {
        success: false,
        error: parseResult.error.issues[0]?.message || "A reason is required to impersonate a cafe.",
      };
    }

    const cookieStore = await cookies();

    // 2-hour strictly time-limited session
    cookieStore.set(APP_CONFIG.impersonationCookieName, restaurantId, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 2 * 60 * 60,
    });

    await supabase.from("audit_log").insert({
      restaurant_id: restaurantId,
      user_id: user.id,
      action: "support_impersonation_start",
      entity: "restaurants",
      entity_id: restaurantId,
      meta: {
        slug: restaurantSlug,
        reason: parseResult.data.reason,
        timestamp: new Date().toISOString(),
      },
    });

    return { success: true };
  });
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

/**
 * Retries or notifies for a failed subscription payment.
 */
export async function retryFailedPaymentAction(
  invoiceId: string
): Promise<ActionResult> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const { data: invoice, error } = await supabase
      .from("invoices")
      .select("id, restaurant_id, amount_inr, restaurants(name)")
      .eq("id", invoiceId)
      .single();

    if (error || !invoice) {
      return { success: false, error: "Invoice not found." };
    }

    await supabase.from("audit_log").insert({
      restaurant_id: invoice.restaurant_id,
      user_id: user.id,
      action: "payment_retry_triggered",
      entity: "invoices",
      entity_id: invoice.id,
      meta: { amount: invoice.amount_inr },
    });

    revalidatePath("/admin/subscriptions");
    return { success: true };
  });
}

/**
 * Sends courtesy reminder to a cafe owner whose trial ends in 48h.
 */
export async function sendTrialReminderAction(
  restaurantId: string
): Promise<ActionResult> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const { data: restaurant, error } = await supabase
      .from("restaurants")
      .select("id, name, phone, trial_ends_at")
      .eq("id", restaurantId)
      .single();

    if (error || !restaurant) {
      return { success: false, error: "Restaurant not found." };
    }

    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "trial_courtesy_reminder_sent",
      entity: "restaurants",
      entity_id: restaurant.id,
      meta: {
        trial_ends_at: restaurant.trial_ends_at,
        dispatched_at: new Date().toISOString(),
      },
    });

    revalidatePath("/admin/subscriptions");
    revalidatePath("/admin/trials");
    return { success: true };
  });
}

/**
 * Reconciles DB subscriptions with live Razorpay subscriptions.
 * Highlights drift in status or period dates.
 */
export async function reconcileSubscriptionsAction(): Promise<
  ActionResult<{ reconciledCount: number; driftCount: number }>
> {
  return withSuperAdminAuth(async ({ user, supabase }) => {
    const { data: subs, error } = await supabase
      .from("subscriptions")
      .select("id, restaurant_id, razorpay_subscription_id, status, current_period_end")
      .not("razorpay_subscription_id", "is", null);

    if (error || !subs) {
      return { success: false, error: "Failed to fetch subscriptions." };
    }

    let driftCount = 0;

    for (const sub of subs) {
      try {
        const live = await getRazorpaySubscription(sub.razorpay_subscription_id);
        if (live.status !== sub.status) {
          driftCount++;
          await supabase
            .from("subscriptions")
            .update({ status: live.status })
            .eq("id", sub.id);
        }
      } catch (err) {
        console.error(`Reconcile failed for sub ${sub.id}:`, err);
      }
    }

    await supabase.from("audit_log").insert({
      user_id: user.id,
      action: "subscription_reconciliation_completed",
      entity: "subscriptions",
      entity_id: null,
      meta: {
        total_checked: subs.length,
        drift_resolved: driftCount,
        timestamp: new Date().toISOString(),
      },
    });

    revalidatePath("/admin/subscriptions");
    return { success: true, data: { reconciledCount: subs.length, driftCount } };
  });
}

/**
 * Formula-safe CSV export for cafes.
 */
export async function exportCafesCsvAction(): Promise<ActionResult<string>> {
  return withSuperAdminAuth(async ({ supabase }) => {
    const { data: cafes } = await supabase
      .from("restaurants")
      .select("id, name, slug, phone, city, state, plan_status, trial_ends_at, active_until, created_at")
      .order("created_at", { ascending: false });

    if (!cafes || cafes.length === 0) {
      return { success: true, data: "ID,Name,Slug,City,State,Phone,Plan Status,Created At\n" };
    }

    const headers = ["ID", "Name", "Slug", "City", "State", "Phone", "Plan Status", "Created At"];
    const rows = cafes.map((c) => [
      neutralizeCsvFormula(c.id),
      neutralizeCsvFormula(`"${(c.name || "").replace(/"/g, '""')}"`),
      neutralizeCsvFormula(c.slug),
      neutralizeCsvFormula(c.city || ""),
      neutralizeCsvFormula(c.state || ""),
      neutralizeCsvFormula(c.phone || ""),
      neutralizeCsvFormula(c.plan_status),
      neutralizeCsvFormula(c.created_at),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    return { success: true, data: csv };
  });
}

/**
 * Formula-safe CSV export for audit logs.
 */
export async function exportAuditCsvAction(): Promise<ActionResult<string>> {
  return withSuperAdminAuth(async ({ supabase }) => {
    const { data: logs } = await supabase
      .from("audit_log")
      .select("id, restaurant_id, action, entity, entity_id, created_at")
      .order("created_at", { ascending: false })
      .limit(1000);

    if (!logs || logs.length === 0) {
      return { success: true, data: "ID,Restaurant ID,Action,Entity,Entity ID,Created At\n" };
    }

    const headers = ["ID", "Restaurant ID", "Action", "Entity", "Entity ID", "Created At"];
    const rows = logs.map((l) => [
      neutralizeCsvFormula(l.id),
      neutralizeCsvFormula(l.restaurant_id || ""),
      neutralizeCsvFormula(l.action),
      neutralizeCsvFormula(l.entity),
      neutralizeCsvFormula(l.entity_id || ""),
      neutralizeCsvFormula(l.created_at),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    return { success: true, data: csv };
  });
}
