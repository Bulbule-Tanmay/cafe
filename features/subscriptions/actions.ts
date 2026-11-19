"use server";

import { revalidatePath } from "next/cache";
import { withRestaurantAuth, ActionResult } from "@/lib/auth";
import {
  createRazorpaySubscription,
  cancelRazorpaySubscription,
  getRazorpayCredentials,
  STARTER_PLAN,
} from "@/lib/razorpay";

export interface CheckoutSubscriptionData {
  subscriptionId: string;
  keyId: string;
  planName: string;
  amountInPaise: number;
  restaurantName: string;
  customerEmail: string;
  customerPhone?: string;
}

/**
 * Initiates a new Razorpay recurring subscription for the restaurant.
 * Role required: owner
 */
export async function createSubscriptionAction(
  restaurantSlug: string,
  planCode: string = "starter"
): Promise<ActionResult<CheckoutSubscriptionData>> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    // 1. Fetch Plan details from database
    const { data: plan, error: planError } = await supabase
      .from("plans")
      .select("id, code, name, price_inr, razorpay_plan_id, active")
      .eq("code", planCode)
      .single();

    if (planError || !plan || !plan.active) {
      return { success: false, error: "The selected subscription plan is currently unavailable." };
    }

    const { keyId } = getRazorpayCredentials();
    if (!keyId) {
      return {
        success: false,
        error: "Razorpay payment gateway is not configured. Please contact support.",
      };
    }

    // 2. Call Razorpay Subscriptions API
    const rzpPlanId = plan.razorpay_plan_id || "plan_starter_monthly";
    const rzpSub = await createRazorpaySubscription({
      planId: rzpPlanId,
      totalCount: 120, // 10 years monthly renewals
      customerNotify: true,
      notes: {
        restaurant_id: restaurant.id,
        restaurant_slug: restaurant.slug,
        owner_id: user.id,
        owner_email: user.email || "",
      },
    });

    // 3. Store subscription in database
    const { error: insertSubError } = await supabase.from("subscriptions").insert({
      restaurant_id: restaurant.id,
      plan_id: plan.id,
      razorpay_subscription_id: rzpSub.id,
      status: "created",
      cancel_at_period_end: false,
      failure_count: 0,
    });

    if (insertSubError) {
      console.error("Failed to record subscription:", insertSubError);
      return { success: false, error: "Failed to initialize subscription record." };
    }

    // 4. Audit log
    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "subscription.created",
      entity: "subscription",
      entity_id: rzpSub.id,
      meta: { planCode: plan.code, amountInr: Number(plan.price_inr) },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/subscription`);

    return {
      success: true,
      data: {
        subscriptionId: rzpSub.id,
        keyId,
        planName: plan.name,
        amountInPaise: STARTER_PLAN.amountInPaise,
        restaurantName: restaurant.name,
        customerEmail: user.email || "",
        customerPhone: restaurant.phone || undefined,
      },
    };
  });
}

/**
 * Cancels recurring subscription renewals at the end of the current billing period.
 * Role required: owner
 */
export async function cancelSubscriptionAction(
  restaurantSlug: string
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    // 1. Fetch active subscription
    const { data: sub, error: subError } = await supabase
      .from("subscriptions")
      .select("id, razorpay_subscription_id, status")
      .eq("restaurant_id", restaurant.id)
      .in("status", ["active", "authenticated", "created"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError || !sub) {
      return { success: false, error: "No active subscription found to cancel." };
    }

    // 2. Call Razorpay API to cancel at cycle end
    try {
      await cancelRazorpaySubscription(sub.razorpay_subscription_id, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Razorpay cancel failed";
      console.warn("Razorpay cancellation API notice:", msg);
    }

    // 3. Mark cancel_at_period_end in DB
    const { error: updateError } = await supabase
      .from("subscriptions")
      .update({
        cancel_at_period_end: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sub.id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // 4. Audit log
    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "subscription.cancel_requested",
      entity: "subscription",
      entity_id: sub.razorpay_subscription_id,
      meta: { cancelAtPeriodEnd: true },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
    return { success: true };
  });
}

/**
 * Resumes a subscription marked for cancellation before period end.
 * Role required: owner
 */
export async function resumeSubscriptionAction(
  restaurantSlug: string
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    const { data: sub, error: subError } = await supabase
      .from("subscriptions")
      .select("id, razorpay_subscription_id")
      .eq("restaurant_id", restaurant.id)
      .eq("cancel_at_period_end", true)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError || !sub) {
      return { success: false, error: "No scheduled cancellation found to resume." };
    }

    const { error: updateError } = await supabase
      .from("subscriptions")
      .update({
        cancel_at_period_end: false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sub.id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "subscription.resumed",
      entity: "subscription",
      entity_id: sub.razorpay_subscription_id,
    });

    revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
    return { success: true };
  });
}
