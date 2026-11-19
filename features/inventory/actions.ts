"use server";

import { revalidatePath } from "next/cache";
import { withRestaurantAuth } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import {
  CreateInventoryItemSchema,
  UpdateInventoryItemSchema,
  RecordStockMovementSchema,
  type CreateInventoryItemInput,
  type UpdateInventoryItemInput,
  type RecordStockMovementInput,
} from "./validations";

/**
 * Creates a new raw material / inventory item.
 * Role required: owner, manager
 */
export async function createInventoryItemAction(
  restaurantSlug: string,
  input: CreateInventoryItemInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = CreateInventoryItemSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { data: newItem, error } = await supabase
      .from("inventory_items")
      .insert({
        restaurant_id: restaurant.id,
        name: parsed.data.name.trim(),
        unit: parsed.data.unit.trim().toLowerCase(),
        current_qty: parsed.data.current_qty,
        low_stock_threshold: parsed.data.low_stock_threshold,
        cost_per_unit: parsed.data.cost_per_unit,
      })
      .select("id")
      .single();

    if (error || !newItem) {
      return { success: false, error: error?.message || "Failed to create item" };
    }

    // If initial stock provided, log initial stock movement
    if (parsed.data.current_qty > 0) {
      await supabase.from("stock_movements").insert({
        restaurant_id: restaurant.id,
        inventory_item_id: newItem.id,
        type: "purchase",
        qty_change: parsed.data.current_qty,
        note: "Initial opening stock",
      });
    }

    revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
    return { success: true };
  });
}

/**
 * Updates an inventory item's details and low-stock threshold.
 * Role required: owner, manager
 */
export async function updateInventoryItemAction(
  restaurantSlug: string,
  input: UpdateInventoryItemInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = UpdateInventoryItemSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { error } = await supabase
      .from("inventory_items")
      .update({
        name: parsed.data.name.trim(),
        unit: parsed.data.unit.trim().toLowerCase(),
        low_stock_threshold: parsed.data.low_stock_threshold,
        cost_per_unit: parsed.data.cost_per_unit,
      })
      .eq("id", parsed.data.id)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
    return { success: true };
  });
}

/**
 * Records a stock movement (Purchase, Wastage, Adjustment) and updates item quantity.
 * Role required: owner, manager
 */
export async function recordStockMovementAction(
  restaurantSlug: string,
  input: RecordStockMovementInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, user, supabase }) => {
    const parsed = RecordStockMovementSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { inventory_item_id, type, qty, note } = parsed.data;

    // Execute atomic movement with SELECT FOR UPDATE and accurate wastage clamping
    const { data: movementRes, error: rpcError } = await supabase.rpc(
      "record_stock_movement",
      {
        p_restaurant_id: restaurant.id,
        p_inventory_item_id: inventory_item_id,
        p_type: type,
        p_qty: qty,
        p_note: note?.trim() || null,
        p_user_id: user.id,
      }
    );

    if (rpcError) {
      return { success: false, error: rpcError.message };
    }

    revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
    return { success: true, data: movementRes };
  });
}

/**
 * Deletes an inventory item.
 * Role required: owner, manager
 */
export async function deleteInventoryItemAction(
  restaurantSlug: string,
  itemId: string
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const { error } = await supabase
      .from("inventory_items")
      .delete()
      .eq("id", itemId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
    return { success: true };
  });
}
