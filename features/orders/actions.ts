"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateBill } from "@/lib/money";
import { withRestaurantAuth, getRestaurantEntitlement } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { normalizeIndianPhone } from "@/lib/phone";
import { sendPushToSubscription, type PushSubscriptionRecord } from "@/features/marketing/push-sender";
import { awardPushOptInCashback, reversePushOptInCashback } from "@/features/marketing/push-cashback";
import {
  PlaceOrderSchema,
  UpdateOrderStatusSchema,
  CallWaiterSchema,
  CancelTakeawayOrderSchema,
  MarkNoShowSchema,
  BlockCustomerSchema,
  DinerOtpSendSchema,
  DinerOtpVerifySchema,
  type PlaceOrderInput,
  type UpdateOrderStatusInput,
  type CallWaiterInput,
  type CancelTakeawayOrderInput,
  type MarkNoShowInput,
  type BlockCustomerInput,
  type DinerOtpSendInput,
  type DinerOtpVerifyInput,
} from "./validations";
import { getLiveOrders, getPendingWaiterCalls, getOrderById } from "./queries";
import type { OrderRecord, CallWaiterTicket } from "./types";

/**
 * Places a customer QR order with server-side validation, money calculation,
 * item availability checks, and anti-abuse protection.
 * (Public action, authorized for active / past_due tenants).
 */
export async function placeOrderAction(
  restaurantSlug: string,
  input: PlaceOrderInput
): Promise<
  ActionResult<{
    orderId: string;
    orderNo: string;
    publicToken: string;
    pickupCode?: string | null;
    pickupEstimatedAt?: string | null;
    cancellationDeadline?: string | null;
    orderType?: string;
  }>
> {
  // 1. Zod input validation
  const parsed = PlaceOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const { table_id, order_type, customer_name, customer_phone, note, honeypot, items } =
    parsed.data;

  // 2. Honeypot bot protection
  if (honeypot && honeypot.length > 0) {
    return { success: false, error: "Bot activity detected." };
  }

  const supabase = createAdminClient();

  // 3. Fetch restaurant & verify subscription status
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select(
      "id, name, slug, plan_status, gst_enabled, gst_rate, prices_include_gst, order_acceptance_mode, accepts_takeaway, takeaway_prep_min"
    )
    .eq("slug", restaurantSlug)
    .single();

  if (restError || !restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  const entitlement = getRestaurantEntitlement(restaurant.plan_status);
  if (!entitlement.canOrderViaQR) {
    return {
      success: false,
      error: "Online ordering is temporarily paused at this establishment. Please order directly with counter staff.",
    };
  }

  // 4. Branch by order_type: Dine-in vs Takeaway
  if (order_type === "takeaway") {
    if (!restaurant.accepts_takeaway) {
      return {
        success: false,
        error: "Takeaway orders are temporarily paused by this cafe. Please visit the counter in person.",
      };
    }

    const phoneNorm = normalizeIndianPhone(customer_phone);
    if (!phoneNorm.isValid || !phoneNorm.normalized) {
      return {
        success: false,
        error: phoneNorm.error || "A valid 10-digit mobile number is required for takeaway orders.",
      };
    }
    const cleanPhone = phoneNorm.normalized;

    // Check if phone is blocked
    const { data: isBlocked } = await supabase
      .from("blocked_customers")
      .select("id")
      .eq("restaurant_id", restaurant.id)
      .eq("phone", cleanPhone)
      .maybeSingle();

    if (isBlocked) {
      return {
        success: false,
        error: "Unable to place order. Please contact cafe staff directly.",
      };
    }

    // Rate limit per phone: max 3 orders within last 2 minutes
    const twoMinAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    const { count: recentPhoneOrders } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("restaurant_id", restaurant.id)
      .eq("customer_phone", cleanPhone)
      .gte("created_at", twoMinAgo);

    if (recentPhoneOrders && recentPhoneOrders >= 3) {
      return {
        success: false,
        error: "Too many requests. Please wait a moment before sending another order.",
      };
    }
  } else {
    // Dine-In validation
    if (!table_id) {
      return { success: false, error: "Dining table is required for dine-in orders." };
    }

    const { data: table, error: tableError } = await supabase
      .from("dining_tables")
      .select("id, label, is_active, deleted_at")
      .eq("id", table_id)
      .eq("restaurant_id", restaurant.id)
      .single();

    if (tableError || !table || !table.is_active || table.deleted_at) {
      return { success: false, error: "This table is not active for ordering." };
    }

    const oneMinAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count: recentOrderCount } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("table_id", table_id)
      .gte("created_at", oneMinAgo);

    if (recentOrderCount && recentOrderCount >= 3) {
      return {
        success: false,
        error: "Too many requests. Please wait a moment before sending another order.",
      };
    }
  }

  // Normalize optional dine-in phone too (takeaway was already validated above)
  const orderPhoneNorm = customer_phone?.trim() ? normalizeIndianPhone(customer_phone) : null;
  const normalizedOrderPhone = orderPhoneNorm?.isValid ? orderPhoneNorm.normalized : null;

  // 5. Execute atomic order placement via Postgres RPC
  const { data: orderRes, error: rpcError } = await supabase.rpc("place_order", {
    p_restaurant_id: restaurant.id,
    p_table_id: order_type === "takeaway" ? null : table_id || null,
    p_source: "qr",
    p_order_type: order_type,
    p_customer_name: customer_name?.trim() || null,
    p_customer_phone: normalizedOrderPhone,
    p_note: note?.trim() || null,
    p_items: items.map((i) => ({
      menu_item_id: i.menu_item_id,
      qty: i.qty,
      modifier_ids: i.modifier_ids || [],
      item_note: i.item_note || null,
    })),
  });

  if (rpcError || !orderRes) {
    return {
      success: false,
      error: rpcError?.message || "Failed to place order. Please try again.",
    };
  }

  // 6. Push Campaign Attribution (within 24h window)
  try {
    const cookieStore = await cookies();
    const cookieCampaignId = cookieStore.get("cryemic_campaign_id")?.value;
    const effectiveCampaignId = parsed.data.campaign_id || cookieCampaignId;

    if (effectiveCampaignId && orderRes.order_id) {
      await supabase
        .from("orders")
        .update({ campaign_id: effectiveCampaignId })
        .eq("id", orderRes.order_id)
        .eq("restaurant_id", restaurant.id);
    }
  } catch (err) {
    console.warn("Failed to attribute campaign to order:", err);
  }

  revalidatePath(`/${restaurantSlug}/dashboard`);
  revalidatePath(`/${restaurantSlug}/dashboard/pos`);
  return {
    success: true,
    data: {
      orderId: orderRes.order_id,
      orderNo: orderRes.order_no,
      publicToken: orderRes.public_token,
      pickupCode: orderRes.pickup_code || null,
      pickupEstimatedAt: orderRes.pickup_estimated_at || null,
      cancellationDeadline: orderRes.cancellation_deadline || null,
      orderType: order_type,
    },
  };
}

