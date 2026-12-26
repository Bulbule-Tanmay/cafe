"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { withRestaurantAuth, getRestaurantEntitlement } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { logAuditEvent } from "@/lib/audit";
import { getRestaurantMenu } from "@/features/menu/queries";
import type { MenuItem } from "@/features/menu/types";
import { OrderItemInputSchema } from "./validations";

const Id = z.guid();
const ItemsSchema = z.array(OrderItemInputSchema).min(1, "Choose at least one item").max(40);

export type AddItemsInput = z.input<typeof ItemsSchema>;

function revalidateOrderPages(slug: string) {
  revalidatePath(`/${slug}/dashboard`);
  revalidatePath(`/${slug}/dashboard/billing`);
}

/** Public: the available menu, for the "add items" picker. */
export async function getAddItemsMenuAction(slug: string): Promise<ActionResult<MenuItem[]>> {
  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (!restaurant) return { success: false, error: "Restaurant not found." };

  const menu = await getRestaurantMenu(restaurant.id);
  return { success: true, data: menu.items.filter((i) => i.is_available) };
}

/** Public: a diner adds food to their own order, identified by its private token. */
export async function addItemsByCustomerAction(
  slug: string,
  input: { public_token: string; request_id: string; items: AddItemsInput }
): Promise<ActionResult> {
  const token = Id.safeParse(input.public_token);
  const requestId = Id.safeParse(input.request_id);
  const items = ItemsSchema.safeParse(input.items);
  if (!token.success || !requestId.success || !items.success) {
    return { success: false, error: items.error?.issues[0]?.message || "Invalid request." };
  }

  const supabase = createAdminClient();
  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, plan_status")
    .eq("slug", slug)
    .maybeSingle();

  if (!restaurant) return { success: false, error: "Restaurant not found." };
  if (!getRestaurantEntitlement(restaurant.plan_status).canOrderViaQR) {
    return { success: false, error: "Online ordering is paused. Please ask the staff." };
  }

  const { data: order } = await supabase
    .from("orders")
    .select("id")
    .eq("public_token", token.data)
    .eq("restaurant_id", restaurant.id)
    .maybeSingle();

  if (!order) return { success: false, error: "Order not found." };

  const { error } = await supabase.rpc("add_order_items", {
    p_restaurant_id: restaurant.id,
    p_order_id: order.id,
    p_items: items.data,
    p_request_id: requestId.data,
    p_by_customer: true,
  });

  if (error) return { success: false, error: error.message };

  revalidateOrderPages(slug);
  return { success: true };
}

/** Staff: add food when a customer asks in person. Any staff role. */
export async function addItemsByStaffAction(
  slug: string,
  input: { order_id: string; request_id: string; items: AddItemsInput }
): Promise<ActionResult> {
  return withRestaurantAuth(
    slug,
    ["owner", "manager", "cashier", "waiter"],
    async ({ restaurant, user }) => {
      const orderId = Id.safeParse(input.order_id);
      const requestId = Id.safeParse(input.request_id);
      const items = ItemsSchema.safeParse(input.items);
      if (!orderId.success || !requestId.success || !items.success) {
        return { success: false, error: items.error?.issues[0]?.message || "Invalid request." };
      }

      // The function is service-role only; restaurant.id comes from the auth check above.
      const { error } = await createAdminClient().rpc("add_order_items", {
        p_restaurant_id: restaurant.id,
        p_order_id: orderId.data,
        p_items: items.data,
        p_request_id: requestId.data,
        p_by_customer: false,
      });

      if (error) return { success: false, error: error.message };

      await logAuditEvent({
        restaurantId: restaurant.id,
        userId: user.id,
        action: "order.items_added",
        entity: "order",
        entityId: orderId.data,
        meta: { items: items.data.map((i) => ({ menu_item_id: i.menu_item_id, qty: i.qty })) },
      });

      revalidateOrderPages(slug);
      return { success: true };
    }
  );
}

/** Staff: take one wrong item off an unpaid order. Owner and manager only. */
export async function removeOrderItemAction(slug: string, orderItemId: string): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, user }) => {
    const itemId = Id.safeParse(orderItemId);
    if (!itemId.success) return { success: false, error: "Invalid request." };

    const { data, error } = await createAdminClient().rpc("remove_order_item", {
      p_restaurant_id: restaurant.id,
      p_order_item_id: itemId.data,
    });

    if (error || !data) return { success: false, error: error?.message || "Failed to remove item." };

    await logAuditEvent({
      restaurantId: restaurant.id,
      userId: user.id,
      action: "order.item_removed",
      entity: "order",
      entityId: data.order_id,
      meta: { item_name: data.item_name },
    });

    revalidateOrderPages(slug);
    return { success: true };
  });
}
