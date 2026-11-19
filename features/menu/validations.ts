import { z } from "zod";

const PostgresUUID = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Invalid UUID format"
  );

export const CategorySchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters").max(50),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const MenuItemSchema = z.object({
  name: z.string().min(2, "Item name must be at least 2 characters").max(100),
  category_id: PostgresUUID,
  description: z.string().max(500).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Price must be non-negative"),
  image_url: z.string().url("Must be a valid URL").optional().or(z.literal("")).nullable(),
  is_veg: z.boolean().default(true),
  is_available: z.boolean().default(true),
  is_bestseller: z.boolean().default(false),
  prep_time_min: z.coerce.number().int().min(0).max(180).optional().nullable(),
  sort_order: z.coerce.number().int().default(0),
  modifier_group_ids: z.array(PostgresUUID).default([]),
});

export const ModifierSchema = z.object({
  name: z.string().min(1, "Modifier name is required").max(50),
  extra_price: z.coerce.number().min(0, "Extra price cannot be negative").default(0),
});

export const ModifierGroupSchema = z.object({
  name: z.string().min(2, "Group name must be at least 2 characters").max(50),
  required: z.boolean().default(false),
  min_select: z.coerce.number().int().min(0).default(0),
  max_select: z.coerce.number().int().min(1).default(1),
  modifiers: z.array(ModifierSchema).default([]),
});

export const BulkPriceUpdateSchema = z.object({
  items: z.array(
    z.object({
      id: PostgresUUID,
      price: z.coerce.number().min(0),
    })
  ),
});

export type CategoryInput = z.infer<typeof CategorySchema>;
export type MenuItemInput = z.infer<typeof MenuItemSchema>;
export type ModifierInput = z.infer<typeof ModifierSchema>;
export type ModifierGroupInput = z.infer<typeof ModifierGroupSchema>;
export type BulkPriceUpdateInput = z.infer<typeof BulkPriceUpdateSchema>;