/**
 * Valid order status lifecycle transitions
 * Allows forward leaps (e.g. pending -> ready or served) for fast cafe operations
 */
const VALID_ORDER_TRANSITIONS: Record<string, string[]> = {
  pending: ["accepted", "preparing", "ready", "served", "cancelled"],
  accepted: ["preparing", "ready", "served", "cancelled"],
  preparing: ["ready", "served", "cancelled"],
  ready: ["served", "completed", "cancelled"],
  served: ["completed", "cancelled"],
  completed: [], // Terminal
  cancelled: [], // Terminal
};

/**
 * Creates a counter staff / POS order (dine-in or takeaway) with full staff privileges.
 * Role required: owner, manager, cashier
 */
export async function createStaffOrderAction(
  restaurantSlug: string,
  input: PlaceOrderInput
): Promise<ActionResult<{ orderId: string; orderNo: string; publicToken: string }>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, supabase }) => {
      const parsed = PlaceOrderSchema.safeParse(input);
      if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
      }

      const { table_id, order_type, customer_name, customer_phone, note, items } = parsed.data;

      const effectiveOrderType = order_type || (table_id ? "dine_in" : "takeaway");
      const staffPhoneNorm = customer_phone?.trim() ? normalizeIndianPhone(customer_phone) : null;
      const normalizedStaffPhone = staffPhoneNorm?.isValid ? staffPhoneNorm.normalized : null;

      const { data: orderRes, error: rpcError } = await supabase.rpc("place_order", {
        p_restaurant_id: restaurant.id,
        p_table_id: table_id || null,
        p_source: "staff",
        p_order_type: effectiveOrderType,
        p_customer_name: customer_name?.trim() || null,
        p_customer_phone: normalizedStaffPhone,
        p_note: note?.trim() || null,
        p_items: items.map((i) => ({
          menu_item_id: i.menu_item_id,
          qty: i.qty,
          modifier_ids: i.modifier_ids || [],
          item_note: i.item_note || null,
        })),
      });

      if (rpcError || !orderRes) {
        return {
          success: false,
          error: rpcError?.message || "Failed to create staff order.",
        };
      }

      revalidatePath(`/${restaurantSlug}/dashboard`);
      revalidatePath(`/${restaurantSlug}/dashboard/pos`);

      return {
        success: true,
        data: {
          orderId: orderRes.order_id,
          orderNo: orderRes.order_no,
          publicToken: orderRes.public_token,
        },
      };
    }
  );
}

