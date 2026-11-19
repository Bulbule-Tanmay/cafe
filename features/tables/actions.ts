"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { TableSchema, TableInput } from "./validations";

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export async function createTableAction(
  restaurantId: string,
  restaurantSlug: string,
  input: TableInput
): Promise<ActionResult<{ id: string }>> {
  const parsed = TableSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { label, slug, seats, section, is_active } = parsed.data;

  // Check unique slug per restaurant
  const { data: existing } = await supabase
    .from("dining_tables")
    .select("id")
    .eq("restaurant_id", restaurantId)
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle();

  if (existing) {
    return { success: false, error: `Table slug '${slug}' already exists for this restaurant.` };
  }

  const { data: newTable, error } = await supabase
    .from("dining_tables")
    .insert({
      restaurant_id: restaurantId,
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
  return { success: true, data: { id: newTable.id } };
}

export async function updateTableAction(
  tableId: string,
  restaurantSlug: string,
  input: TableInput
): Promise<ActionResult> {
  const parsed = TableSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message || "Validation failed" };
  }

  const supabase = createAdminClient();
  const { label, slug, seats, section, is_active } = parsed.data;

  const { error } = await supabase
    .from("dining_tables")
    .update({
      label,
      slug,
      seats,
      section: section || null,
      is_active,
    })
    .eq("id", tableId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard/qr`);
  revalidatePath(`/${restaurantSlug}/dashboard/tables`);
  return { success: true };
}

export async function deleteTableAction(
  tableId: string,
  restaurantSlug: string
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("dining_tables")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", tableId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard/qr`);
  revalidatePath(`/${restaurantSlug}/dashboard/tables`);
  return { success: true };
}

export async function toggleTableActiveAction(
  tableId: string,
  restaurantSlug: string,
  isActive: boolean
): Promise<ActionResult> {
  const supabase = createAdminClient();
  const { error } = await supabase
    .from("dining_tables")
    .update({ is_active: isActive })
    .eq("id", tableId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/${restaurantSlug}/dashboard/qr`);
  revalidatePath(`/${restaurantSlug}/dashboard/tables`);
  return { success: true };
}
