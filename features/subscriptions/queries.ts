import { createClient } from "@/lib/supabase/server";
import { getRestaurantEntitlement } from "@/lib/auth";
import {
  RestaurantSubscriptionView,
  SubscriptionRecord,
  PlanRecord,
  PlatformInvoiceRecord,
} from "./types";

/**
 * Fetches the complete subscription status, current plan, invoices, and entitlement
 * for a restaurant owner.
 */
export async function getRestaurantSubscriptionDetails(
  restaurantSlug: string
): Promise<RestaurantSubscriptionView | null> {
  const supabase = await createClient();

  // 1. Fetch restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select("id, name, slug, plan_status, active_until")
    .eq("slug", restaurantSlug)
    .single();

  if (restError || !restaurant) {
    return null;
  }

  // 2. Fetch available plans
  const { data: plans } = await supabase
    .from("plans")
    .select("*")
    .order("price_inr", { ascending: true });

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

  // 3. Fetch latest subscription
  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("*, plans(*)")
    .eq("restaurant_id", restaurant.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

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

  // 4. Fetch invoices
  const { data: invoices } = await supabase
    .from("invoices")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("issued_at", { ascending: false });

  const formattedInvoices: PlatformInvoiceRecord[] = (invoices || []).map((inv) => ({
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

  const entitlement = getRestaurantEntitlement(restaurant.plan_status);

  return {
    restaurant: {
      id: restaurant.id,
      name: restaurant.name,
      slug: restaurant.slug,
      plan_status: restaurant.plan_status,
      active_until: restaurant.active_until,
    },
    subscription: formattedSub,
    availablePlans: formattedPlans,
    invoices: formattedInvoices,
    entitlement,
  };
}
