import { z } from "zod";

// Official 15-digit Indian GSTIN Regex
export const INDIAN_GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// Standard Indian VPA / UPI ID format (e.g. cafename@okaxis, merchant.pay@hdfcbank)
export const UPI_ID_REGEX = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;

// 6-digit Indian PIN code
export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

export const ProfileSettingsSchema = z.object({
  name: z.string().trim().min(2, "Restaurant name must be at least 2 characters").max(100),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal("")),
  address: z.string().trim().max(250).optional().or(z.literal("")),
  city: z.string().trim().max(100).optional().or(z.literal("")),
  state: z.string().trim().max(100).optional().or(z.literal("")),
  pincode: z
    .string()
    .trim()
    .regex(PINCODE_REGEX, "Must be a valid 6-digit Indian PIN code")
    .optional()
    .or(z.literal("")),
  cuisine: z.array(z.string().trim()).max(10, "Maximum 10 cuisine tags allowed"),
});

export const BillingTaxSettingsSchema = z.object({
  gst_enabled: z.boolean(),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .refine((val) => !val || INDIAN_GSTIN_REGEX.test(val), {
      message: "Invalid GSTIN format. Expected 15 characters (e.g. 29AAAAA0000A1Z5)",
    })
    .optional()
    .or(z.literal("")),
  gst_rate: z.coerce.number().min(0, "GST rate must be at least 0%").max(28, "Max GST rate is 28%"),
  prices_include_gst: z.boolean(),
});

export const PaymentSettingsSchema = z.object({
  upi_id: z
    .string()
    .trim()
    .toLowerCase()
    .refine((val) => !val || UPI_ID_REGEX.test(val), {
      message: "Invalid UPI ID format (e.g. cafename@okaxis or payments@hdfcbank)",
    })
    .optional()
    .or(z.literal("")),
});

export const ReceiptSettingsSchema = z.object({
  receipt_header: z.string().trim().max(500, "Header must be under 500 characters").optional().or(z.literal("")),
  receipt_footer: z.string().trim().max(500, "Footer must be under 500 characters").optional().or(z.literal("")),
  max_discount_percent: z.coerce
    .number()
    .min(0, "Discount limit cannot be negative")
    .max(100, "Discount limit cannot exceed 100%"),
});

export const OperationsSettingsSchema = z.object({
  order_acceptance_mode: z.enum(["manual", "auto"]),
  opening_hours: z.record(z.string(), z.string()),
});

export const RoundupRewardSettingsSchema = z.object({
  roundup_enabled: z.boolean(),
  roundup_max_inr: z.coerce
    .number()
    .min(1, "Minimum round-up cap is ₹1")
    .max(9, "Round-up cap cannot exceed ₹9"),
  roundup_expiry_days: z.coerce
    .number()
    .int()
    .min(1, "Expiry must be at least 1 day")
    .max(365, "Expiry cannot exceed 365 days"),
  roundup_daily_limit_per_phone: z.coerce
    .number()
    .min(5, "Daily limit must be at least ₹5")
    .max(100, "Daily limit cannot exceed ₹100"),
});

export const TakeawayDiscoverySettingsSchema = z.object({
  is_listed: z.boolean(),
  accepts_takeaway: z.boolean(),
  takeaway_prep_min: z.coerce
    .number()
    .int()
    .min(5, "Prep time must be at least 5 minutes")
    .max(120, "Prep time cannot exceed 120 minutes"),
  lat: z.coerce.number().min(-90).max(90).nullable().optional(),
  lng: z.coerce.number().min(-180).max(180).nullable().optional(),
});

export const GeofenceSettingsSchema = z
  .object({
    lat: z.coerce.number().finite().min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90").nullable(),
    lng: z.coerce.number().finite().min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180").nullable(),
    geofence_radius_m: z.coerce
      .number()
      .int("Radius must be a whole number of meters")
      .min(30, "Minimum radius is 30 meters")
      .max(500, "Maximum radius is 500 meters"),
    geofence_enabled: z.boolean(),
    qr_ordering_paused: z.boolean(),
  })
  .refine(
    (data) => !data.geofence_enabled || (data.lat !== null && data.lng !== null),
    {
      message: "Save your café's latitude and longitude before enabling the geofence.",
      path: ["geofence_enabled"],
    }
  );

export type ProfileSettingsInput = z.infer<typeof ProfileSettingsSchema>;
export type BillingTaxSettingsInput = z.infer<typeof BillingTaxSettingsSchema>;
export type PaymentSettingsInput = z.infer<typeof PaymentSettingsSchema>;
export type ReceiptSettingsInput = z.infer<typeof ReceiptSettingsSchema>;
export type OperationsSettingsInput = z.infer<typeof OperationsSettingsSchema>;
export type RoundupRewardSettingsInput = z.infer<typeof RoundupRewardSettingsSchema>;
export type TakeawayDiscoverySettingsInput = z.infer<typeof TakeawayDiscoverySettingsSchema>;
export type GeofenceSettingsInput = z.infer<typeof GeofenceSettingsSchema>;
