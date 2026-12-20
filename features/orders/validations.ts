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
    turnstile_token: z.string().max(4096).optional().nullable(),
    idempotency_key: z.string().trim().min(8).max(128).optional().nullable(),
    lat: z.number().finite().min(-90, "Invalid latitude").max(90, "Invalid latitude").nullable().optional(),
    lng: z.number().finite().min(-180, "Invalid longitude").max(180, "Invalid longitude").nullable().optional(),
    accuracy_m: z.number().finite().min(0, "Invalid location accuracy").nullable().optional(),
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
  )
  .refine(
    (data) => {
      if (data.order_type === "takeaway") {
        const clean = (data.customer_phone || "").replace(/\D/g, "");
        if (clean.length < 10) {
          return false;
        }
      }
      return true;
    },
    {
      message: "A valid 10-digit mobile number is required for takeaway orders.",
      path: ["customer_phone"],
    }
  );

export const CancelTakeawayOrderSchema = z.object({
  public_token: PostgresUUID,
  reason: z.string().max(200).optional(),
});

export const MarkNoShowSchema = z.object({
  order_id: PostgresUUID,
  reason: z.string().max(200).optional(),
});

export const BlockCustomerSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Must be a valid 10-digit Indian mobile number"),
  reason: z.string().max(200).optional(),
});

export const DinerOtpSendSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Must be a valid 10-digit Indian mobile number"),
});

export const DinerOtpVerifySchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Must be a valid 10-digit Indian mobile number"),
  code: z
    .string()
    .trim()
    .length(6, "Verification code must be 6 digits"),
});

export const UpdateOrderStatusSchema = z.object({
  order_id: PostgresUUID,
  status: z.enum([
    "awaiting_confirmation",
    "pending_payment",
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
export type CancelTakeawayOrderInput = z.infer<typeof CancelTakeawayOrderSchema>;
export type MarkNoShowInput = z.infer<typeof MarkNoShowSchema>;
export type BlockCustomerInput = z.infer<typeof BlockCustomerSchema>;
export type DinerOtpSendInput = z.infer<typeof DinerOtpSendSchema>;
export type DinerOtpVerifyInput = z.infer<typeof DinerOtpVerifySchema>;
