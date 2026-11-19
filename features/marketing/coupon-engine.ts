import { round2 } from "@/lib/money";

export interface CouponRuleRecord {
  id: string;
  code: string;
  type: "percentage" | "flat";
  value: number;
  min_order_amount: number;
  max_discount_cap?: number | null;
  valid_from: string;
  valid_until?: string | null;
  usage_limit?: number | null;
  usage_per_customer: number;
  active_days?: number[] | null;
  start_hour: number;
  end_hour: number;
  is_active: boolean;
}

export interface CouponEvaluationResult {
  isValid: boolean;
  coupon?: CouponRuleRecord;
  discountAmount: number;
  error?: string;
}

/**
 * Evaluates whether a coupon can be applied to an order and calculates the authoritative discount.
 */
export function evaluateCoupon(
  coupon: CouponRuleRecord,
  orderAmount: number,
  options?: {
    currentDate?: Date;
    totalRedemptions?: number;
    customerRedemptions?: number;
  }
): CouponEvaluationResult {
  const now = options?.currentDate || new Date();

  // 1. Check is_active
  if (!coupon.is_active) {
    return { isValid: false, discountAmount: 0, error: `Coupon ${coupon.code} is no longer active.` };
  }

  // 2. Validity window
  const validFrom = new Date(coupon.valid_from);
  if (now.getTime() < validFrom.getTime()) {
    return { isValid: false, discountAmount: 0, error: `Coupon ${coupon.code} is not valid yet.` };
  }

  if (coupon.valid_until) {
    const validUntil = new Date(coupon.valid_until);
    if (now.getTime() > validUntil.getTime()) {
      return { isValid: false, discountAmount: 0, error: `Coupon ${coupon.code} has expired.` };
    }
  }

  // 3. Active days of the week (0 = Sunday, 1 = Monday, etc.)
  if (coupon.active_days && coupon.active_days.length > 0) {
    const dayOfWeek = now.getDay();
    if (!coupon.active_days.includes(dayOfWeek)) {
      return {
        isValid: false,
        discountAmount: 0,
        error: `Coupon ${coupon.code} is not valid on this day of the week.`,
      };
    }
  }

  // 4. Happy hour check (start_hour to end_hour)
  const currentHour = now.getHours();
  if (currentHour < coupon.start_hour || currentHour >= coupon.end_hour) {
    return {
      isValid: false,
      discountAmount: 0,
      error: `Coupon ${coupon.code} is only valid between ${coupon.start_hour}:00 and ${coupon.end_hour}:00.`,
    };
  }

  // 5. Minimum order amount
  if (orderAmount < coupon.min_order_amount) {
    return {
      isValid: false,
      discountAmount: 0,
      error: `Minimum order amount of ₹${coupon.min_order_amount} required to use coupon ${coupon.code}.`,
    };
  }

  // 6. Global usage limit
  if (
    coupon.usage_limit !== null &&
    coupon.usage_limit !== undefined &&
    typeof options?.totalRedemptions === "number" &&
    options.totalRedemptions >= coupon.usage_limit
  ) {
    return {
      isValid: false,
      discountAmount: 0,
      error: `Coupon ${coupon.code} has reached its maximum total redemptions.`,
    };
  }

  // 7. Per-customer usage limit
  if (
    coupon.usage_per_customer &&
    typeof options?.customerRedemptions === "number" &&
    options.customerRedemptions >= coupon.usage_per_customer
  ) {
    return {
      isValid: false,
      discountAmount: 0,
      error: `You have already used coupon ${coupon.code} the maximum allowed number of times.`,
    };
  }

  // 8. Calculate discount amount
  let discount = 0;
  if (coupon.type === "percentage") {
    const pct = Math.min(Math.max(coupon.value, 0), 100);
    discount = round2((orderAmount * pct) / 100);

    // Apply cap if defined
    if (coupon.max_discount_cap !== null && coupon.max_discount_cap !== undefined && coupon.max_discount_cap > 0) {
      discount = round2(Math.min(discount, coupon.max_discount_cap));
    }
  } else {
    // Flat discount
    discount = round2(Math.min(coupon.value, orderAmount));
  }

  discount = round2(Math.min(Math.max(discount, 0), orderAmount));

  return {
    isValid: true,
    coupon,
    discountAmount: discount,
  };
}
