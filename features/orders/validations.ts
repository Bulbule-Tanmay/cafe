import { z } from "zod";

const PostgresUUID = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Invalid UUID format"
  );

export const OrderItemInputSchema = z.object({
  menu_item_id: PostgresUUID,
  qty: z.coerce.number().int().min(1, "Quantity must be at least 1").max(20, "Maximum 20 per item"),
  modifier_ids: z.array(PostgresUUID).default([]),
  item_note: z.string().max(100, "Item note too long").optional().or(z.literal("")),
});

export const PlaceOrderSchema = z
  .object({
    table_id: PostgresUUID.optional().nullable(),
    order_type: z.enum(["dine_in", "takeaway"]).default("dine_in"),
    customer_name: z.string().max(60).optional().or(z.literal("")),
    customer_phone: z
      .string()
      .max(15)
      .regex(/^[0-9+\s-]*$/, "Invalid phone format")
      .optional()
      .or(z.literal("")),
    note: z.string().max(300, "Order note too long").optional().or(z.literal("")),
    campaign_id: PostgresUUID.optional().nullable(),
    honeypot: z.string().max(0, "Bot detected").optional().or(z.literal("")),
    items: z.array(OrderItemInputSchema).min(1, "Order must contain at least 1 item").max(40),
  })
  .refine(
    (data) => {
      if (data.order_type === "dine_in" && !data.table_id) {
        return false;
      }
      return true;
    },
    {
      message: "Dining table is required for dine-in orders.",
      path: ["table_id"],
    }
  );

export const UpdateOrderStatusSchema = z.object({
  order_id: PostgresUUID,
  status: z.enum([
    "pending",
    "accepted",
    "preparing",
    "ready",
    "served",
    "completed",
    "cancelled",
  ]),
  rejection_reason: z.string().max(250).optional().or(z.literal("")),
});

export const CallWaiterSchema = z.object({
  table_id: PostgresUUID,
  type: z.enum(["call_waiter", "request_bill"]),
});

export type PlaceOrderInput = z.input<typeof PlaceOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;
export type CallWaiterInput = z.infer<typeof CallWaiterSchema>;