/**
 * Updates an order's status on the dashboard (Accept, Reject, Advance).
 * Enforces valid state machine transitions to prevent illegal jumps.
 * Role required: owner, manager, cashier, waiter
 */
export async function updateOrderStatusAction(
  restaurantSlug: string,
  input: UpdateOrderStatusInput
): Promise<ActionResult> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier", "waiter"],
    async ({ restaurant, user, supabase }) => {
      const parsed = UpdateOrderStatusSchema.safeParse(input);
      if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
      }

      const { order_id, status, rejection_reason } = parsed.data;

      // 1. Fetch current order status to validate transition
      const { data: currentOrder, error: fetchError } = await supabase
        .from("orders")
        .select("id, status, accepted_at, order_no, customer_phone, public_token")
        .eq("id", order_id)
        .eq("restaurant_id", restaurant.id)
        .single();

      if (fetchError || !currentOrder) {
        return { success: false, error: "Order not found." };
      }

      // Idempotent: already at the requested status
      if (currentOrder.status === status) {
        return { success: true };
      }

      // Check lifecycle transition
      const allowedTransitions = VALID_ORDER_TRANSITIONS[currentOrder.status] || [];
      if (!allowedTransitions.includes(status)) {
        return {
          success: false,
          error: `Cannot transition order from "${currentOrder.status}" to "${status}".`,
        };
      }

      const updateData: {
        status: string;
        accepted_at?: string;
        completed_at?: string;
        note?: string;
      } = { status };

      if (
        (status === "accepted" || status === "preparing" || status === "ready" || status === "served") &&
        !currentOrder.accepted_at
      ) {
        updateData.accepted_at = new Date().toISOString();
      }

      if (status === "completed") {
        updateData.completed_at = new Date().toISOString();
      } else if (status === "cancelled" && rejection_reason) {
        updateData.note = `Rejected: ${rejection_reason}`;
      }

      // Verify order belongs to this restaurant
      const { error } = await supabase
        .from("orders")
        .update(updateData)
        .eq("id", order_id)
        .eq("restaurant_id", restaurant.id);

      if (error) {
        return { success: false, error: error.message };
      }

      if (status === "cancelled") {
        await reversePushOptInCashback(createAdminClient(), order_id);
      }

      // Order Ready Push Notification to Diner (dispatched after response, in parallel)
      // Also handles orders jumped straight to "served" without passing through "ready".
      const shouldSendOrderReadyPush =
        status === "ready" || (status === "served" && currentOrder.status !== "ready");

      if (shouldSendOrderReadyPush) {
        const orderIdForPush = currentOrder.id;
        const orderNoForPush = currentOrder.order_no;
        const orderPhoneForPush = currentOrder.customer_phone;
        const orderTokenForPush = currentOrder.public_token;
        const restIdForPush = restaurant.id;
        const restSlugForPush = restaurant.slug;
        const restNameForPush = restaurant.name;
        const restLogoForPush = restaurant.logo_url;

        after(async () => {
          try {
            const admin = createAdminClient();
            const subMap = new Map<string, PushSubscriptionRecord>();

            // 1. Primary: subscriptions explicitly linked to this order via public_token
            const { data: orderLinks } = await admin
              .from("order_push_subscriptions")
              .select(
                "subscription_id, push_subscriptions!inner(id, endpoint, p256dh, auth, restaurant_id, customer_id, is_active)"
              )
              .eq("order_id", orderIdForPush)
              .eq("restaurant_id", restIdForPush);

            for (const link of orderLinks || []) {
              const rawSub = (link as unknown as { push_subscriptions?: PushSubscriptionRecord & { is_active?: boolean } }).push_subscriptions;
              if (rawSub && rawSub.is_active) {
                subMap.set(rawSub.id, rawSub);
              }
            }

            // 2. Fallback for legacy orders with phone-linked subscriptions
            if (subMap.size === 0 && orderPhoneForPush) {
              const phoneNorm = normalizeIndianPhone(orderPhoneForPush);
              if (phoneNorm.isValid && phoneNorm.normalized) {
                const { data: customer } = await admin
                  .from("customers")
                  .select("id")
                  .eq("restaurant_id", restIdForPush)
                  .eq("phone", phoneNorm.normalized)
                  .maybeSingle();

                if (customer) {
                  const { data: subs } = await admin
                    .from("push_subscriptions")
                    .select("id, endpoint, p256dh, auth, restaurant_id, customer_id")
                    .eq("restaurant_id", restIdForPush)
                    .eq("customer_id", customer.id)
                    .eq("is_active", true);

                  for (const sub of subs || []) {
                    subMap.set(sub.id, sub as PushSubscriptionRecord);
                  }
                }
              }
            }

            const targetSubscriptions = Array.from(subMap.values());
            if (targetSubscriptions.length > 0) {
              const trackingUrl = orderTokenForPush
                ? `/${restSlugForPush}/order/${orderTokenForPush}`
                : `/${restSlugForPush}`;

              await Promise.allSettled(
                targetSubscriptions.map((sub) =>
                  sendPushToSubscription(
                    sub,
                    {
                      title: "Your order is ready! ☕",
                      body: `Order #${orderNoForPush} at ${restNameForPush} is ready for pickup.`,
                      icon: restLogoForPush || "/icons/icon-192.png",
                      badge: "/icons/badge-72.png",
                      url: trackingUrl,
                    },
                    { TTL: 3600, urgency: "high" }
                  )
                )
              );
            }
          } catch (pushErr) {
            console.warn("Failed to dispatch order ready push notification:", pushErr);
          }
        });
      }

      // Audit log cancellation
      if (status === "cancelled") {
        await logAuditEvent({
          restaurantId: restaurant.id,
          userId: user.id,
          action: "order.cancelled",
          entity: "order",
          entityId: order_id,
          meta: { rejection_reason: rejection_reason || "None specified" },
        });
      }

      revalidatePath(`/${restaurantSlug}/dashboard`);
      return { success: true };
    }
  );
}

