import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  verifyRazorpayWebhookSignature,
  getRazorpayCredentials,
  calculateSubscriptionTax,
} from "@/lib/razorpay";
import { generatePlatformInvoiceNumber } from "@/lib/invoices";
import {
  sendTrialStartedEmail,
  sendSubscriptionActivatedEmail,
  sendPaymentFailedEmail,
  sendSubscriptionCancelledEmail,
} from "@/lib/email";

export const dynamic = "force-dynamic";

/**
 * Razorpay Webhooks Handler
 * Processes subscription lifecycle events, captures autopay mandates, generates B2B SaaS
 * GST invoices, and transitions restaurant plan status idempotently and out-of-order safely.
 */
export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    const { webhookSecret } = getRazorpayCredentials();

    if (!webhookSecret) {
      console.error("RAZORPAY_WEBHOOK_SECRET is not configured on server.");
      return NextResponse.json({ error: "Webhook secret unconfigured" }, { status: 500 });
    }

    if (!signature) {
      return NextResponse.json({ error: "Missing x-razorpay-signature header" }, { status: 400 });
    }

    // 1. Verify HMAC SHA-256 signature
    const isValid = verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    const eventType = payload.event;
    const eventId = payload.event_id || payload.payload?.payment?.entity?.id || `evt_${Date.now()}`;

    const supabase = createAdminClient();

    // 2. Idempotency Check: deduplicate processed events
    const { data: existingEvent } = await supabase
      .from("razorpay_events")
      .select("id")
      .eq("event_id", eventId)
      .maybeSingle();

    if (existingEvent) {
      return NextResponse.json({ received: true, deduplicated: true }, { status: 200 });
    }

    // Record incoming event
    await supabase.from("razorpay_events").insert({
      event_id: eventId,
      type: eventType,
      payload,
      status: "processed",
    });

    // 3. Process specific Razorpay Subscription Events
    const subEntity = payload.payload?.subscription?.entity;
    const paymentEntity = payload.payload?.payment?.entity;
    const rzpSubId = subEntity?.id || paymentEntity?.subscription_id;

    // Fetch subscription and restaurant context
    type WebhookSubscription = {
      id: string;
      restaurant_id: string;
      plan_id: string;
      trial_end_at: string | null;
      status: string;
      failure_count: number;
      plans?: { price_inr: number; name: string } | { price_inr: number; name: string }[] | null;
      restaurants?: { id: string; name: string; slug: string; plan_status: string; trial_ends_at: string | null; active_until?: string | null } | { id: string; name: string; slug: string; plan_status: string; trial_ends_at: string | null; active_until?: string | null }[] | null;
    };
    let subscription: WebhookSubscription | null = null;

    if (rzpSubId) {
      const res = await supabase
        .from("subscriptions")
        .select("id, restaurant_id, plan_id, trial_end_at, status, failure_count, plans(price_inr, name), restaurants:restaurant_id(id, name, slug, plan_status, trial_ends_at, active_until)")
        .eq("razorpay_subscription_id", rzpSubId)
        .maybeSingle();
      subscription = res.data as unknown as WebhookSubscription;
    }

    const getRestaurant = (sub: WebhookSubscription | null) => {
      if (!sub?.restaurants) return null;
      return Array.isArray(sub.restaurants) ? sub.restaurants[0] : sub.restaurants;
    };
    const getPlan = (sub: WebhookSubscription | null) => {
      if (!sub?.plans) return null;
      return Array.isArray(sub.plans) ? sub.plans[0] : sub.plans;
    };

    // EVENT 1: Mandate Authorized (Trial Mode)
    if (eventType === "subscription.authenticated") {
      if (subscription && rzpSubId) {
        const restaurant = getRestaurant(subscription);
        const trialEnd = subEntity?.start_at
          ? new Date(subEntity.start_at * 1000).toISOString()
          : subscription.trial_end_at || new Date(Date.now() + 7 * 86400000).toISOString();

        await supabase
          .from("subscriptions")
          .update({
            status: "authenticated",
            mandate_status: "authenticated",
            trial_end_at: trialEnd,
            next_charge_at: trialEnd,
            updated_at: new Date().toISOString(),
          })
          .eq("id", subscription.id);

        // Order-safety: Only update restaurant to trialing if it's currently pending or trialing.
        // Never downgrade an active restaurant if an out-of-order authenticated arrives late!
        if (restaurant && restaurant.plan_status !== "active") {
          await supabase
            .from("restaurants")
            .update({
              plan_status: "trialing",
              trial_started_at: new Date().toISOString(),
              trial_ends_at: trialEnd,
              active_until: trialEnd,
              updated_at: new Date().toISOString(),
            })
            .eq("id", subscription.restaurant_id);

          revalidateTag(`restaurant-${subscription.restaurant_id}`, { expire: 0 });

          // Send Day 0 Trial Welcome Email
          const { data: ownerMembership } = await supabase
            .from("memberships")
            .select("user_id")
            .eq("restaurant_id", subscription.restaurant_id)
            .eq("role", "owner")
            .limit(1)
            .maybeSingle();

          if (ownerMembership) {
            const { data: ownerUser } = await supabase.auth.admin.getUserById(ownerMembership.user_id);
            if (ownerUser?.user?.email) {
              const planPrice = Number(getPlan(subscription)?.price_inr || 499);
              await sendTrialStartedEmail({
                to: ownerUser.user.email,
                restaurantName: restaurant.name,
                slug: restaurant.slug,
                trialEndsAt: new Date(trialEnd).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                firstChargeDate: new Date(trialEnd).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
                firstChargeAmountInr: planPrice,
              });
            }
          }
        }
      }
    }
    // EVENT 2: First Charge or Monthly Renewal Charged
    else if (
      eventType === "subscription.charged" ||
      eventType === "subscription.activated" ||
      eventType === "payment.captured"
    ) {
      if (subscription) {
        const periodStart = subEntity?.current_start
          ? new Date(subEntity.current_start * 1000).toISOString()
          : new Date().toISOString();

        const periodEnd = subEntity?.current_end
          ? new Date(subEntity.current_end * 1000).toISOString()
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

        // Update subscription status
        await supabase
          .from("subscriptions")
          .update({
            status: "active",
            mandate_status: "active",
            current_period_start: periodStart,
            current_period_end: periodEnd,
            last_payment_at: new Date().toISOString(),
            failure_count: 0,
            updated_at: new Date().toISOString(),
          })
          .eq("id", subscription.id);

        // Update restaurant to ACTIVE
        await supabase
          .from("restaurants")
          .update({
            plan_status: "active",
            active_until: periodEnd,
            updated_at: new Date().toISOString(),
          })
          .eq("id", subscription.restaurant_id);

        revalidateTag(`restaurant-${subscription.restaurant_id}`, { expire: 0 });

        // Calculate GST breakdown dynamically
        const planPrice = Number(getPlan(subscription)?.price_inr || 499);
        const amountPaid = paymentEntity?.amount
          ? paymentEntity.amount / 100
          : planPrice;
        const tax = calculateSubscriptionTax(amountPaid);

        // Generate sequential Indian fiscal year platform invoice number
        const invoiceNo = await generatePlatformInvoiceNumber(supabase);

        await supabase.from("invoices").insert({
          restaurant_id: subscription.restaurant_id,
          subscription_id: subscription.id,
          razorpay_payment_id: paymentEntity?.id || null,
          razorpay_invoice_id: paymentEntity?.invoice_id || null,
          amount: tax.total,
          base_amount: tax.base,
          gst_rate: tax.gstRate,
          cgst: tax.cgst,
          sgst: tax.sgst,
          invoice_no: invoiceNo,
          pdf_url: null,
          status: "paid",
          issued_at: new Date().toISOString(),
        });

        // Log in subscription_log
        await supabase.from("subscription_log").insert({
          restaurant_id: subscription.restaurant_id,
          action: eventType === "subscription.charged" ? "renewed" : "activated",
          amount_inr: tax.total,
          paid_on: new Date().toISOString().slice(0, 10),
          active_until_set: periodEnd,
          note: `Razorpay payment ${paymentEntity?.id || "autopay"} captured successfully.`,
        });

        // Send confirmation email
        const { data: ownerMembership } = await supabase
          .from("memberships")
          .select("user_id")
          .eq("restaurant_id", subscription.restaurant_id)
          .eq("role", "owner")
          .limit(1)
          .maybeSingle();

        if (ownerMembership) {
          const { data: ownerUser } = await supabase.auth.admin.getUserById(ownerMembership.user_id);
          if (ownerUser?.user?.email) {
            await sendSubscriptionActivatedEmail({
              to: ownerUser.user.email,
              restaurantName: getRestaurant(subscription)?.name || "Your Restaurant",
              planName: getPlan(subscription)?.name || "Starter Plan",
              amountInr: tax.total,
              invoiceNo,
            });
          }
        }
      }
    }
    // EVENT 3: Pending Authorization
    else if (eventType === "subscription.pending") {
      if (rzpSubId) {
        await supabase
          .from("subscriptions")
          .update({
            status: "pending",
            mandate_status: "pending",
            updated_at: new Date().toISOString(),
          })
          .eq("razorpay_subscription_id", rzpSubId);
      }
    }
    // EVENT 4: Max Retries Failed -> Halted (Past Due)
    else if (eventType === "subscription.halted") {
      if (subscription) {
        await supabase
          .from("subscriptions")
          .update({
            status: "halted",
            mandate_status: "halted",
            updated_at: new Date().toISOString(),
          })
          .eq("id", subscription.id);

        await supabase
          .from("restaurants")
          .update({ plan_status: "past_due", updated_at: new Date().toISOString() })
          .eq("id", subscription.restaurant_id);

        revalidateTag(`restaurant-${subscription.restaurant_id}`, { expire: 0 });
      }
    }
    // EVENT 5: Subscription Cancelled or Completed
    else if (eventType === "subscription.cancelled" || eventType === "subscription.completed") {
      if (subscription) {
        const nowIso = new Date().toISOString();
        await supabase
          .from("subscriptions")
          .update({
            status: "cancelled",
            mandate_status: "cancelled",
            cancel_at_period_end: true,
            cancelled_at: nowIso,
            updated_at: nowIso,
          })
          .eq("id", subscription.id);

        // If period end or trial end has already elapsed, mark expired immediately
        const restaurant = getRestaurant(subscription);
        const validUntil = restaurant?.active_until || restaurant?.trial_ends_at;
        const hasExpired = validUntil ? new Date(validUntil).getTime() < Date.now() : true;

        if (hasExpired) {
          await supabase
            .from("restaurants")
            .update({ plan_status: "expired", updated_at: nowIso })
            .eq("id", subscription.restaurant_id);

          revalidateTag(`restaurant-${subscription.restaurant_id}`, { expire: 0 });
        }

        // Send cancellation email
        const { data: ownerMembership } = await supabase
          .from("memberships")
          .select("user_id")
          .eq("restaurant_id", subscription.restaurant_id)
          .eq("role", "owner")
          .limit(1)
          .maybeSingle();

        if (ownerMembership) {
          const { data: ownerUser } = await supabase.auth.admin.getUserById(ownerMembership.user_id);
          if (ownerUser?.user?.email) {
            await sendSubscriptionCancelledEmail({
              to: ownerUser.user.email,
              restaurantName: restaurant?.name || "Your Restaurant",
              slug: restaurant?.slug || "",
              accessUntil: validUntil
                ? new Date(validUntil).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "the end of your billing cycle",
            });
          }
        }
      }
    }
    // EVENT 6: Payment Failed
    else if (eventType === "payment.failed") {
      if (subscription) {
        const newCount = (subscription.failure_count || 0) + 1;
        await supabase
          .from("subscriptions")
          .update({
            failure_count: newCount,
            mandate_status: "failed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", subscription.id);

        // Transition to past_due (grace period)
        await supabase
          .from("restaurants")
          .update({ plan_status: "past_due", updated_at: new Date().toISOString() })
          .eq("id", subscription.restaurant_id);

        revalidateTag(`restaurant-${subscription.restaurant_id}`, { expire: 0 });

        // Send payment failed notification email
        const { data: ownerMembership } = await supabase
          .from("memberships")
          .select("user_id")
          .eq("restaurant_id", subscription.restaurant_id)
          .eq("role", "owner")
          .limit(1)
          .maybeSingle();

        if (ownerMembership) {
          const { data: ownerUser } = await supabase.auth.admin.getUserById(ownerMembership.user_id);
          if (ownerUser?.user?.email) {
            await sendPaymentFailedEmail({
              to: ownerUser.user.email,
              restaurantName: getRestaurant(subscription)?.name || "Your Restaurant",
              gracePeriodDays: 3,
            });
          }
        }
      }
    }

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (error: unknown) {
    console.error("Razorpay webhook handler error:", error);
    return NextResponse.json({ error: "Internal webhook processing error" }, { status: 500 });
  }
}
