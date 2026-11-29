"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { withRestaurantAuth, ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createRazorpaySubscription,
  cancelRazorpaySubscription,
  getRazorpayCredentials,
  getRazorpaySubscription,
  verifyRazorpaySubscriptionSignature,
  calculateSubscriptionTax,
} from "@/lib/razorpay";
import { hashTrialEmail, hashTrialPhone, normalizeGstin } from "@/lib/trial";
import { generatePlatformInvoiceNumber } from "@/lib/invoices";
import {
  sendTrialStartedEmail,
  sendSubscriptionActivatedEmail,
  sendSubscriptionCancelledEmail,
} from "@/lib/email";

export interface CheckoutSubscriptionData {
  subscriptionId: string;
  keyId: string;
  planName: string;
  amountInPaise: number;
  restaurantName: string;
  customerEmail: string;
  customerPhone?: string;
  isTrial: boolean;
  trialDays: number;
}

/**
 * Initiates a new Razorpay recurring subscription for the restaurant with a 7-day free trial.
 * Sets start_at = now() + 7 days on the Razorpay recurring subscription so the first auto-charge
 * occurs on Day 8 unless cancelled.
 * Validates against the trial_claims table to block repeat trial attempts across accounts.
 * Role required: owner
 */
export async function createSubscriptionAction(
  restaurantSlug: string,
  planCode: string = "starter"
): Promise<ActionResult<CheckoutSubscriptionData>> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    // 0. If restaurant already has an active subscription or active trial, prevent duplicate subscription
    if (restaurant.plan_status === "active") {
      return { success: false, error: "Your subscription is already active." };
    }
    if (restaurant.plan_status === "trialing") {
      return { success: false, error: "Your 7-day free trial is currently active." };
    }

    // 1. Fetch Plan details dynamically from database (no hard-coded prices)
    const { data: plan, error: planError } = await supabase
      .from("plans")
      .select("id, code, name, price_inr, razorpay_plan_id, active")
      .eq("code", planCode)
      .single();

    if (planError || !plan || !plan.active) {
      return { success: false, error: "The selected subscription plan is currently unavailable." };
    }

    const planPriceInr = Number(plan.price_inr);
    const amountInPaise = Math.round(planPriceInr * 100);

    const { keyId } = getRazorpayCredentials();
    if (!keyId) {
      return {
        success: false,
        error: "Razorpay payment gateway is not configured. Please contact support.",
      };
    }

    const admin = createAdminClient();

    // 2. Anti-repeat trial check (email hash, phone hash, GSTIN)
    const emailHash = hashTrialEmail(user.email);
    const phoneHash = hashTrialPhone(restaurant.phone);
    const gstinNormalized = normalizeGstin(restaurant.gstin);

    if (emailHash) {
      const { data: existingClaimByEmail } = await admin
        .from("trial_claims")
        .select("restaurant_id")
        .eq("owner_email_hash", emailHash)
        .maybeSingle();

      if (existingClaimByEmail && existingClaimByEmail.restaurant_id !== restaurant.id) {
        return {
          success: false,
          error: "This owner email address has already claimed a 7-day free trial on Cryemic.",
        };
      }
    }

    if (phoneHash) {
      const { data: existingClaimByPhone } = await admin
        .from("trial_claims")
        .select("restaurant_id")
        .eq("phone_hash", phoneHash)
        .maybeSingle();

      if (existingClaimByPhone && existingClaimByPhone.restaurant_id !== restaurant.id) {
        return {
          success: false,
          error: "This phone number has already claimed a 7-day free trial on Cryemic.",
        };
      }
    }

    if (gstinNormalized) {
      const { data: existingClaimByGstin } = await admin
        .from("trial_claims")
        .select("restaurant_id")
        .eq("gstin", gstinNormalized)
        .maybeSingle();

      if (existingClaimByGstin && existingClaimByGstin.restaurant_id !== restaurant.id) {
        return {
          success: false,
          error: "This GSTIN business registration has already claimed a 7-day free trial on Cryemic.",
        };
      }
    }

    // 3. Anti-double-click deduplication:
    // Reuse recent subscription created within 15 minutes to avoid spamming Razorpay
    const { data: recentSub } = await supabase
      .from("subscriptions")
      .select("id, razorpay_subscription_id, status, created_at, trial_end_at")
      .eq("restaurant_id", restaurant.id)
      .eq("plan_id", plan.id)
      .in("status", ["created", "authenticated"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (recentSub) {
      const ageMs = Date.now() - new Date(recentSub.created_at).getTime();
      if (ageMs < 15 * 60 * 1000) {
        try {
          const liveSub = await getRazorpaySubscription(recentSub.razorpay_subscription_id);

          // If already active on Razorpay, activate immediately
          if (liveSub.status === "active") {
            const periodEnd = liveSub.current_end
              ? new Date(liveSub.current_end * 1000).toISOString()
              : new Date(Date.now() + 30 * 86400000).toISOString();

            await admin
              .from("subscriptions")
              .update({
                status: "active",
                mandate_status: "active",
                current_period_start: new Date().toISOString(),
                current_period_end: periodEnd,
                last_payment_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              })
              .eq("id", recentSub.id);

            await admin
              .from("restaurants")
              .update({
                plan_status: "active",
                active_until: periodEnd,
                updated_at: new Date().toISOString(),
              })
              .eq("id", restaurant.id);

            revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
            revalidatePath(`/${restaurantSlug}/dashboard`);

            return {
              success: false,
              error: "Subscription is already active! Refreshed your dashboard.",
            };
          }

          if (liveSub.status === "authenticated") {
            const trialEnd = recentSub.trial_end_at || new Date(Date.now() + 7 * 86400000).toISOString();
            await admin
              .from("restaurants")
              .update({
                plan_status: "trialing",
                trial_ends_at: trialEnd,
                active_until: trialEnd,
                updated_at: new Date().toISOString(),
              })
              .eq("id", restaurant.id);

            revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
            revalidatePath(`/${restaurantSlug}/dashboard`);

            return {
              success: false,
              error: "Your 7-day free trial is already authorized and active!",
            };
          }

          // Reuse uncaptured created subscription
          return {
            success: true,
            data: {
              subscriptionId: recentSub.razorpay_subscription_id,
              keyId,
              planName: plan.name,
              amountInPaise,
              restaurantName: restaurant.name,
              customerEmail: user.email || "",
              customerPhone: restaurant.phone || undefined,
              isTrial: true,
              trialDays: 7,
            },
          };
        } catch (reuseErr) {
          console.warn("Could not reuse existing subscription, creating a fresh one:", reuseErr);
        }
      }
    }

    // 4. Configure 7-day trial: start_at = now + 7 days
    const trialSeconds = 7 * 24 * 60 * 60;
    const startAt = Math.floor(Date.now() / 1000) + trialSeconds;
    const trialEndsAt = new Date(Date.now() + trialSeconds * 1000).toISOString();

    let rzpSub;
    try {
      const rzpPlanId = plan.razorpay_plan_id || "";
      rzpSub = await createRazorpaySubscription({
        planId: rzpPlanId,
        totalCount: 120, // 10 years monthly renewals
        customerNotify: true,
        startAt,
        notes: {
          restaurant_id: restaurant.id,
          restaurant_slug: restaurant.slug,
          owner_id: user.id,
          owner_email: user.email || "",
          trial_duration_days: "7",
        },
        planDetails: {
          name: plan.name,
          amountInPaise,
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
        await admin
          .from("plans")
          .update({ razorpay_plan_id: rzpSub.plan_id, updated_at: new Date().toISOString() })
          .eq("id", plan.id);
      } catch (updateErr) {
        console.warn("Failed to persist new razorpay_plan_id in database:", updateErr);
      }
    }

    // 5. Store subscription record with trial details
    const subRecord = {
      restaurant_id: restaurant.id,
      plan_id: plan.id,
      razorpay_subscription_id: rzpSub.id,
      status: "created",
      mandate_status: "pending",
      trial_end_at: trialEndsAt,
      next_charge_at: trialEndsAt,
      cancel_at_period_end: false,
      failure_count: 0,
    };

    let { error: insertSubError } = await supabase.from("subscriptions").insert(subRecord);

    if (insertSubError) {
      console.warn("User-scoped subscription insert warning:", insertSubError.message, "- trying admin client");
      const adminInsert = await admin.from("subscriptions").insert(subRecord);
      insertSubError = adminInsert.error;
    }

    if (insertSubError) {
      console.error("Failed to record subscription:", insertSubError);
      return { success: false, error: "Failed to initialize subscription record in database." };
    }

    // 6. Record in trial_claims table
    if (emailHash) {
      await admin.from("trial_claims").upsert(
        {
          restaurant_id: restaurant.id,
          owner_email_hash: emailHash,
          phone_hash: phoneHash,
          gstin: gstinNormalized,
          created_at: new Date().toISOString(),
        },
        { onConflict: "restaurant_id" }
      );
    }

    // 7. Audit log
    await supabase.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "subscription.created",
      entity: "subscription",
      entity_id: rzpSub.id,
      meta: {
        planCode: plan.code,
        amountInr: planPriceInr,
        isTrial: true,
        trialEndsAt,
      },
    });

    revalidatePath(`/${restaurantSlug}/dashboard/subscription`);

    return {
      success: true,
      data: {
        subscriptionId: rzpSub.id,
        keyId,
        planName: plan.name,
        amountInPaise,
        restaurantName: restaurant.name,
        customerEmail: user.email || "",
        customerPhone: restaurant.phone || undefined,
        isTrial: true,
        trialDays: 7,
      },
    };
  });
}

