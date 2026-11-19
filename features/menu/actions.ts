"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { withRestaurantAuth } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import {
  CategorySchema,
  MenuItemSchema,
  ModifierGroupSchema,
  BulkPriceUpdateSchema,
  validateBulkImportPayload,
  type CategoryInput,
  type MenuItemInput,
  type ModifierGroupInput,
  type BulkPriceUpdateInput,
  type BulkImportPayload,
} from "./validations";

// ==========================================
// CATEGORY ACTIONS
// ==========================================

export async function createCategoryAction(
  arg1: string,
  arg2: string | CategoryInput,
  arg3?: CategoryInput
): Promise<ActionResult<{ id: string }>> {
  const slug = typeof arg2 === "string" ? arg2 : arg1;
  const input = typeof arg2 === "string" ? arg3! : (arg2 as CategoryInput);

  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = CategorySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { data: newCat, error } = await supabase
      .from("categories")
      .insert({
        restaurant_id: restaurant.id,
        name: parsed.data.name,
        sort_order: parsed.data.sort_order,
        is_active: parsed.data.is_active,
      })
      .select("id")
      .single();

    if (error || !newCat) {
      return { success: false, error: error?.message || "Failed to create category" };
    }

    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true, data: { id: newCat.id } };
  });
}

export async function updateCategoryAction(
  categoryId: string,
  slug: string,
  input: CategoryInput
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = CategorySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { error } = await supabase
      .from("categories")
      .update({
        name: parsed.data.name,
        sort_order: parsed.data.sort_order,
        is_active: parsed.data.is_active,
      })
      .eq("id", categoryId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

export async function deleteCategoryAction(
  categoryId: string,
  slug: string
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", categoryId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

// ==========================================
// MENU ITEM ACTIONS
// ==========================================

export async function createMenuItemAction(
  arg1: string,
  arg2: string | MenuItemInput,
  arg3?: MenuItemInput
): Promise<ActionResult<{ id: string }>> {
  const slug = typeof arg2 === "string" ? arg2 : arg1;
  const input = typeof arg2 === "string" ? arg3! : (arg2 as MenuItemInput);

  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = MenuItemSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { modifier_group_ids, ...itemData } = parsed.data;

    // 1. Insert Menu Item
    const { data: newItem, error } = await supabase
      .from("menu_items")
      .insert({
        restaurant_id: restaurant.id,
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
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true, data: { id: newItem.id } };
  });
}

export async function updateMenuItemAction(
  itemId: string,
  slug: string,
  input: MenuItemInput
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = MenuItemSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { modifier_group_ids, ...itemData } = parsed.data;

    // 1. Update Menu Item ensuring restaurant ownership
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
      .eq("id", itemId)
      .eq("restaurant_id", restaurant.id);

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
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Soft deletes a menu item so past orders and bills preserve their integrity.
 */
export async function deleteMenuItemAction(itemId: string, slug: string): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const { error } = await supabase
      .from("menu_items")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", itemId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Instant availability toggle ("86 it" in one click)
 * Accessible by owner, manager, and cashier.
 */
export async function toggleItemAvailabilityAction(
  itemId: string,
  slug: string,
  isAvailable: boolean
): Promise<ActionResult> {
  return withRestaurantAuth(
    slug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, supabase }) => {
      const { error } = await supabase
        .from("menu_items")
        .update({ is_available: isAvailable })
        .eq("id", itemId)
        .eq("restaurant_id", restaurant.id);

      if (error) {
        return { success: false, error: error.message };
      }

      revalidatePath(`/${slug}/dashboard/menu`);
      revalidatePath(`/${slug}`);
      revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
      return { success: true };
    }
  );
}

// ==========================================
// MODIFIER GROUP ACTIONS
// ==========================================

export async function createModifierGroupAction(
  arg1: string,
  arg2: string | ModifierGroupInput,
  arg3?: ModifierGroupInput
): Promise<ActionResult<{ id: string }>> {
  const slug = typeof arg2 === "string" ? arg2 : arg1;
  const input = typeof arg2 === "string" ? arg3! : (arg2 as ModifierGroupInput);

  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = ModifierGroupSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { modifiers, ...groupData } = parsed.data;

    // 1. Insert modifier group
    const { data: newGroup, error } = await supabase
      .from("modifier_groups")
      .insert({
        restaurant_id: restaurant.id,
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
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true, data: { id: newGroup.id } };
  });
}

export async function deleteModifierGroupAction(
  groupId: string,
  slug: string
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const { error } = await supabase
      .from("modifier_groups")
      .delete()
      .eq("id", groupId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

// ==========================================
// BULK PRICE UPDATE ACTION
// ==========================================

export async function bulkUpdatePricesAction(
  slug: string,
  input: BulkPriceUpdateInput
): Promise<ActionResult> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = BulkPriceUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    for (const item of parsed.data.items) {
      await supabase
        .from("menu_items")
        .update({ price: item.price })
        .eq("id", item.id)
        .eq("restaurant_id", restaurant.id);
    }

    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

// ==========================================
// IMAGE UPLOAD ACTION (SUPABASE STORAGE)
// ==========================================

export async function uploadMenuItemImageAction(
  slug: string,
  formData: FormData
): Promise<ActionResult<{ publicUrl: string }>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No image file provided." };
    }

    // Size limit: 3 MB
    if (file.size > 3 * 1024 * 1024) {
      return { success: false, error: "Image file exceeds maximum 3 MB limit." };
    }

    // MIME type check
    const allowedTypes = ["image/webp", "image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: "Invalid image format. Supported: WebP, JPEG, PNG." };
    }

    const filename = `${restaurant.id}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.webp`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from("menu-images")
      .upload(filename, buffer, {
        contentType: file.type || "image/webp",
        upsert: true,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return { success: false, error: uploadError.message };
    }

    const { data: publicUrlData } = supabase.storage
      .from("menu-images")
      .getPublicUrl(filename);

    return {
      success: true,
      data: { publicUrl: publicUrlData.publicUrl },
    };
  });
}

// ==========================================
// BULK MENU IMPORT ACTION
// ==========================================

export interface BulkImportResult {
  categories_created: number;
  items_created: number;
  items_updated: number;
  items_skipped: number;
}

export async function bulkImportMenuAction(
  slug: string,
  payload: BulkImportPayload
): Promise<ActionResult<BulkImportResult>> {
  return withRestaurantAuth(slug, ["owner", "manager"], async ({ restaurant, user, supabase }) => {
    // 1. Validate payload with row-level error reporting
    const validation = validateBulkImportPayload(payload);
    if (!validation.isValid) {
      const topError = validation.errors[0]?.message || "Bulk import validation failed.";
      return { success: false, error: topError };
    }

    // 2. Call atomic Postgres RPC
    const { data, error } = await supabase.rpc("bulk_import_menu", {
      p_restaurant_id: restaurant.id,
      p_user_id: user.id,
      p_mode: payload.mode || "add_only_new",
      p_payload: validation.parsed || payload,
    });

    if (error || !data) {
      return {
        success: false,
        error: error?.message || "Failed to execute atomic menu import.",
      };
    }

    // 3. Invalidate menu caches and paths
    revalidatePath(`/${slug}/dashboard/menu`);
    revalidatePath(`/${slug}`);
    revalidateTag(`menu-${restaurant.id}`, { expire: 0 });

    return {
      success: true,
      data: {
        categories_created: Number(data.categories_created || 0),
        items_created: Number(data.items_created || 0),
        items_updated: Number(data.items_updated || 0),
        items_skipped: Number(data.items_skipped || 0),
      },
    };
  });
}