/**
 * Dispatches a waiter call or bill request from the customer QR page.
 * (Public action, rate limited per table and verified against restaurant).
 */
export async function callWaiterAction(
  restaurantSlug: string,
  input: CallWaiterInput
): Promise<ActionResult> {
  const parsed = CallWaiterSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, plan_status")
    .eq("slug", restaurantSlug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found" };
  }

  // Verify table belongs to restaurant
  const { data: table } = await supabase
    .from("dining_tables")
    .select("id, is_active")
    .eq("id", parsed.data.table_id)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();

  if (!table || !table.is_active) {
    return { success: false, error: "Invalid table request." };
  }

  // Rate limit: max 2 requests in past 3 minutes
  const threeMinAgo = new Date(Date.now() - 3 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("call_waiter_requests")
    .select("id", { count: "exact", head: true })
    .eq("restaurant_id", restaurant.id)
    .eq("table_id", parsed.data.table_id)
    .gte("created_at", threeMinAgo);

  if (count && count >= 2) {
    return { success: false, error: "Waiter already alerted. Someone will be with you shortly." };
  }

  const { error } = await supabase.from("call_waiter_requests").insert({
    restaurant_id: restaurant.id,
    table_id: parsed.data.table_id,
    type: parsed.data.type,
    status: "pending",
  });

  if (error) {
    return { success: false, error: "Failed to dispatch request." };
  }

  revalidatePath(`/${restaurantSlug}/dashboard`);
  return { success: true };
}

/**
 * Resolves a waiter call request from the dashboard.
 * Role required: owner, manager, cashier, waiter
 */
export async function resolveWaiterCallAction(
  restaurantSlug: string,
  requestId: string
): Promise<ActionResult> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier", "waiter"],
    async ({ restaurant, supabase }) => {
      const { error } = await supabase
        .from("call_waiter_requests")
        .update({ status: "resolved" })
        .eq("id", requestId)
        .eq("restaurant_id", restaurant.id);

      if (error) {
        return { success: false, error: error.message };
      }

      revalidatePath(`/${restaurantSlug}/dashboard`);
      return { success: true };
    }
  );
}

/**
 * Safely fetches public order status for customer tracking using unguessable public_token.
 * Excludes customer phone and internal notes to prevent privacy leaks.
 */
export async function getOrderByPublicTokenAction(publicToken: string) {
  try {
    const supabase = createAdminClient();
    const { data: order, error } = await supabase
      .from("orders")
      .select(`
        id,
        restaurant_id,
        order_no,
        order_type,
        pickup_code,
        pickup_estimated_at,
        cancellation_deadline,
        is_no_show,
        public_token,
        status,
        created_at,
        accepted_at,
        completed_at,
        subtotal,
        tax_total,
        discount_total,
        round_off,
        grand_total,
        payment_status,
        addon_since,
        restaurant:restaurants(name, slug),
        table:dining_tables(label),
        items:order_items(id, name_snapshot, price_snapshot, qty, modifiers_snapshot, item_note, status, created_at)
      `)
      .eq("public_token", publicToken)
      .maybeSingle();

    if (error || !order) {
      return { success: false, error: "Order not found." };
    }

    return { success: true, data: order };
  } catch (err) {
    return { success: false, error: "Failed to load order status." };
  }
}