/**
 * Server verification of Razorpay subscription checkout callback.
 * Cryptographically verifies signature and live gateway status.
 * NEVER activates on a failed signature or an unconfirmed 'created' status.
 * Activates 'trialing' when mandate is authorized ('authenticated'),
 * or 'active' when first charge is captured ('active').
 * Role required: owner
 */
export async function verifySubscriptionPaymentAction(
  restaurantSlug: string,
  params: {
    razorpay_payment_id: string;
    razorpay_subscription_id: string;
    razorpay_signature: string;
  }
): Promise<ActionResult<{ activated: boolean; status: string; invoiceNo?: string }>> {
  return withRestaurantAuth<{ activated: boolean; status: string; invoiceNo?: string }>(
    restaurantSlug,
    ["owner"],
    async ({ restaurant, user }) => {
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = params;

    if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature) {
      return { success: false, error: "Missing required payment verification parameters." };
    }

    const { keySecret } = getRazorpayCredentials();

    // 1. Strict cryptographic HMAC signature verification
    let isSignatureValid = false;
    if (keySecret) {
      isSignatureValid = verifyRazorpaySubscriptionSignature({
        paymentId: razorpay_payment_id,
        subscriptionId: razorpay_subscription_id,
        signature: razorpay_signature,
        secret: keySecret,
      });
    }

    // Strict security rule: Never activate on invalid signature!
    if (!isSignatureValid) {
      return {
        success: false,
        error: "Payment verification failed: invalid signature.",
      };
    }

    const admin = createAdminClient();

    // 2. Fetch live subscription state from Razorpay API
    let liveStatus = "unknown";
    let liveSubData;
    try {
      liveSubData = await getRazorpaySubscription(razorpay_subscription_id);
      liveStatus = liveSubData.status;
    } catch (fetchErr) {
      console.warn("Could not fetch live subscription from Razorpay API:", fetchErr);
    }

    // A newly created subscription that hasn't authorized mandate cannot activate
    if (liveStatus === "created") {
      return {
        success: false,
        error: "Autopay mandate authorization is still processing on Razorpay.",
      };
    }

    // 3. Find subscription record
    const { data: sub } = await admin
      .from("subscriptions")
      .select("id, restaurant_id, plan_id, trial_end_at, plans(price_inr, name)")
      .eq("razorpay_subscription_id", razorpay_subscription_id)
      .maybeSingle();

    const planRaw = sub?.plans;
    const planObj = Array.isArray(planRaw) ? planRaw[0] : planRaw;
    const planPriceInr = planObj && typeof planObj === "object" && "price_inr" in planObj ? Number(planObj.price_inr) : 499;
    const planName = planObj && typeof planObj === "object" && "name" in planObj && typeof planObj.name === "string" ? planObj.name : "Starter Plan";

    // CASE A: Mandate Authorized (Trial Mode)
    if (liveStatus === "authenticated") {
      const trialEndsAt = sub?.trial_end_at || new Date(Date.now() + 7 * 86400000).toISOString();

      if (sub) {
        await admin
          .from("subscriptions")
          .update({
            status: "authenticated",
            mandate_status: "authenticated",
            trial_end_at: trialEndsAt,
            next_charge_at: trialEndsAt,
            failure_count: 0,
            updated_at: new Date().toISOString(),
          })
          .eq("id", sub.id);
      }

      await admin
        .from("restaurants")
        .update({
          plan_status: "trialing",
          trial_started_at: new Date().toISOString(),
          trial_ends_at: trialEndsAt,
          active_until: trialEndsAt,
          updated_at: new Date().toISOString(),
        })
        .eq("id", restaurant.id);

      await admin.from("audit_log").insert({
        restaurant_id: restaurant.id,
        user_id: user.id,
        action: "trial.started",
        entity: "subscription",
        entity_id: razorpay_subscription_id,
        meta: {
          paymentId: razorpay_payment_id,
          trialEndsAt,
        },
      });

      // Send Welcome / Trial Started Email (Day 0)
      if (user.email) {
        await sendTrialStartedEmail({
          to: user.email,
          restaurantName: restaurant.name,
          slug: restaurant.slug,
          trialEndsAt: new Date(trialEndsAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          firstChargeDate: new Date(trialEndsAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          }),
          firstChargeAmountInr: planPriceInr,
        });
      }

      revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
      revalidatePath(`/${restaurantSlug}/dashboard`);
      revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
      revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });

      return {
        success: true,
        data: { activated: true, status: "trialing" },
      };
    }

    // CASE B: First Charge Captured (Active Subscription)
    if (liveStatus === "active") {
      const periodEnd = liveSubData?.current_end
        ? new Date(liveSubData.current_end * 1000).toISOString()
        : new Date(Date.now() + 30 * 86400000).toISOString();

      if (sub) {
        await admin
          .from("subscriptions")
          .update({
            status: "active",
            mandate_status: "active",
            current_period_start: new Date().toISOString(),
            current_period_end: periodEnd,
            last_payment_at: new Date().toISOString(),
            failure_count: 0,
            updated_at: new Date().toISOString(),
          })
          .eq("id", sub.id);
      }

      await admin
        .from("restaurants")
        .update({
          plan_status: "active",
          active_until: periodEnd,
          updated_at: new Date().toISOString(),
        })
        .eq("id", restaurant.id);

      // Generate sequential B2B SaaS Tax Invoice
      const tax = calculateSubscriptionTax(planPriceInr);
      const invoiceNo = await generatePlatformInvoiceNumber(admin);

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
        meta: { paymentId: razorpay_payment_id, invoiceNo, amountInr: planPriceInr },
      });

      // Send Activation Email
      if (user.email) {
        await sendSubscriptionActivatedEmail({
          to: user.email,
          restaurantName: restaurant.name,
          planName: planName,
          amountInr: tax.total,
          invoiceNo,
        });
      }

      revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
      revalidatePath(`/${restaurantSlug}/dashboard`);
      revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
      revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });

      return {
        success: true,
        data: { activated: true, status: "active", invoiceNo },
      };
    }

    return {
      success: false,
      error: `Subscription status '${liveStatus}' is not eligible for activation.`,
    };
  });
}

