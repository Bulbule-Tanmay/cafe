"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CategorySchema,
  MenuItemSchema,
  ModifierGroupSchema,
  BulkPriceUpdateSchema,
  CategoryInput,
  MenuItemInput,
  ModifierGroupInput,
  BulkPriceUpdateInput,
} from "./validations";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// ==========================================
// CATEGORY ACTIONS
// ==========================================

export async function createCategoryAction(
  restaurantId: string,
  slug: string,
  input: CategoryInput
): Promise<ActionResult> {
  const parsed = CategorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { error } = await supabase.from("categories").insert({
    restaurant_id: restaurantId,
    name: parsed.data.name,
    sort_order: parsed.data.sort_order,
    is_active: parsed.data.is_active,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

export async function updateCategoryAction(
  categoryId: string,
  slug: string,
  input: CategoryInput
): Promise<ActionResult> {
  const parsed = CategorySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("categories")
    .update({
      name: parsed.data.name,
      sort_order: parsed.data.sort_order,
      is_active: parsed.data.is_active,
    })
    .eq("id", categoryId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

export async function deleteCategoryAction(
  categoryId: string,
  slug: string
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("categories").delete().eq("id", categoryId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

// ==========================================
// MENU ITEM ACTIONS
// ==========================================

export async function createMenuItemAction(
  restaurantId: string,
  slug: string,
  input: MenuItemInput
): Promise<ActionResult> {
  const parsed = MenuItemSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { modifier_group_ids, ...itemData } = parsed.data;

  // 1. Insert Menu Item
  const { data: newItem, error } = await supabase
    .from("menu_items")
    .insert({
      restaurant_id: restaurantId,
      category_id: itemData.category_id,
      name: itemData.name,
      description: itemData.description || null,
      price: itemData.price,
      image_url: itemData.image_url || null,
      is_veg: itemData.is_veg,
      is_available: itemData.is_available,
      is_bestseller: itemData.is_bestseller,
      prep_time_min: itemData.prep_time_min || null,
      sort_order: itemData.sort_order,
    })
    .select("id")
    .single();

  if (error || !newItem) {
    return { success: false, error: error?.message || "Failed to create menu item" };
  }

  // 2. Link modifier groups if any
  if (modifier_group_ids && modifier_group_ids.length > 0) {
    const links = modifier_group_ids.map((groupId) => ({
      item_id: newItem.id,
      group_id: groupId,
    }));
    await supabase.from("menu_item_modifier_groups").insert(links);
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

export async function updateMenuItemAction(
  itemId: string,
  slug: string,
  input: MenuItemInput
): Promise<ActionResult> {
  const parsed = MenuItemSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { modifier_group_ids, ...itemData } = parsed.data;

  // 1. Update Menu Item
  const { error } = await supabase
    .from("menu_items")
    .update({
      category_id: itemData.category_id,
      name: itemData.name,
      description: itemData.description || null,
      price: itemData.price,
      image_url: itemData.image_url || null,
      is_veg: itemData.is_veg,
      is_available: itemData.is_available,
      is_bestseller: itemData.is_bestseller,
      prep_time_min: itemData.prep_time_min || null,
      sort_order: itemData.sort_order,
    })
    .eq("id", itemId);

  if (error) {
    return { success: false, error: error.message };
  }

  // 2. Refresh modifier groups links
  await supabase.from("menu_item_modifier_groups").delete().eq("item_id", itemId);

  if (modifier_group_ids && modifier_group_ids.length > 0) {
    const links = modifier_group_ids.map((groupId) => ({
      item_id: itemId,
      group_id: groupId,
    }));
    await supabase.from("menu_item_modifier_groups").insert(links);
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

/**
 * Soft deletes a menu item so past orders and bills preserve their integrity.
 */
export async function deleteMenuItemAction(itemId: string, slug: string): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("menu_items")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", itemId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

/**
 * Instant availability toggle ("86 it" in one click)
 */
export async function toggleItemAvailabilityAction(
  itemId: string,
  slug: string,
  isAvailable: boolean
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("menu_items")
    .update({ is_available: isAvailable })
    .eq("id", itemId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}

// ==========================================
// MODIFIER GROUP ACTIONS
// ==========================================

export async function createModifierGroupAction(
  restaurantId: string,
  slug: string,
  input: ModifierGroupInput
): Promise<ActionResult> {
  const parsed = ModifierGroupSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { modifiers, ...groupData } = parsed.data;

  // 1. Insert modifier group
  const { data: newGroup, error } = await supabase
    .from("modifier_groups")
    .insert({
      restaurant_id: restaurantId,
      name: groupData.name,
      required: groupData.required,
      min_select: groupData.min_select,
      max_select: groupData.max_select,
    })
    .select("id")
    .single();

  if (error || !newGroup) {
    return { success: false, error: error?.message || "Failed to create modifier group" };
  }

  // 2. Insert modifier choices
  if (modifiers && modifiers.length > 0) {
    const modifierRows = modifiers.map((m) => ({
      group_id: newGroup.id,
      name: m.name,
      extra_price: m.extra_price,
    }));
    await supabase.from("modifiers").insert(modifierRows);
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  return { success: true };
}

export async function deleteModifierGroupAction(
  groupId: string,
  slug: string
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase.from("modifier_groups").delete().eq("id", groupId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  return { success: true };
}

// ==========================================
// BULK PRICE UPDATE ACTION
// ==========================================

export async function bulkUpdatePricesAction(
  slug: string,
  input: BulkPriceUpdateInput
): Promise<ActionResult> {
  const parsed = BulkPriceUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();

  for (const item of parsed.data.items) {
    await supabase.from("menu_items").update({ price: item.price }).eq("id", item.id);
  }

  revalidatePath(`/${slug}/dashboard/menu`);
  revalidatePath(`/${slug}`);
  return { success: true };
}
