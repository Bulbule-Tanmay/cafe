import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRestaurantEntitlement } from "@/lib/auth";
import { getRazorpaySubscription, calculateSubscriptionTax } from "@/lib/razorpay";
import { generatePlatformInvoiceNumber } from "@/lib/invoices";
import {
  RestaurantSubscriptionView,
  SubscriptionRecord,
  PlanRecord,
  PlatformInvoiceRecord,
} from "./types";

/**
 * Fetches the complete subscription status, current plan, invoices, and entitlement
 * for a restaurant owner.
 * Automatically reconciles live status with Razorpay if pending/past-due.
 */
export async function getRestaurantSubscriptionDetails(
  restaurantSlug: string
): Promise<RestaurantSubscriptionView | null> {
  const supabase = await createClient();

  // 1. Fetch restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select("id, name, slug, plan_status, trial_started_at, trial_ends_at, active_until")
    .eq("slug", restaurantSlug)
    .single();

  if (restError || !restaurant) {
    return null;
  }

  // 2. Fetch available plans, latest subscription, and invoices in parallel
  const [
    { data: plans },
    { data: subscription },
    { data: invoices },
  ] = await Promise.all([
    supabase
      .from("plans")
      .select("*")
      .order("price_inr", { ascending: true }),
    supabase
      .from("subscriptions")
      .select("*, plans(*)")
      .eq("restaurant_id", restaurant.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("invoices")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("issued_at", { ascending: false }),
  ]);

  const formattedPlans: PlanRecord[] = (plans || []).map((p) => ({
    id: p.id,
    code: p.code,
    name: p.name,
    description: p.description,
    price_inr: Number(p.price_inr),
    razorpay_plan_id: p.razorpay_plan_id,
    interval: p.interval,
    active: p.active,
  }));

  let formattedSub: SubscriptionRecord | null = null;
  if (subscription) {
    formattedSub = {
      id: subscription.id,
      restaurant_id: subscription.restaurant_id,
      plan_id: subscription.plan_id,
      razorpay_subscription_id: subscription.razorpay_subscription_id,
      status: subscription.status,
      current_period_start: subscription.current_period_start,
      current_period_end: subscription.current_period_end,
      cancel_at_period_end: subscription.cancel_at_period_end,
      last_payment_at: subscription.last_payment_at,
      failure_count: subscription.failure_count,
      trial_end_at: subscription.trial_end_at,
      mandate_status: subscription.mandate_status,
      next_charge_at: subscription.next_charge_at,
      cancelled_at: subscription.cancelled_at,
      cancel_reason: subscription.cancel_reason,
      created_at: subscription.created_at,
      updated_at: subscription.updated_at,
      plan: subscription.plans
        ? {
            id: subscription.plans.id,
            code: subscription.plans.code,
            name: subscription.plans.name,
            description: subscription.plans.description,
            price_inr: Number(subscription.plans.price_inr),
            razorpay_plan_id: subscription.plans.razorpay_plan_id,
            interval: subscription.plans.interval,
            active: subscription.plans.active,
          }
        : undefined,
    };
  }

  // Auto-reconciliation: If restaurant is pending or past_due, verify live Razorpay state
  let currentPlanStatus = restaurant.plan_status;
  let currentActiveUntil = restaurant.active_until;
  let currentTrialEndsAt = restaurant.trial_ends_at;

  if (
    (currentPlanStatus === "pending" || currentPlanStatus === "past_due") &&
    formattedSub?.razorpay_subscription_id
  ) {
    try {
      const liveData = await getRazorpaySubscription(formattedSub.razorpay_subscription_id);
      if (liveData?.status === "active") {
        const admin = createAdminClient();
        const periodEnd = liveData.current_end
          ? new Date(liveData.current_end * 1000).toISOString()
          : new Date(Date.now() + 30 * 86400000).toISOString();

        await admin
          .from("subscriptions")
          .update({
            status: "active",
            mandate_status: "active",
            current_period_start: liveData.current_start
              ? new Date(liveData.current_start * 1000).toISOString()
              : new Date().toISOString(),
            current_period_end: periodEnd,
            last_payment_at: new Date().toISOString(),
            failure_count: 0,
            updated_at: new Date().toISOString(),
          })
          .eq("id", formattedSub.id);

        await admin
          .from("restaurants")
          .update({
            plan_status: "active",
            active_until: periodEnd,
            updated_at: new Date().toISOString(),
          })
          .eq("id", restaurant.id);

        currentPlanStatus = "active";
        currentActiveUntil = periodEnd;
        formattedSub.status = "active";
        formattedSub.current_period_end = periodEnd;

        // Auto-create initial invoice if missing
        const { data: invs } = await admin
          .from("invoices")
          .select("id")
          .eq("subscription_id", formattedSub.id);

        if (!invs || invs.length === 0) {
          const planPrice = formattedSub.plan?.price_inr ?? 499;
          const tax = calculateSubscriptionTax(planPrice);
          const invoiceNo = await generatePlatformInvoiceNumber(admin);
          await admin.from("invoices").insert({
            restaurant_id: restaurant.id,
            subscription_id: formattedSub.id,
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
      } else if (liveData?.status === "authenticated") {
        // Mandate authorized: trial mode
        const admin = createAdminClient();
        const trialEnd = formattedSub.trial_end_at || new Date(Date.now() + 7 * 86400000).toISOString();

        await admin
          .from("subscriptions")
          .update({
            status: "authenticated",
            mandate_status: "authenticated",
            updated_at: new Date().toISOString(),
          })
          .eq("id", formattedSub.id);

        await admin
          .from("restaurants")
          .update({
            plan_status: "trialing",
            trial_ends_at: trialEnd,
            active_until: trialEnd,
            updated_at: new Date().toISOString(),
          })
          .eq("id", restaurant.id);

        currentPlanStatus = "trialing";
        currentTrialEndsAt = trialEnd;
        currentActiveUntil = trialEnd;
        formattedSub.status = "authenticated";
        formattedSub.mandate_status = "authenticated";
      }
    } catch (reconcileErr) {
      console.warn("Auto-reconcile notice in getRestaurantSubscriptionDetails:", reconcileErr);
    }
  }

  // If invoices were modified during auto-reconcile, re-query, otherwise use the parallel-fetched invoices
  let finalInvoices = invoices;
  if ((currentPlanStatus === "pending" || currentPlanStatus === "past_due") && formattedSub?.razorpay_subscription_id) {
    const { data: reloadedInvoices } = await supabase
      .from("invoices")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("issued_at", { ascending: false });
    if (reloadedInvoices) {
      finalInvoices = reloadedInvoices;
    }
  }

  const formattedInvoices: PlatformInvoiceRecord[] = (finalInvoices || []).map((inv) => ({
    id: inv.id,
    restaurant_id: inv.restaurant_id,
    subscription_id: inv.subscription_id,
    razorpay_payment_id: inv.razorpay_payment_id,
    razorpay_invoice_id: inv.razorpay_invoice_id,
    amount: Number(inv.amount),
    base_amount: Number(inv.base_amount),
    gst_rate: Number(inv.gst_rate),
    cgst: Number(inv.cgst),
    sgst: Number(inv.sgst),
    invoice_no: inv.invoice_no,
    pdf_url: inv.pdf_url,
    status: inv.status,
    issued_at: inv.issued_at,
    created_at: inv.created_at,
  }));

  const entitlement = getRestaurantEntitlement(currentPlanStatus, { trialEndsAt: currentTrialEndsAt });

  return {
    restaurant: {
      id: restaurant.id,
      name: restaurant.name,
      slug: restaurant.slug,
      plan_status: currentPlanStatus,
      trial_started_at: restaurant.trial_started_at,
      trial_ends_at: currentTrialEndsAt,
      active_until: currentActiveUntil,
    },
    subscription: formattedSub,
    availablePlans: formattedPlans,
    invoices: formattedInvoices,
    entitlement,
  };
}
