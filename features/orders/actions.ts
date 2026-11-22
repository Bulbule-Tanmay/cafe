"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateBill } from "@/lib/money";
import { withRestaurantAuth, getRestaurantEntitlement } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { normalizeIndianPhone } from "@/lib/phone";
import { sendPushToSubscription, type PushSubscriptionRecord } from "@/features/marketing/push-sender";
import {
  PlaceOrderSchema,
  UpdateOrderStatusSchema,
  CallWaiterSchema,
  type PlaceOrderInput,
  type UpdateOrderStatusInput,
  type CallWaiterInput,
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
): Promise<ActionResult<{ orderId: string; orderNo: string; publicToken: string }>> {
  // 1. Zod input validation
  const parsed = PlaceOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const { table_id, customer_name, customer_phone, note, honeypot, items } = parsed.data;

  // 2. Honeypot bot protection
  if (honeypot && honeypot.length > 0) {
    return { success: false, error: "Bot activity detected." };
  }

  const supabase = createAdminClient();

  // 3. Fetch restaurant & verify subscription status
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .select("id, name, slug, plan_status, gst_enabled, gst_rate, prices_include_gst, order_acceptance_mode")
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

  // 4. Verify dining table belongs to restaurant and is active
  const { data: table, error: tableError } = await supabase
    .from("dining_tables")
    .select("id, label, is_active, deleted_at")
    .eq("id", table_id)
    .eq("restaurant_id", restaurant.id)
    .single();

  if (tableError || !table || !table.is_active || table.deleted_at) {
    return { success: false, error: "This table is not active for ordering." };
  }

  // 5. Rate limit: check recent orders on this table within last 1 minute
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

  // 6. Execute atomic order placement via Postgres RPC
  const { data: orderRes, error: rpcError } = await supabase.rpc("place_order", {
    p_restaurant_id: restaurant.id,
    p_table_id: table_id || null,
    p_source: "qr",
    p_order_type: "dine_in",
    p_customer_name: customer_name?.trim() || null,
    p_customer_phone: customer_phone?.trim() || null,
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

  // 7. Push Campaign Attribution (within 24h window)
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
  return {
    success: true,
    data: {
      orderId: orderRes.order_id,
      orderNo: orderRes.order_no,
      publicToken: orderRes.public_token,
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

      const { data: orderRes, error: rpcError } = await supabase.rpc("place_order", {
        p_restaurant_id: restaurant.id,
        p_table_id: table_id || null,
        p_source: "staff",
        p_order_type: effectiveOrderType,
        p_customer_name: customer_name?.trim() || null,
        p_customer_phone: customer_phone?.trim() || null,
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

      // Order Ready Push Notification to Diner
      if (status === "ready") {
        try {
          const admin = createAdminClient();
          let targetSubscriptions: PushSubscriptionRecord[] = [];

          if (currentOrder.customer_phone) {
            const phoneNorm = normalizeIndianPhone(currentOrder.customer_phone);
            if (phoneNorm.isValid && phoneNorm.normalized) {
              const { data: customer } = await admin
                .from("customers")
                .select("id")
                .eq("restaurant_id", restaurant.id)
                .eq("phone", phoneNorm.normalized)
                .maybeSingle();

              if (customer) {
                const { data: subs } = await admin
                  .from("push_subscriptions")
                  .select("id, endpoint, p256dh, auth, restaurant_id, customer_id")
                  .eq("customer_id", customer.id)
                  .eq("is_active", true);

                if (subs && subs.length > 0) {
                  targetSubscriptions = subs as PushSubscriptionRecord[];
                }
              }
            }
          }

          if (targetSubscriptions.length > 0) {
            const trackingUrl = currentOrder.public_token
              ? `/${restaurant.slug}/bill/${currentOrder.public_token}`
              : `/${restaurant.slug}`;

            for (const sub of targetSubscriptions) {
              await sendPushToSubscription(sub, {
                title: "Your order is ready! ☕",
                body: `Order #${currentOrder.order_no} at ${restaurant.name} is ready for pickup.`,
                icon: restaurant.logo_url || "/icons/icon-192.png",
                badge: "/icons/badge-72.png",
                url: trackingUrl,
              });
            }
          }
        } catch (pushErr) {
          console.warn("Failed to dispatch order ready push notification:", pushErr);
        }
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
        order_no,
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
        restaurant:restaurants(name, slug),
        table:dining_tables(label),
        items:order_items(id, name_snapshot, price_snapshot, qty, modifiers_snapshot, item_note, status)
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
): Promise<ActionResult<{ success: boolean }>> {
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
    .select("id")
    .eq("slug", slug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found." };
  }

  // 1. Upsert customer CRM record with marketing consent
  await supabase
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
  await supabase
    .from("orders")
    .update({ customer_phone: phoneNorm.normalized })
    .eq("id", orderId)
    .eq("restaurant_id", restaurant.id);

  return { success: true, data: { success: true } };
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

