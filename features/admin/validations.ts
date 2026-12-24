import { z } from "zod";
import { isValidRestaurantSlug } from "@/lib/slug";

const PostgresUUID = z
  .string()
  .regex(
    /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    "Invalid UUID format"
  );

export const CreateRestaurantSchema = z.object({
  name: z.string().min(2, "Restaurant name must be at least 2 characters").max(100),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters")
    .max(50)
    .refine((val) => isValidRestaurantSlug(val).valid, {
      message: "Slug is either invalid format or a reserved platform keyword",
    }),
  owner_email: z.string().email("Valid owner email address is required"),
  phone: z.string().optional().or(z.literal("")),
  city: z.string().optional().or(z.literal("")),
  state: z.string().optional().or(z.literal("")),
  trial_days: z.coerce.number().int().min(1, "Minimum 1 day").max(90, "Maximum 90 days").default(14),
  notes_internal: z.string().optional().or(z.literal("")),
});

export const UpdateRestaurantSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  pincode: z.string().nullable().optional(),
  gstin: z.string().nullable().optional(),
  gst_enabled: z.boolean().default(true),
  gst_rate: z.coerce.number().min(0).max(28).default(5),
  prices_include_gst: z.boolean().default(false),
  upi_id: z.string().nullable().optional(),
  order_acceptance_mode: z.enum(["manual", "auto"]).optional().default("manual"),
  receipt_header: z.string().nullable().optional(),
  receipt_footer: z.string().nullable().optional(),
  notes_internal: z.string().nullable().optional(),
  roundup_enabled: z.boolean().optional(),
  roundup_max_inr: z.coerce.number().min(1).max(9).optional(),
});

export const RecordSubscriptionSchema = z.object({
  restaurant_id: PostgresUUID,
  amount_inr: z.coerce.number().min(0, "Amount must be positive").default(499),
  paid_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format: YYYY-MM-DD"),
  active_until: z.string().min(1, "Active until date is required"),
  note: z.string().optional().or(z.literal("")),
});

export const ToggleSuspendSchema = z.object({
  restaurant_id: PostgresUUID,
  suspended: z.boolean(),
  reason: z.string().min(3, "Reason for status change is required"),
});

export const ExtendTrialSchema = z.object({
  restaurant_id: PostgresUUID,
  days: z.coerce.number().int().min(1, "Minimum 1 day extension").max(90, "Maximum 90 days extension"),
  reason: z.string().min(5, "A descriptive reason (min 5 characters) is required for audit logs"),
});

export const ExtendCafeDateSchema = z.object({
  restaurant_id: PostgresUUID,
  target: z.enum(["trial", "expiry"]),
  new_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
    .refine((val) => {
      const [y, m, d] = val.split("-").map(Number);
      const dt = new Date(Date.UTC(y, m - 1, d));
      return (
        dt.getUTCFullYear() === y &&
        dt.getUTCMonth() === m - 1 &&
        dt.getUTCDate() === d
      );
    }, "Invalid calendar date"),
  reason: z.string().min(5, "A descriptive reason (min 5 characters) is required for audit logs"),
});

export const ImpersonateSchema = z.object({
  restaurant_id: PostgresUUID,
  reason: z.string().min(5, "Support impersonation requires a documented reason (min 5 characters)"),
});

export const CafeFilterSchema = z.object({
  search: z.string().optional().default(""),
  status: z.enum(["all", "active", "trialing", "past_due", "expired", "suspended", "pending"]).optional().default("all"),
  city: z.string().optional().default("all"),
  health: z.enum(["all", "healthy", "at_risk", "critical"]).optional().default("all"),
  sortBy: z.enum(["name", "created_at", "orders_7d", "health_score"]).optional().default("created_at"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(5).max(100).optional().default(25),
});

export const AuditLogFilterSchema = z.object({
  actor: z.string().optional().default(""),
  restaurant_id: z.string().optional().default(""),
  action: z.string().optional().default(""),
  date_from: z.string().optional().default(""),
  date_to: z.string().optional().default(""),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(5).max(100).optional().default(30),
});

export type CreateRestaurantInput = z.infer<typeof CreateRestaurantSchema>;
export type UpdateRestaurantInput = z.infer<typeof UpdateRestaurantSchema>;
export type RecordSubscriptionInput = z.infer<typeof RecordSubscriptionSchema>;
export type ToggleSuspendInput = z.infer<typeof ToggleSuspendSchema>;
export type ExtendTrialInput = z.infer<typeof ExtendTrialSchema>;
export type ExtendCafeDateInput = z.infer<typeof ExtendCafeDateSchema>;
export type ImpersonateInput = z.infer<typeof ImpersonateSchema>;
export type CafeFilterInput = z.infer<typeof CafeFilterSchema>;
export type AuditLogFilterInput = z.infer<typeof AuditLogFilterSchema>;
