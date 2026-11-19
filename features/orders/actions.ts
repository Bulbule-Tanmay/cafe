"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { calculateBill } from "@/lib/money";
import { logAuditEvent } from "@/lib/audit";
import {
  PlaceOrderSchema,
  UpdateOrderStatusSchema,
  CallWaiterSchema,
  PlaceOrderInput,
  UpdateOrderStatusInput,
  CallWaiterInput,
} from "./validations";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Places a customer QR order with full server-side validation, money calculation,
 * item availability checks, and anti-abuse protection.
 */
export async function placeOrderAction(
  restaurantSlug: string,
  input: PlaceOrderInput
): Promise<ActionResult<{ orderId: string; orderNo: string }>> {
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

  if (restaurant.plan_status === "expired" || restaurant.plan_status === "suspended") {
    return {
      success: false,
      error: "Ordering is temporarily unavailable at this restaurant. Please contact counter staff.",
    };
  }

  // 4. Verify dining table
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

  // 6. Fetch actual items and modifiers from DB to ensure accurate prices and stock
  const itemIds = Array.from(new Set(items.map((i) => i.menu_item_id)));
  const { data: dbItems, error: dbItemsError } = await supabase
    .from("menu_items")
    .select("id, name, price, is_available, deleted_at")
    .in("id", itemIds)
    .eq("restaurant_id", restaurant.id);

  if (dbItemsError || !dbItems) {
    return { success: false, error: "Failed to verify menu items." };
  }

  const dbItemMap = new Map(dbItems.map((i) => [i.id, i]));

  // Verify all items are in stock and not deleted
  for (const requested of items) {
    const item = dbItemMap.get(requested.menu_item_id);
    if (!item || item.deleted_at) {
      return { success: false, error: "One or more items are no longer on the menu." };
    }
    if (!item.is_available) {
      return {
        success: false,
        error: `"${item.name}" is currently out of stock (86'd). Please remove it to proceed.`,
      };
    }
  }

  // Fetch all modifiers requested
  const allModifierIds = Array.from(
    new Set(items.flatMap((i) => i.modifier_ids || []))
  );

  let dbModifiersMap = new Map<string, { id: string; name: string; extra_price: number; group_name: string }>();

  if (allModifierIds.length > 0) {
    const { data: dbMods } = await supabase
      .from("modifiers")
      .select("id, name, extra_price, group_id, modifier_groups(name)")
      .in("id", allModifierIds);

    if (dbMods) {
      for (const m of dbMods as any[]) {
        dbModifiersMap.set(m.id, {
          id: m.id,
          name: m.name,
          extra_price: Number(m.extra_price),
          group_name: m.modifier_groups?.name || "Options",
        });
      }
    }
  }

  // 7. Calculate total amounts server-side using lib/money.ts
  const calculationItems = items.map((cartItem) => {
    const item = dbItemMap.get(cartItem.menu_item_id)!;
    const modifiersTotal = (cartItem.modifier_ids || []).reduce((sum, modId) => {
      const mod = dbModifiersMap.get(modId);
      return sum + (mod?.extra_price || 0);
    }, 0);

    return {
      price: Number(item.price),
      qty: cartItem.qty,
      modifiersPrice: modifiersTotal,
    };
  });

  const billBreakdown = calculateBill({
    items: calculationItems,
    gstEnabled: restaurant.gst_enabled,
    gstRate: Number(restaurant.gst_rate),
    pricesIncludeGst: restaurant.prices_include_gst,
  });

  // 8. Generate sequential daily order number
  const { data: orderNoRes, error: orderNoError } = await supabase.rpc(
    "next_daily_order_no",
    { p_restaurant_id: restaurant.id }
  );

  const orderNo = orderNoRes || Math.floor(1000 + Math.random() * 9000).toString();

  const initialStatus =
    restaurant.order_acceptance_mode === "auto" ? "preparing" : "pending";

  // 9. Insert Order
  const { data: order, error: insertError } = await supabase
    .from("orders")
    .insert({
      restaurant_id: restaurant.id,
      table_id,
      order_no: orderNo,
      source: "qr",
      status: initialStatus,
      customer_name: customer_name?.trim() || null,
      customer_phone: customer_phone?.trim() || null,
      note: note?.trim() || null,
      subtotal: billBreakdown.taxableSubtotal,
      tax_total: billBreakdown.taxTotal,
      discount_total: billBreakdown.discountAmount,
      round_off: billBreakdown.roundOff,
      grand_total: billBreakdown.grandTotal,
      payment_status: "unpaid",
      accepted_at: initialStatus === "preparing" ? new Date().toISOString() : null,
    })
    .select("id, order_no")
    .single();

  if (insertError || !order) {
    return { success: false, error: insertError?.message || "Failed to place order." };
  }

  // 10. Insert Order Items with exact snapshots
  const orderItemRows = items.map((cartItem) => {
    const item = dbItemMap.get(cartItem.menu_item_id)!;
    const itemModifiers = (cartItem.modifier_ids || []).map((modId) => {
      const mod = dbModifiersMap.get(modId);
      return {
        group_name: mod?.group_name || "Customization",
        name: mod?.name || "Option",
        extra_price: mod?.extra_price || 0,
      };
    });

    return {
      order_id: order.id,
      menu_item_id: item.id,
      name_snapshot: item.name,
      price_snapshot: Number(item.price),
      qty: cartItem.qty,
      modifiers_snapshot: itemModifiers,
      item_note: cartItem.item_note || null,
      status: "pending",
    };
  });

  await supabase.from("order_items").insert(orderItemRows);

  // 11. Customer CRM record (if phone provided)
  if (customer_phone && customer_phone.trim().length >= 10) {
    const cleanPhone = customer_phone.trim();
    const { data: existingCustomer } = await supabase
      .from("customers")
      .select("id, visits, total_spent")
      .eq("restaurant_id", restaurant.id)
      .eq("phone", cleanPhone)
      .maybeSingle();

    if (existingCustomer) {
      await supabase
        .from("customers")
        .update({
          name: customer_name?.trim() || undefined,
          visits: existingCustomer.visits + 1,
          total_spent: existingCustomer.total_spent + billBreakdown.grandTotal,
          last_visit: new Date().toISOString(),
        })
        .eq("id", existingCustomer.id);
    } else {
      await supabase.from("customers").insert({
        restaurant_id: restaurant.id,
        phone: cleanPhone,
        name: customer_name?.trim() || null,
        visits: 1,
        total_spent: billBreakdown.grandTotal,
        last_visit: new Date().toISOString(),
      });
    }
  }

  revalidatePath(`/${restaurantSlug}/dashboard`);
  return { success: true, data: { orderId: order.id, orderNo: order.order_no } };
}

