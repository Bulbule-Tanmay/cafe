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

// ==========================================
// BULK MENU IMPORT SCHEMAS
// ==========================================

export const BulkImportOptionSchema = z.object({
  name: z.string().min(1, "Option name is required").max(60),
  price_delta: z.coerce.number().min(0, "Price delta cannot be negative").default(0),
});

export const BulkImportModifierGroupSchema = z.object({
  name: z.string().min(1, "Modifier group name is required").max(60),
  required: z.boolean().default(false),
  min: z.coerce.number().int().min(0).default(0),
  max: z.coerce.number().int().min(1).default(1),
  options: z.array(BulkImportOptionSchema).default([]),
});

export const BulkImportItemSchema = z.object({
  name: z.string().min(1, "Item name is required").max(120),
  description: z.string().max(500, "Description cannot exceed 500 characters").nullable().optional(),
  price: z.coerce.number().min(0, "Price must be a non-negative number"),
  is_veg: z.boolean().default(true),
  modifier_groups: z.array(BulkImportModifierGroupSchema).default([]),
});

export const BulkImportCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(60),
  items: z.array(BulkImportItemSchema).min(1, "Category must contain at least 1 item"),
});

export const BulkImportModeSchema = z.enum(["add_only_new", "update_prices", "skip"]);
export type BulkImportMode = z.infer<typeof BulkImportModeSchema>;

export const BulkImportPayloadSchema = z.object({
  mode: BulkImportModeSchema.default("add_only_new"),
  categories: z.array(BulkImportCategorySchema).min(1, "Menu must contain at least one category"),
});

export type CategoryInput = z.infer<typeof CategorySchema>;
export type MenuItemInput = z.infer<typeof MenuItemSchema>;
export type ModifierInput = z.infer<typeof ModifierSchema>;
export type ModifierGroupInput = z.infer<typeof ModifierGroupSchema>;
export type BulkPriceUpdateInput = z.infer<typeof BulkPriceUpdateSchema>;

export type BulkImportItem = z.infer<typeof BulkImportItemSchema>;
export type BulkImportCategory = z.infer<typeof BulkImportCategorySchema>;
export type BulkImportPayload = z.infer<typeof BulkImportPayloadSchema>;

export interface BulkImportRowError {
  categoryIndex: number;
  itemIndex?: number;
  categoryName: string;
  itemName?: string;
  path: string;
  message: string;
}

/**
 * Validates a bulk menu payload with detailed row-level error reporting.
 */
export function validateBulkImportPayload(payload: unknown): {
  isValid: boolean;
  totalCategories: number;
  totalItems: number;
  errors: BulkImportRowError[];
  parsed?: BulkImportPayload;
} {
  const result = BulkImportPayloadSchema.safeParse(payload);
  if (result.success) {
    let totalItems = 0;
    for (const cat of result.data.categories) {
      totalItems += cat.items.length;
    }
    if (totalItems > 500) {
      return {
        isValid: false,
        totalCategories: result.data.categories.length,
        totalItems,
        errors: [
          {
            categoryIndex: 0,
            categoryName: "Menu",
            path: "categories",
            message: `Total items (${totalItems}) exceeds maximum limit of 500 items.`,
          },
        ],
      };
    }
    return {
      isValid: true,
      totalCategories: result.data.categories.length,
      totalItems,
      errors: [],
      parsed: result.data,
    };
  }

  // Map Zod issues to row-level friendly errors
  const errors: BulkImportRowError[] = [];
  const rawCategories = Array.isArray((payload as Record<string, unknown>)?.categories)
    ? ((payload as Record<string, unknown>).categories as unknown[])
    : [];

  for (const issue of result.error.issues) {
    const path = issue.path; // e.g. ["categories", 0, "items", 2, "price"]
    let catIdx = 0;
    let itemIdx: number | undefined;
    let catName = "Category";
    let itemName: string | undefined;

    if (path[0] === "categories" && typeof path[1] === "number") {
      catIdx = path[1];
      if (rawCategories[catIdx]) {
        catName = (rawCategories[catIdx] as Record<string, unknown>)?.name as string || `Category ${catIdx + 1}`;
      }
      if (path[2] === "items" && typeof path[3] === "number") {
        itemIdx = path[3];
        const rawItems = (rawCategories[catIdx] as Record<string, unknown>)?.items;
        if (Array.isArray(rawItems) && rawItems[itemIdx]) {
          itemName = (rawItems[itemIdx] as Record<string, unknown>)?.name as string || `Item ${itemIdx + 1}`;
        }
      }
    }

    let humanMessage = issue.message;

    if (itemIdx !== undefined && itemName) {
      humanMessage = `Category '${catName}' → Item ${itemIdx + 1} ('${itemName}'): ${issue.message}`;
    } else if (catIdx !== undefined) {
      humanMessage = `Category ${catIdx + 1} ('${catName}'): ${issue.message}`;
    }

    errors.push({
      categoryIndex: catIdx,
      itemIndex: itemIdx,
      categoryName: catName,
      itemName,
      path: path.join("."),
      message: humanMessage,
    });
  }

  const catCount = rawCategories.length;
  let itemCount = 0;
  for (const c of rawCategories) {
    if (c && typeof c === "object" && Array.isArray((c as Record<string, unknown>).items)) {
      itemCount += ((c as Record<string, unknown>).items as unknown[]).length;
    }
  }

  return {
    isValid: false,
    totalCategories: catCount,
    totalItems: itemCount,
    errors,
  };
}
