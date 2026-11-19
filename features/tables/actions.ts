"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { withRestaurantAuth } from "@/lib/auth";
import type { ActionResult } from "@/lib/auth";
import { TableSchema, type TableInput } from "./validations";

/**
 * Creates a new dining table for a restaurant.
 * Role required: owner, manager
 */
export async function createTableAction(
  arg1: string,
  arg2: string | TableInput,
  arg3?: TableInput
): Promise<ActionResult<{ id: string }>> {
  const restaurantSlug = typeof arg2 === "string" ? arg2 : arg1;
  const input = typeof arg2 === "string" ? arg3! : (arg2 as TableInput);

  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = TableSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { label, slug, seats, section, is_active } = parsed.data;

    // Check unique slug per restaurant
    const { data: existing } = await supabase
      .from("dining_tables")
      .select("id")
      .eq("restaurant_id", restaurant.id)
      .eq("slug", slug)
      .is("deleted_at", null)
      .maybeSingle();

    if (existing) {
      return { success: false, error: `Table slug '${slug}' already exists for this restaurant.` };
    }

    const { data: newTable, error } = await supabase
      .from("dining_tables")
      .insert({
        restaurant_id: restaurant.id,
        label,
        slug,
        seats,
        section: section || null,
        is_active,
      })
      .select("id")
      .single();

    if (error || !newTable) {
      return { success: false, error: error?.message || "Failed to create table" };
    }

    revalidatePath(`/${restaurantSlug}/dashboard/qr`);
    revalidatePath(`/${restaurantSlug}/dashboard/tables`);
    revalidateTag(`tables-${restaurant.id}`, { expire: 0 });
    return { success: true, data: { id: newTable.id } };
  });
}

/**
 * Updates an existing dining table.
 * Role required: owner, manager
 */
export async function updateTableAction(
  tableId: string,
  restaurantSlug: string,
  input: TableInput
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const parsed = TableSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
    }

    const { label, slug, seats, section, is_active } = parsed.data;

    // Ensure table belongs to this restaurant
    const { error } = await supabase
      .from("dining_tables")
      .update({
        label,
        slug,
        seats,
        section: section || null,
        is_active,
      })
      .eq("id", tableId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${restaurantSlug}/dashboard/qr`);
    revalidatePath(`/${restaurantSlug}/dashboard/tables`);
    revalidateTag(`tables-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Soft-deletes a dining table.
 * Role required: owner, manager
 */
export async function deleteTableAction(
  tableId: string,
  restaurantSlug: string
): Promise<ActionResult> {
  return withRestaurantAuth(restaurantSlug, ["owner", "manager"], async ({ restaurant, supabase }) => {
    const { error } = await supabase
      .from("dining_tables")
      .update({ deleted_at: new Date().toISOString() })
      .eq("id", tableId)
      .eq("restaurant_id", restaurant.id);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath(`/${restaurantSlug}/dashboard/qr`);
    revalidatePath(`/${restaurantSlug}/dashboard/tables`);
    revalidateTag(`tables-${restaurant.id}`, { expire: 0 });
    return { success: true };
  });
}

/**
 * Toggles a dining table's active state.
 * Role required: owner, manager, cashier
 */
export async function toggleTableActiveAction(
  tableId: string,
  restaurantSlug: string,
  isActive: boolean
): Promise<ActionResult> {
  return withRestaurantAuth(
    restaurantSlug,
    ["owner", "manager", "cashier"],
    async ({ restaurant, supabase }) => {
      const { error } = await supabase
        .from("dining_tables")
        .update({ is_active: isActive })
        .eq("id", tableId)
        .eq("restaurant_id", restaurant.id);

      if (error) {
        return { success: false, error: error.message };
      }

      revalidatePath(`/${restaurantSlug}/dashboard/qr`);
      revalidatePath(`/${restaurantSlug}/dashboard/tables`);
      revalidateTag(`tables-${restaurant.id}`, { expire: 0 });
      return { success: true };
    }
  );
}
