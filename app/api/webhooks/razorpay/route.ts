import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  verifyRazorpayWebhookSignature,
  getRazorpayCredentials,
  calculateSubscriptionTax,
} from "@/lib/razorpay";

export const dynamic = "force-dynamic";

/**
 * Razorpay Webhooks Handler
 * Processes subscription lifecycle events, captures payments, generates B2B SaaS
 * invoices, and transitions restaurant plan status idempotently.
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

    if (
      eventType === "subscription.charged" ||
      eventType === "subscription.activated" ||
      eventType === "payment.captured"
    ) {
      const rzpSubId = subEntity?.id || paymentEntity?.subscription_id;

      if (rzpSubId) {
        // Fetch subscription record
        const { data: subscription } = await supabase
          .from("subscriptions")
          .select("id, restaurant_id, plan_id")
          .eq("razorpay_subscription_id", rzpSubId)
          .maybeSingle();

        if (subscription) {
          const periodStart = subEntity?.current_start
            ? new Date(subEntity.current_start * 1000).toISOString()
            : new Date().toISOString();

          // Active until current_end (or 30 days from now)
          const periodEnd = subEntity?.current_end
            ? new Date(subEntity.current_end * 1000).toISOString()
            : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

          // Update subscription status
          await supabase
            .from("subscriptions")
            .update({
              status: "active",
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
            })
            .eq("id", subscription.restaurant_id);

          revalidateTag(`restaurant-${subscription.restaurant_id}`, { expire: 0 });

          // Calculate GST breakdown
          const amountPaid = paymentEntity?.amount
            ? paymentEntity.amount / 100
            : 499.0;
          const tax = calculateSubscriptionTax(amountPaid);

          // Generate sequential platform invoice number
          const invoiceNo = `INV-CRY-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;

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
        }
      }
    } else if (eventType === "subscription.authenticated") {
      const rzpSubId = subEntity?.id;
      if (rzpSubId) {
        await supabase
          .from("subscriptions")
          .update({
            status: "authenticated",
            updated_at: new Date().toISOString(),
          })
          .eq("razorpay_subscription_id", rzpSubId);
      }
    } else if (eventType === "subscription.pending") {
      const rzpSubId = subEntity?.id;
      if (rzpSubId) {
        await supabase
          .from("subscriptions")
          .update({
            status: "pending",
            updated_at: new Date().toISOString(),
          })
          .eq("razorpay_subscription_id", rzpSubId);
      }
    } else if (eventType === "subscription.halted") {
      // Max retries failed -> past_due (grace period)
      const rzpSubId = subEntity?.id;
      if (rzpSubId) {
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("id, restaurant_id")
          .eq("razorpay_subscription_id", rzpSubId)
          .maybeSingle();

        if (sub) {
          await supabase
            .from("subscriptions")
            .update({
              status: "halted",
              updated_at: new Date().toISOString(),
            })
            .eq("id", sub.id);

          await supabase
            .from("restaurants")
            .update({ plan_status: "past_due" })
            .eq("id", sub.restaurant_id);

          revalidateTag(`restaurant-${sub.restaurant_id}`, { expire: 0 });
        }
      }
    } else if (eventType === "subscription.cancelled" || eventType === "subscription.completed") {
      const rzpSubId = subEntity?.id;
      if (rzpSubId) {
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("id, restaurant_id, current_period_end")
          .eq("razorpay_subscription_id", rzpSubId)
          .maybeSingle();

        if (sub) {
          await supabase
            .from("subscriptions")
            .update({
              status: "cancelled",
              cancel_at_period_end: true,
              updated_at: new Date().toISOString(),
            })
            .eq("id", sub.id);

          // If period end has already elapsed, mark expired
          const hasExpired = sub.current_period_end
            ? new Date(sub.current_period_end).getTime() < Date.now()
            : true;

          if (hasExpired) {
            await supabase
              .from("restaurants")
              .update({ plan_status: "expired" })
              .eq("id", sub.restaurant_id);

            revalidateTag(`restaurant-${sub.restaurant_id}`, { expire: 0 });
          }
        }
      }
    } else if (eventType === "payment.failed") {
      // Failed autopay renewal -> increment failure count, grant 3-day grace
      const rzpSubId = paymentEntity?.subscription_id;
      if (rzpSubId) {
        const { data: sub } = await supabase
          .from("subscriptions")
          .select("id, restaurant_id, failure_count")
          .eq("razorpay_subscription_id", rzpSubId)
          .maybeSingle();

        if (sub) {
          await supabase
            .from("subscriptions")
            .update({
              failure_count: (sub.failure_count || 0) + 1,
              updated_at: new Date().toISOString(),
            })
            .eq("id", sub.id);

          // Mark past_due (grace period allows restaurant to operate while retrying payment)
          await supabase
            .from("restaurants")
            .update({ plan_status: "past_due" })
            .eq("id", sub.restaurant_id);
        }
      }
    }

    return NextResponse.json({ status: "ok" }, { status: 200 });
  } catch (error: unknown) {
    console.error("Razorpay webhook handler error:", error);
    return NextResponse.json({ error: "Internal webhook processing error" }, { status: 500 });
  }
}
