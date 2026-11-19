import { z } from "zod";

const PostgresUUID = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Invalid UUID format"
  );

export const CreateInventoryItemSchema = z.object({
  name: z.string().min(2, "Item name must be at least 2 characters").max(100),
  unit: z.string().min(1, "Unit required (e.g. kg, L, pcs)").max(20),
  current_qty: z.coerce.number().min(0, "Quantity cannot be negative").default(0),
  low_stock_threshold: z.coerce.number().min(0, "Threshold cannot be negative").default(5),
  cost_per_unit: z.coerce.number().min(0, "Cost cannot be negative").default(0),
});

export const UpdateInventoryItemSchema = z.object({
  id: PostgresUUID,
  name: z.string().min(2, "Item name must be at least 2 characters").max(100),
  unit: z.string().min(1, "Unit required").max(20),
  low_stock_threshold: z.coerce.number().min(0).default(5),
  cost_per_unit: z.coerce.number().min(0).default(0),
});

export const RecordStockMovementSchema = z.object({
  inventory_item_id: PostgresUUID,
  type: z.enum(["purchase", "wastage", "adjustment"]),
  qty: z.coerce.number().positive("Quantity must be greater than 0"),
  note: z.string().max(200, "Note too long").optional().or(z.literal("")),
});

export type CreateInventoryItemInput = z.infer<typeof CreateInventoryItemSchema>;
export type UpdateInventoryItemInput = z.infer<typeof UpdateInventoryItemSchema>;
export type RecordStockMovementInput = z.infer<typeof RecordStockMovementSchema>;