/**
 * Updates an order's status on the dashboard (Accept, Reject, Advance).
 */
export async function updateOrderStatusAction(
  restaurantSlug: string,
  input: UpdateOrderStatusInput
): Promise<ActionResult> {
  const parsed = UpdateOrderStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const { order_id, status, rejection_reason } = parsed.data;
  const supabase = createAdminClient();

  const updateData: Record<string, any> = { status };

  if (status === "accepted" || status === "preparing") {
    updateData.accepted_at = new Date().toISOString();
  } else if (status === "completed") {
    updateData.completed_at = new Date().toISOString();
  } else if (status === "cancelled" && rejection_reason) {
    updateData.note = `Rejected: ${rejection_reason}`;
  }

  const { error } = await supabase
    .from("orders")
    .update(updateData)
    .eq("id", order_id);

  if (error) {
    return { success: false, error: error.message };
  }

  // Audit log cancellation
  if (status === "cancelled") {
    await logAuditEvent({
      action: "order.cancelled",
      entity: "order",
      entityId: order_id,
      meta: { rejection_reason: rejection_reason || "None specified" },
    });
  }

  revalidatePath(`/${restaurantSlug}/dashboard`);
  return { success: true };
}

/**
 * Dispatches a waiter call or bill request from the customer QR page.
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
    .select("id")
    .eq("slug", restaurantSlug)
    .single();

  if (!restaurant) {
    return { success: false, error: "Restaurant not found" };
  }

  const { error } = await supabase.from("call_waiter_requests").insert({
    restaurant_id: restaurant.id,
    table_id: parsed.data.table_id,
    type: parsed.data.type,
    status: "pending",
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard`);
  return { success: true };
}

/**
 * Resolves a waiter call request from the dashboard.
 */
export async function resolveWaiterCallAction(
  restaurantSlug: string,
  requestId: string
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("call_waiter_requests")
    .update({ status: "resolved" })
    .eq("id", requestId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard`);
  return { success: true };
}
