import { z } from "zod";

const PostgresUUID = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Invalid UUID format"
  );

export const PaymentEntrySchema = z.object({
  method: z.enum(["cash", "upi", "wallet", "other"]),
  amount: z.coerce.number().positive("Payment amount must be greater than 0"),
  reference: z.string().max(100).optional().or(z.literal("")),
  amount_received: z.coerce.number().optional(),
  change_returned: z.coerce.number().optional(),
  roundup_credit: z.coerce.number().min(0).max(9).optional(),
});

export const SettleBillSchema = z.object({
  order_id: PostgresUUID,
  discount_type: z.enum(["none", "flat", "percentage"]).default("none"),
  discount_value: z.coerce.number().min(0, "Discount cannot be negative").default(0),
  service_charge_percent: z.coerce.number().min(0).max(20).default(0),
  payments: z.array(PaymentEntrySchema).min(1, "At least one payment entry is required"),
  roundup_credit: z.coerce.number().min(0).max(9, "Round-up credit cannot exceed ₹9").default(0),
  amount_received: z.coerce.number().optional(),
  customer_phone: z.string().optional(),
  wallet_redeem_amount: z.coerce.number().min(0).default(0),
});

export type SettleBillInput = z.infer<typeof SettleBillSchema>;
export type PaymentEntryInput = z.infer<typeof PaymentEntrySchema>;