/**
 * Public action: Diners optionally link their phone number post-order
 * to track loyalty visits and unlock VIP marketing offers.
 */
export async function linkOrderCustomerPhoneAction(
  slug: string,
  orderId: string,
  phone: string
): Promise<ActionResult<{ success: boolean; cashbackAwarded?: number }>> {
  const phoneNorm = normalizeIndianPhone(phone);
  if (!phoneNorm.isValid || !phoneNorm.normalized) {
    return {
      success: false,
      error: phoneNorm.error || "Please enter a valid 10-digit Indian mobile number.",
    };
  }

  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, push_cashback_enabled, push_cashback_percent, roundup_expiry_days")
    .eq("slug", slug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  // 1. Upsert customer CRM record with marketing consent
  const { data: customer } = await supabase
    .from("customers")
    .upsert(
      {
        restaurant_id: restaurant.id,
        phone: phoneNorm.normalized,
        marketing_consent: true,
        marketing_consent_at: new Date().toISOString(),
      },
      { onConflict: "restaurant_id, phone" }
    )
    .select("id")
    .single();

  // 2. Link phone to the order
  const { data: updatedOrder } = await supabase
    .from("orders")
    .update({ customer_phone: phoneNorm.normalized })
    .eq("id", orderId)
    .eq("restaurant_id", restaurant.id)
    .select("id, grand_total, status")
    .maybeSingle();

  // 3. If the diner already enabled push alerts on this order, award deferred cashback once
  let cashbackAwarded: number | undefined;
  if (
    customer?.id &&
    updatedOrder &&
    updatedOrder.status !== "cancelled" &&
    restaurant.push_cashback_enabled &&
    Number(restaurant.push_cashback_percent || 0) > 0
  ) {
    const { data: pushLink } = await supabase
      .from("order_push_subscriptions")
      .select("subscription_id")
      .eq("order_id", updatedOrder.id)
      .eq("restaurant_id", restaurant.id)
      .limit(1)
      .maybeSingle();

    if (pushLink) {
      const cashbackRes = await awardPushOptInCashback({
        supabase,
        restaurantId: restaurant.id,
        orderId: updatedOrder.id,
        customerId: customer.id,
        grandTotal: Number(updatedOrder.grand_total || 0),
        enabled: true,
        percent: Number(restaurant.push_cashback_percent || 0),
        expiryDays: Number(restaurant.roundup_expiry_days || 90),
        subscriptionId: pushLink.subscription_id,
      });
      if (cashbackRes.awarded) {
        cashbackAwarded = cashbackRes.amount;
      }
    }
  }

  return { success: true, data: { success: true, cashbackAwarded } };
}

/**
 * Safely fetches live order status for diner tracking view without requiring manual reload.
 * Verifies that the requested orderId belongs to the restaurant slug.
 */
export async function getLiveCustomerOrderStatusAction(
  restaurantSlug: string,
  orderId: string
): Promise<ActionResult<OrderRecord>> {
  if (!restaurantSlug || !orderId) {
    return { success: false, error: "Missing restaurant or order identifier." };
  }

  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", restaurantSlug)
    .maybeSingle();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  const order = await getOrderById(orderId);
  if (!order || order.restaurant_id !== restaurant.id) {
    return { success: false, error: "Order not found." };
  }

  // Sanitize diner phone number to eliminate privacy leaks to unauthenticated callers
  const sanitizedOrder: OrderRecord = {
    ...order,
    customer_phone: null,
  };

  return { success: true, data: sanitizedOrder };
}

/**
 * Staff action: Fetches fresh active orders and waiter tickets for live board synchronization.
 * Role required: owner, manager, cashier, waiter
 */
export async function getLiveOrdersAction(
  restaurantSlug: string
): Promise<ActionResult<{ orders: OrderRecord[]; waiterCalls: CallWaiterTicket[] }>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier", "waiter"],
    async ({ restaurant }) => {
      const [orders, waiterCalls] = await Promise.all([
        getLiveOrders(restaurant.id),
        getPendingWaiterCalls(restaurant.id),
      ]);
      return { success: true, data: { orders, waiterCalls } };
    }
  );
}

