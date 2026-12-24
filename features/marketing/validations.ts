import { z } from "zod";
import { APP_CONFIG } from "@/lib/config";

/**
 * Allows only HTTPS push endpoints on known browser push services:
 * Google (FCM), Mozilla, Microsoft (WNS), and Apple (APNs).
 */
export function isAllowedPushEndpoint(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === "fcm.googleapis.com" ||
      host === "android.googleapis.com" ||
      host.endsWith(".push.services.mozilla.com") ||
      host.endsWith(".notify.windows.com") ||
      host.endsWith(".push.apple.com")
    );
  } catch {
    return false;
  }
}

/**
 * Validates and normalizes a campaign deep link.
 * Allows empty, relative paths (/...), or full https:// URLs on our own domain.
 * Rejects third-party domains so push notifications can never be used for phishing.
 */
export function normalizeAndValidateDeepLink(
  input: string | null | undefined,
  ownDomain: string = APP_CONFIG.domain
): { valid: boolean; value: string | null; error?: string } {
  const trimmed = (input || "").trim();
  if (!trimmed) return { valid: true, value: null };

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { valid: true, value: trimmed };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    const baseHost = ownDomain.toLowerCase();
    const isOwnHost =
      host === baseHost || host === `www.${baseHost}` || host === "localhost";

    if (parsed.protocol !== "https:" && host !== "localhost") {
      return {
        valid: false,
        value: null,
        error: `Links must use https:// on ${ownDomain} or start with /.`,
      };
    }

    if (!isOwnHost) {
      return {
        valid: false,
        value: null,
        error: `Only links on ${ownDomain} are allowed. External domains are blocked.`,
      };
    }

    return {
      valid: true,
      value: `${parsed.pathname}${parsed.search}${parsed.hash}` || "/",
    };
  } catch {
    return {
      valid: false,
      value: null,
      error: `Enter a valid path (like /your-cafe) or https://${ownDomain}/... link.`,
    };
  }
}

const pushEndpointSchema = z
  .string()
  .url("Valid push endpoint URL is required")
  .refine(isAllowedPushEndpoint, {
    message: "Push endpoint must be HTTPS on a supported push service (Google, Mozilla, Microsoft, or Apple).",
  });

export const PushSubscriptionInputSchema = z.object({
  endpoint: pushEndpointSchema,
  p256dh: z.string().min(1, "p256dh key is required"),
  auth: z.string().min(1, "auth secret is required"),
  order_token: z.string().min(1).optional().nullable(),
  marketing_consent: z.boolean().default(false),
  user_agent: z.string().optional().nullable(),
});

export const ResyncPushSubscriptionInputSchema = z.object({
  endpoint: pushEndpointSchema,
  p256dh: z.string().min(1, "p256dh key is required"),
  auth: z.string().min(1, "auth secret is required"),
  order_token: z.string().min(1).optional().nullable(),
  user_agent: z.string().optional().nullable(),
});

export const PushOptInEventTypeSchema = z.enum([
  "card_shown",
  "button_tapped",
  "granted",
  "denied",
  "saved",
]);

export const CampaignInputSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(80),
  message: z.string().min(2, "Message must be at least 2 characters").max(250),
  image_url: z.string().url("Must be a valid URL").optional().or(z.literal("")).nullable(),
  deep_link: z
    .string()
    .optional()
    .or(z.literal(""))
    .nullable()
    .superRefine((val, ctx) => {
      const check = normalizeAndValidateDeepLink(val);
      if (!check.valid) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: check.error || "Invalid link domain.",
        });
      }
    }),
  audience: z.enum(["all", "recent_30", "recent_60", "vip"]).default("all"),
  schedule_mode: z.enum(["now", "scheduled"]).default("now"),
  scheduled_at: z.string().optional().nullable(),
  ignore_quiet_hours: z.boolean().default(false).optional(),
});

export const CouponInputSchema = z
  .object({
    code: z
      .string()
      .min(2, "Coupon code must be at least 2 characters")
      .max(20, "Coupon code cannot exceed 20 characters")
      .regex(/^[A-Z0-9_-]+$/i, "Code must be alphanumeric with no spaces")
      .transform((val) => val.toUpperCase().trim()),
    title: z.string().max(100).optional().or(z.literal("")).nullable(),
    description: z.string().max(250).optional().or(z.literal("")).nullable(),
    type: z.enum(["percentage", "flat"]),
    value: z.coerce.number().min(0.01, "Discount value must be greater than 0"),
    min_order_amount: z.coerce.number().min(0, "Minimum order amount cannot be negative").default(0),
    max_discount_cap: z.coerce.number().min(0, "Discount cap cannot be negative").optional().nullable(),
    valid_from: z.string().optional().nullable(),
    valid_until: z.string().optional().nullable(),
    usage_limit: z.coerce.number().int().min(1).optional().nullable(),
    usage_per_customer: z.coerce.number().int().min(1).default(1),
    auto_apply: z.boolean().default(false),
    active_days: z.array(z.number().int().min(0).max(6)).default([0, 1, 2, 3, 4, 5, 6]),
    start_hour: z.coerce.number().int().min(0).max(23).default(0),
    end_hour: z.coerce.number().int().min(0).max(24).default(24),
    is_active: z.boolean().default(true),
  })
  .refine(
    (data) => {
      if (data.type === "percentage" && data.value > 100) {
        return false;
      }
      return true;
    },
    {
      message: "Percentage discount cannot exceed 100%",
      path: ["value"],
    }
  );

export const ValidateCouponInputSchema = z.object({
  code: z.string().min(1, "Coupon code is required"),
  order_amount: z.coerce.number().min(0),
  customer_phone: z.string().optional().nullable(),
});

export type PushSubscriptionInput = z.infer<typeof PushSubscriptionInputSchema>;
export type CampaignInput = z.infer<typeof CampaignInputSchema>;
export type CouponInput = z.infer<typeof CouponInputSchema>;
export type ValidateCouponInput = z.infer<typeof ValidateCouponInputSchema>;
