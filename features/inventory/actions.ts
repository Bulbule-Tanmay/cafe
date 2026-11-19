"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CreateInventoryItemSchema,
  UpdateInventoryItemSchema,
  RecordStockMovementSchema,
  CreateInventoryItemInput,
  UpdateInventoryItemInput,
  RecordStockMovementInput,
} from "./validations";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Creates a new raw material / inventory item.
 */
export async function createInventoryItemAction(
  restaurantSlug: string,
  input: CreateInventoryItemInput
): Promise<ActionResult> {
  const parsed = CreateInventoryItemSchema.safeParse(input);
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
    return { success: false, error: "Restaurant not found." };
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
}

/**
 * Updates an inventory item's details and low-stock threshold.
 */
export async function updateInventoryItemAction(
  restaurantSlug: string,
  input: UpdateInventoryItemInput
): Promise<ActionResult> {
  const parsed = UpdateInventoryItemSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("inventory_items")
    .update({
      name: parsed.data.name.trim(),
      unit: parsed.data.unit.trim().toLowerCase(),
      low_stock_threshold: parsed.data.low_stock_threshold,
      cost_per_unit: parsed.data.cost_per_unit,
    })
    .eq("id", parsed.data.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
  return { success: true };
}

/**
 * Records a stock movement (Purchase, Wastage, Adjustment) and updates item quantity.
 */
export async function recordStockMovementAction(
  restaurantSlug: string,
  input: RecordStockMovementInput
): Promise<ActionResult> {
  const parsed = RecordStockMovementSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const { inventory_item_id, type, qty, note } = parsed.data;
  const supabase = createAdminClient();

  // Fetch current item
  const { data: item, error: fetchError } = await supabase
    .from("inventory_items")
    .select("id, restaurant_id, current_qty")
    .eq("id", inventory_item_id)
    .single();

  if (fetchError || !item) {
    return { success: false, error: "Inventory item not found." };
  }

  // Calculate change
  let qtyChange = qty;
  if (type === "wastage") {
    qtyChange = -qty;
  }

  const newQty = Math.max(Number(item.current_qty) + qtyChange, 0);

  // Update item
  const { error: updateError } = await supabase
    .from("inventory_items")
    .update({ current_qty: newQty })
    .eq("id", item.id);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  // Insert movement record
  await supabase.from("stock_movements").insert({
    restaurant_id: item.restaurant_id,
    inventory_item_id: item.id,
    type,
    qty_change: qtyChange,
    note: note?.trim() || null,
  });

  revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
  return { success: true };
}

/**
 * Deletes an inventory item.
 */
export async function deleteInventoryItemAction(
  restaurantSlug: string,
  itemId: string
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("inventory_items").delete().eq("id", itemId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard/inventory`);
  return { success: true };
}