/**
 * Manually synchronizes the restaurant's subscription status directly with Razorpay REST API.
 * Role required: owner | manager
 */
export async function syncSubscriptionStatusAction(
  restaurantSlug: string
): Promise<ActionResult<{ status: string; activated: boolean; message: string }>> {
  return withRestaurantAuth<{ status: string; activated: boolean; message: string }>(
    restaurantSlug,
    ["owner", "manager"],
    async ({ restaurant }) => {
      const admin = createAdminClient();

      // 1. Fetch latest subscription with plan details
      const { data: sub } = await admin
        .from("subscriptions")
        .select("id, razorpay_subscription_id, status, trial_end_at, plans(price_inr, name)")
        .eq("restaurant_id", restaurant.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!sub || !sub.razorpay_subscription_id) {
        return { success: false, error: "No subscription record found to synchronize." };
      }

      const planRaw = sub.plans;
      const planObj = Array.isArray(planRaw) ? planRaw[0] : planRaw;
      const planPriceInr = planObj && typeof planObj === "object" && "price_inr" in planObj ? Number(planObj.price_inr) : 499;

      // 2. Fetch live status from Razorpay API
      let rzpData;
      try {
        rzpData = await getRazorpaySubscription(sub.razorpay_subscription_id);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Failed to query Razorpay API";
        return { success: false, error: msg };
      }

      // Case A: Live is Active
      if (rzpData.status === "active") {
        const periodEnd = rzpData.current_end
          ? new Date(rzpData.current_end * 1000).toISOString()
          : new Date(Date.now() + 30 * 86400000).toISOString();

        await admin
          .from("subscriptions")
          .update({
            status: "active",
            mandate_status: "active",
            current_period_start: rzpData.current_start
              ? new Date(rzpData.current_start * 1000).toISOString()
              : new Date().toISOString(),
            current_period_end: periodEnd,
            last_payment_at: new Date().toISOString(),
            failure_count: 0,
            updated_at: new Date().toISOString(),
          })
          .eq("id", sub.id);

        await admin
          .from("restaurants")
          .update({
            plan_status: "active",
            active_until: periodEnd,
            updated_at: new Date().toISOString(),
          })
          .eq("id", restaurant.id);

        // Create invoice if none exists
        const { data: existingInvoices } = await admin
          .from("invoices")
          .select("id")
          .eq("subscription_id", sub.id);

        if (!existingInvoices || existingInvoices.length === 0) {
          const tax = calculateSubscriptionTax(planPriceInr);
          const invoiceNo = await generatePlatformInvoiceNumber(admin);

          await admin.from("invoices").insert({
            restaurant_id: restaurant.id,
            subscription_id: sub.id,
            razorpay_payment_id: null,
            amount: tax.total,
            base_amount: tax.base,
            gst_rate: tax.gstRate,
            cgst: tax.cgst,
            sgst: tax.sgst,
            invoice_no: invoiceNo,
            status: "paid",
            issued_at: new Date().toISOString(),
          });
        }

        revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
        revalidatePath(`/${restaurantSlug}/dashboard`);
        revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
        revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });

        return {
          success: true,
          data: {
            status: "active",
            activated: true,
            message: "Subscription verified! Your restaurant is now active.",
          },
        };
      }

      // Case B: Live is Authenticated (Trial Mode)
      if (rzpData.status === "authenticated") {
        const trialEnd = sub.trial_end_at || new Date(Date.now() + 7 * 86400000).toISOString();

        await admin
          .from("subscriptions")
          .update({
            status: "authenticated",
            mandate_status: "authenticated",
            updated_at: new Date().toISOString(),
          })
          .eq("id", sub.id);

        await admin
          .from("restaurants")
          .update({
            plan_status: "trialing",
            trial_ends_at: trialEnd,
            active_until: trialEnd,
            updated_at: new Date().toISOString(),
          })
          .eq("id", restaurant.id);

        revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
        revalidatePath(`/${restaurantSlug}/dashboard`);
        revalidateTag(`restaurant-${restaurantSlug}`, { expire: 0 });
        revalidateTag(`restaurant-${restaurant.id}`, { expire: 0 });

        return {
          success: true,
          data: {
            status: "trialing",
            activated: true,
            message: "7-day free trial verified! Autopay mandate is active.",
          },
        };
      }

      return {
        success: true,
        data: {
          status: String(rzpData.status || sub.status),
          activated: false,
          message: `Current subscription status on Razorpay: ${rzpData.status || sub.status}.`,
        },
      };
    }
  );
}

