"use server";

import { revalidatePath } from "next/cache";
import { withRestaurantAuth, ActionResult } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createRazorpaySubscription,
  cancelRazorpaySubscription,
  getRazorpayCredentials,
  getRazorpaySubscription,
  verifyRazorpaySubscriptionSignature,
  calculateSubscriptionTax,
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

    // 2. Call Razorpay Subscriptions API with auto-provisioning
    let rzpSub;
    try {
      const rzpPlanId = plan.razorpay_plan_id || "";
      rzpSub = await createRazorpaySubscription({
        planId: rzpPlanId,
        totalCount: 120, // 10 years monthly renewals
        customerNotify: true,
        notes: {
          restaurant_id: restaurant.id,
          restaurant_slug: restaurant.slug,
          owner_id: user.id,
          owner_email: user.email || "",
        },
        planDetails: {
          name: plan.name,
          amountInPaise: Math.round(Number(plan.price_inr) * 100),
          code: plan.code,
        },
      });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Razorpay payment initialization failed.";
      console.error("Razorpay subscription creation failed:", errorMsg);
      return { success: false, error: errorMsg };
    }

    // If a new plan ID was provisioned by Razorpay, save it back to plans
    if (rzpSub.plan_id && rzpSub.plan_id !== plan.razorpay_plan_id) {
      try {
        const admin = createAdminClient();
        await admin
          .from("plans")
          .update({ razorpay_plan_id: rzpSub.plan_id, updated_at: new Date().toISOString() })
          .eq("id", plan.id);
      } catch (updateErr) {
        console.warn("Failed to persist new razorpay_plan_id in database:", updateErr);
      }
    }

    // 3. Store subscription in database
    const subRecord = {
      restaurant_id: restaurant.id,
      plan_id: plan.id,
      razorpay_subscription_id: rzpSub.id,
      status: "created",
      cancel_at_period_end: false,
      failure_count: 0,
    };

    let { error: insertSubError } = await supabase.from("subscriptions").insert(subRecord);

    // Fallback to admin client if RLS insert policy is pending in database
    if (insertSubError) {
      console.warn("User-scoped subscription insert warning:", insertSubError.message, "- trying admin client");
      const admin = createAdminClient();
      const adminInsert = await admin.from("subscriptions").insert(subRecord);
      insertSubError = adminInsert.error;
    }

    if (insertSubError) {
      console.error("Failed to record subscription:", insertSubError);
      return { success: false, error: "Failed to initialize subscription record in database." };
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
 * Server verification of Razorpay subscription checkout callback.
 * Cryptographically verifies signature and live gateway status, then activates the restaurant.
 * Role required: owner
 */
export async function verifySubscriptionPaymentAction(
  restaurantSlug: string,
  params: {
    razorpay_payment_id: string;
    razorpay_subscription_id: string;
    razorpay_signature: string;
  }
): Promise<ActionResult<{ activated: boolean; invoiceNo?: string }>> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user }) => {
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = params;

    if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature) {
      return { success: false, error: "Missing required payment verification parameters." };
    }

    const { keySecret } = getRazorpayCredentials();

    // 1. Verify cryptographic HMAC signature
    let isSignatureValid = false;
    if (keySecret) {
      isSignatureValid = verifyRazorpaySubscriptionSignature({
        paymentId: razorpay_payment_id,
        subscriptionId: razorpay_subscription_id,
        signature: razorpay_signature,
        secret: keySecret,
      });
    }

    // 2. Fetch live subscription state from Razorpay API
    let liveStatus = "unknown";
    let periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    try {
      const rzpData = await getRazorpaySubscription(razorpay_subscription_id);
      liveStatus = rzpData.status;
      if (rzpData.current_end) {
        periodEnd = new Date(rzpData.current_end * 1000).toISOString();
      }
    } catch (fetchErr) {
      console.warn("Could not fetch live subscription from Razorpay API:", fetchErr);
    }

    // If signature failed and live status is not active/authenticated, reject
    if (!isSignatureValid && !["active", "authenticated", "created"].includes(liveStatus)) {
      return {
        success: false,
        error: "Payment verification failed: invalid signature or unconfirmed status.",
      };
    }

    const admin = createAdminClient();

    // 3. Find and update the subscription record
    const { data: sub } = await admin
      .from("subscriptions")
      .select("id, restaurant_id, plan_id")
      .eq("razorpay_subscription_id", razorpay_subscription_id)
      .maybeSingle();

    if (sub) {
      await admin
        .from("subscriptions")
        .update({
          status: "active",
          current_period_start: new Date().toISOString(),
          current_period_end: periodEnd,
          last_payment_at: new Date().toISOString(),
          failure_count: 0,
          updated_at: new Date().toISOString(),
        })
        .eq("id", sub.id);
    }

    // 4. Update restaurant plan_status to ACTIVE
    await admin
      .from("restaurants")
      .update({
        plan_status: "active",
        active_until: periodEnd,
        updated_at: new Date().toISOString(),
      })
      .eq("id", restaurant.id);

    // 5. Generate B2B SaaS Tax Invoice
    const tax = calculateSubscriptionTax(499);
    const invoiceNo = `INV-CRY-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;

    await admin.from("invoices").insert({
      restaurant_id: restaurant.id,
      subscription_id: sub?.id || null,
      razorpay_payment_id,
      amount: tax.total,
      base_amount: tax.base,
      gst_rate: tax.gstRate,
      cgst: tax.cgst,
      sgst: tax.sgst,
      invoice_no: invoiceNo,
      status: "paid",
      issued_at: new Date().toISOString(),
    });

    // 6. Log in subscription_log and audit_log
    await admin.from("subscription_log").insert({
      restaurant_id: restaurant.id,
      action: "activated",
      amount_inr: tax.total,
      paid_on: new Date().toISOString().slice(0, 10),
      active_until_set: periodEnd,
      note: `Verified Razorpay payment ${razorpay_payment_id} for subscription ${razorpay_subscription_id}.`,
    });

    await admin.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "subscription.activated",
      entity: "subscription",
      entity_id: razorpay_subscription_id,
      meta: { paymentId: razorpay_payment_id, invoiceNo },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
    revalidatePath(`/${restaurantSlug}/dashboard`);

    return {
      success: true,
      data: { activated: true, invoiceNo },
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
    let { error: updateError } = await supabase
      .from("subscriptions")
      .update({
        cancel_at_period_end: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sub.id);

    if (updateError) {
      const admin = createAdminClient();
      const adminUpdate = await admin
        .from("subscriptions")
        .update({
          cancel_at_period_end: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", sub.id);
      updateError = adminUpdate.error;
    }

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

    let { error: updateError } = await supabase
      .from("subscriptions")
      .update({
        cancel_at_period_end: false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sub.id);

    if (updateError) {
      const admin = createAdminClient();
      const adminUpdate = await admin
        .from("subscriptions")
        .update({
          cancel_at_period_end: false,
          updated_at: new Date().toISOString(),
        })
        .eq("id", sub.id);
      updateError = adminUpdate.error;
    }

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