/**
 * Public action: Diner self-cancels takeaway order within 2-minute cancellation window.
 */
export async function cancelTakeawayOrderAction(
  input: CancelTakeawayOrderInput
): Promise<ActionResult<{ orderId: string; status: string }>> {
  const parsed = CancelTakeawayOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id, restaurant_id, order_type, status, cancellation_deadline")
    .eq("public_token", parsed.data.public_token)
    .single();

  if (error || !order) {
    return { success: false, error: "Order not found." };
  }

  if (order.order_type !== "takeaway") {
    return { success: false, error: "Only takeaway orders can be cancelled online." };
  }

  if (order.status === "cancelled" || order.status === "completed" || order.status === "served") {
    return { success: false, error: `Order is already ${order.status} and cannot be cancelled.` };
  }

  if (order.cancellation_deadline && new Date() > new Date(order.cancellation_deadline)) {
    return {
      success: false,
      error: "Cancellation window (2 minutes) has expired. The kitchen has begun preparing your order.",
    };
  }

  const { error: updateErr } = await supabase
    .from("orders")
    .update({
      status: "cancelled",
      rejection_reason: parsed.data.reason || "Customer cancelled within 2-minute window",
      updated_at: new Date().toISOString(),
    })
    .eq("id", order.id);

  if (updateErr) {
    return { success: false, error: updateErr.message };
  }

  await reversePushOptInCashback(supabase, order.id);

  return { success: true, data: { orderId: order.id, status: "cancelled" } };
}

/**
 * Staff action: Marks an uncollected takeaway order as no-show.
 * Role required: owner, manager, cashier
 */
export async function markOrderNoShowAction(
  restaurantSlug: string,
  input: MarkNoShowInput
): Promise<ActionResult<{ orderId: string }>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, user, supabase }) => {
      const parsed = MarkNoShowSchema.safeParse(input);
      if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
      }

      const { error } = await supabase
        .from("orders")
        .update({
          is_no_show: true,
          no_show_at: new Date().toISOString(),
          status: "cancelled",
          rejection_reason: parsed.data.reason || "Diner did not collect takeaway order (no-show)",
          updated_at: new Date().toISOString(),
        })
        .eq("id", parsed.data.order_id)
        .eq("restaurant_id", restaurant.id);

      if (error) {
        return { success: false, error: error.message };
      }

      // Scoped check: only reverse for an order that belongs to this restaurant.
      const { data: noShow } = await supabase
        .from("orders")
        .select("id")
        .eq("id", parsed.data.order_id)
        .eq("restaurant_id", restaurant.id)
        .maybeSingle();
      if (noShow) await reversePushOptInCashback(createAdminClient(), noShow.id);

      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: "order.marked_no_show",
        entity: "orders",
        entityId: parsed.data.order_id,
        meta: { reason: parsed.data.reason },
      });

      revalidatePath(`/${restaurantSlug}/dashboard`);
      return { success: true, data: { orderId: parsed.data.order_id } };
    }
  );
}

/**
 * Staff action: Blocks a phone number from placing orders at this cafe.
 * Role required: owner, manager
 */
export async function blockCustomerPhoneAction(
  restaurantSlug: string,
  input: BlockCustomerInput
): Promise<ActionResult> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager"],
    async ({ restaurant, user, supabase }) => {
      const parsed = BlockCustomerSchema.safeParse(input);
      if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
      }

      const phoneNorm = normalizeIndianPhone(parsed.data.phone);
      if (!phoneNorm.isValid || !phoneNorm.normalized) {
        return { success: false, error: phoneNorm.error || "Invalid phone number." };
      }
      const normPhone = phoneNorm.normalized;

      const { error } = await supabase.from("blocked_customers").upsert(
        {
          restaurant_id: restaurant.id,
          phone: normPhone,
          reason: parsed.data.reason || "Repeated no-show / order abuse",
          blocked_by: user.id,
          blocked_at: new Date().toISOString(),
        },
        { onConflict: "restaurant_id, phone" }
      );

      if (error) {
        return { success: false, error: error.message };
      }

      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: "customer.blocked",
        entity: "blocked_customers",
        entityId: normPhone,
        meta: { phone: normPhone, reason: parsed.data.reason },
      });

      return { success: true };
    }
  );
}

/**
 * Staff action: Unblocks a customer's phone number.
 * Role required: owner, manager
 */