/**
 * Cancels recurring subscription renewals at the end of the current billing or trial period.
 * Role required: owner
 */
export async function cancelSubscriptionAction(
  restaurantSlug: string
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner"], async ({ restaurant, user, supabase }) => {
    // 1. Fetch active subscription
    const { data: sub, error: subError } = await supabase
      .from("subscriptions")
      .select("id, razorpay_subscription_id, status, trial_end_at, current_period_end")
      .eq("restaurant_id", restaurant.id)
      .in("status", ["active", "authenticated", "created"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (subError || !sub) {
      return { success: false, error: "No active subscription found to cancel." };
    }

    // 2. Call Razorpay API to cancel at cycle end — MUST succeed before updating DB,
    //    otherwise the mandate stays active on Razorpay and the owner gets charged.
    try {
      await cancelRazorpaySubscription(sub.razorpay_subscription_id, true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Razorpay cancel failed";
      console.error("Razorpay cancellation API failed — aborting DB update to prevent silent charge:", msg);
      return {
        success: false,
        error: "Could not cancel your subscription on Razorpay. Please try again, or contact the Cryemic admin at help@cryemic.com if the issue persists.",
      };
    }

    // 3. Mark cancel_at_period_end in DB
    const admin = createAdminClient();
    const nowIso = new Date().toISOString();

    const { error: updateError } = await admin
      .from("subscriptions")
      .update({
        cancel_at_period_end: true,
        cancelled_at: nowIso,
        cancel_reason: "owner_cancelled",
        updated_at: nowIso,
      })
      .eq("id", sub.id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    // 4. Audit log
    await admin.from("audit_log").insert({
      restaurant_id: restaurant.id,
      user_id: user.id,
      action: "subscription.cancel_requested",
      entity: "subscription",
      entity_id: sub.razorpay_subscription_id,
      meta: { cancelAtPeriodEnd: true, cancelledAt: nowIso },
    });

    // 5. Send cancellation confirmation email
    const accessUntil = sub.current_period_end || sub.trial_end_at || restaurant.active_until || nowIso;
    if (user.email) {
      await sendSubscriptionCancelledEmail({
        to: user.email,
        restaurantName: restaurant.name,
        slug: restaurant.slug,
        accessUntil: new Date(accessUntil).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      });
    }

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

    const admin = createAdminClient();
    const { error: updateError } = await admin
      .from("subscriptions")
      .update({
        cancel_at_period_end: false,
        cancelled_at: null,
        cancel_reason: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", sub.id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "subscription.resumed",
      entity: "subscription",
      entityId: sub.razorpay_subscription_id,
    });

    revalidatePath(`/${restaurantSlug}/dashboard/subscription`);
    return { success: true };
  });
}