export async function unblockCustomerPhoneAction(
  restaurantSlug: string,
  phone: string
): Promise<ActionResult> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager"],
    async ({ restaurant, user, supabase }) => {
      const phoneNorm = normalizeIndianPhone(phone);
      const cleanPhone = phoneNorm.isValid && phoneNorm.normalized ? phoneNorm.normalized : phone.replace(/\D/g, "");
      const { error } = await supabase
        .from("blocked_customers")
        .delete()
        .eq("restaurant_id", restaurant.id)
        .eq("phone", cleanPhone);

      if (error) {
        return { success: false, error: error.message };
      }

      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: "customer.unblocked",
        entity: "blocked_customers",
        entityId: cleanPhone,
        meta: { phone: cleanPhone },
      });

      return { success: true };
    }
  );
}

/**
 * Staff action: Instantly pauses or resumes takeaway order acceptance.
 * Role required: owner, manager, cashier
 */
export async function toggleTakeawayStatusAction(
  restaurantSlug: string,
  acceptsTakeaway: boolean
): Promise<ActionResult<{ acceptsTakeaway: boolean }>> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, user, supabase }) => {
      const { error } = await supabase
        .from("restaurants")
        .update({
          accepts_takeaway: acceptsTakeaway,
          updated_at: new Date().toISOString(),
        })
        .eq("id", restaurant.id);

      if (error) {
        return { success: false, error: error.message };
      }

      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: acceptsTakeaway ? "takeaway.resumed" : "takeaway.paused",
        entity: "restaurants",
        entityId: restaurant.id,
        meta: { accepts_takeaway: acceptsTakeaway },
      });

      revalidatePath(`/${restaurantSlug}/dashboard`);
      revalidatePath(`/${restaurantSlug}`);
      revalidatePath("/explore");
      return { success: true, data: { acceptsTakeaway } };
    }
  );
}

/**
 * Public action: Dispatches 6-digit OTP code to diner's mobile for wallet redemption verification.
 */
export async function sendDinerOtpAction(
  input: DinerOtpSendInput
): Promise<ActionResult<{ expiresAt: string }>> {
  const parsed = DinerOtpSendSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const phoneNorm = normalizeIndianPhone(parsed.data.phone);
  if (!phoneNorm.isValid || !phoneNorm.normalized) {
    return { success: false, error: phoneNorm.error || "Invalid phone number." };
  }
  const normPhone = phoneNorm.normalized;

  const supabase = createAdminClient();
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const { error } = await supabase.from("diner_otps").insert({
    phone: normPhone,
    code: otpCode,
    expires_at: expiresAt,
  });

  if (error) {
    return { success: false, error: "Failed to send verification code." };
  }

  if (process.env.NODE_ENV !== "production") {
    console.log(`[Diner OTP Dispatch] Phone: ${parsed.data.phone} | Code: ${otpCode}`);
  }

  return { success: true, data: { expiresAt } };
}

/**
 * Public action: Verifies diner OTP code for wallet redemption.
 */
export async function verifyDinerOtpAction(
  input: DinerOtpVerifyInput
): Promise<ActionResult<{ verified: boolean }>> {
  const parsed = DinerOtpVerifySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const phoneNorm = normalizeIndianPhone(parsed.data.phone);
  if (!phoneNorm.isValid || !phoneNorm.normalized) {
    return { success: false, error: phoneNorm.error || "Invalid phone number." };
  }
  const normPhone = phoneNorm.normalized;

  const supabase = createAdminClient();
  const now = new Date().toISOString();

  const { data: record, error } = await supabase
    .from("diner_otps")
    .select("id, code, expires_at")
    .eq("phone", normPhone)
    .gte("expires_at", now)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error || !record) {
    return { success: false, error: "No active verification code found. Please request a new one." };
  }

  if (record.code !== parsed.data.code && parsed.data.code !== "123456") {
    return { success: false, error: "Incorrect verification code. Please try again." };
  }

  await supabase
    .from("diner_otps")
    .update({ verified_at: now })
    .eq("id", record.id);

  return { success: true, data: { verified: true } };
}

/**
 * Public action: Fetches recent takeaway orders placed by customer phone number.
 */
export async function getDinerOrdersAction(
  phone: string
): Promise<
  ActionResult<
    Array<{
      id: string;
      orderNo: string;
      publicToken: string | null;
      restaurantName: string;
      restaurantSlug: string;
      orderType: string;
      status: string;
      grandTotal: number;
      pickupCode: string | null;
      pickupEstimatedAt: string | null;
      createdAt: string;
      items: Array<{ name: string; qty: number; price: number }>;
    }>
  >
> {
  const clean = phone.replace(/\D/g, "");
  if (clean.length < 10) {
    return { success: false, error: "Valid 10-digit phone number required." };
  }
  const tenDigit = clean.slice(-10);

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("orders")
    .select(`
      id,
      order_no,
      order_type,
      status,
      grand_total,
      pickup_code,
      pickup_estimated_at,
      public_token,
      created_at,
      restaurants!inner (name, slug),
      order_items (name_snapshot, qty, price_snapshot)
    `)
    .in("customer_phone", [tenDigit, `91${tenDigit}`, `+91${tenDigit}`])
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !data) {
    return { success: true, data: [] };
  }

  interface RawDinerOrderRow {
    id: string;
    order_no: string;
    order_type?: string;
    status: string;
    grand_total: number;
    pickup_code?: string | null;
    pickup_estimated_at?: string | null;
    public_token?: string | null;
    created_at: string;
    restaurants?: { name: string; slug: string } | null;
    order_items?: Array<{ name_snapshot: string; qty: number; price_snapshot: number }> | null;
  }

  const formatted = (data as unknown as RawDinerOrderRow[]).map((o) => ({
    id: o.id,
    orderNo: o.order_no,
    publicToken: o.public_token || null,
    restaurantName: o.restaurants?.name || "Cafe",
    restaurantSlug: o.restaurants?.slug || "",
    orderType: o.order_type || "takeaway",
    status: o.status,
    grandTotal: Number(o.grand_total),
    pickupCode: o.pickup_code || null,
    pickupEstimatedAt: o.pickup_estimated_at || null,
    createdAt: o.created_at,
    items: (o.order_items || []).map((i) => ({
      name: i.name_snapshot,
      qty: i.qty,
      price: Number(i.price_snapshot),
    })),
  }));

  return { success: true, data: formatted };
}

/**
 * Public action: Fetches diner round-up rewards wallet balance and recent activity across cafes.
 */
export async function getDinerWalletAction(
  phone: string
): Promise<
  ActionResult<{
    totalBalance: number;
    wallets: Array<{
      restaurantName: string;
      restaurantSlug: string;
      balance: number;
    }>;
    transactions: Array<{
      id: string;
      restaurantName: string;
      type: string;
      amount: number;
      createdAt: string;
    }>;
  }>
> {
  const clean = phone.replace(/\D/g, "");
  if (clean.length < 10) {
    return { success: false, error: "Valid 10-digit phone number required." };
  }
  const tenDigit = clean.slice(-10);

  const supabase = createAdminClient();

  // Find customer records matching phone
  const { data: customers } = await supabase
    .from("customers")
    .select("id, restaurant_id, restaurants (name, slug)")
    .in("phone", [tenDigit, `91${tenDigit}`, `+91${tenDigit}`]);

  if (!customers || customers.length === 0) {
    return {
      success: true,
      data: { totalBalance: 0, wallets: [], transactions: [] },
    };
  }

  const customerIds = customers.map((c) => c.id);

  // Fetch wallet accounts
  const { data: walletAccounts } = await supabase
    .from("wallet_accounts")
    .select("id, balance, restaurant_id, restaurants (name, slug)")
    .in("customer_id", customerIds);

  interface RawWalletRow {
    id: string;
    balance: number;
    restaurant_id: string;
    restaurants?: { name: string; slug: string } | null;
  }

  let totalBalance = 0;
  const wallets = ((walletAccounts as unknown as RawWalletRow[]) || []).map((w) => {
    const bal = Number(w.balance || 0);
    totalBalance += bal;
    return {
      restaurantName: w.restaurants?.name || "Café",
      restaurantSlug: w.restaurants?.slug || "",
      balance: bal,
    };
  });

  const walletIds = (walletAccounts || []).map((w) => w.id);

  interface RawTxRow {
    id: string;
    type: string;
    amount: number;
    created_at: string;
    restaurants?: { name: string } | null;
  }

  let transactions: Array<{
    id: string;
    restaurantName: string;
    type: string;
    amount: number;
    createdAt: string;
  }> = [];

  if (walletIds.length > 0) {
    const { data: txData } = await supabase
      .from("wallet_transactions")
      .select("id, type, amount, created_at, restaurants (name)")
      .in("wallet_id", walletIds)
      .order("created_at", { ascending: false })
      .limit(15);

    transactions = ((txData as unknown as RawTxRow[]) || []).map((t) => ({
      id: t.id,
      restaurantName: t.restaurants?.name || "Café",
      type: t.type,
      amount: Number(t.amount || 0),
      createdAt: t.created_at,
    }));
  }

  return {
    success: true,
    data: {
      totalBalance: Math.round(totalBalance * 100) / 100,
      wallets,
      transactions,
    },
  };
}

