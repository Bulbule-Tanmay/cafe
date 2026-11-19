import { normalizeIndianPhone } from "../lib/phone";
import { formatWhatsAppBillMessage, buildWhatsAppBillUrl } from "../features/billing/utils/whatsapp";
import { evaluateCoupon, type CouponRuleRecord } from "../features/marketing/coupon-engine";
import { calculateBill } from "../lib/money";
import {
  PushSubscriptionInputSchema,
  CampaignInputSchema,
  CouponInputSchema,
} from "../features/marketing/validations";

function assert(condition: unknown, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 2 & 3: Marketing, Push Notifications & WhatsApp Bill Sharing ===");

// 1. Phone Normalization Tests
const valid1 = normalizeIndianPhone("9876543210");
assert(valid1.isValid && valid1.normalized === "919876543210", "Plain 10 digits normalized to 91XXXXXXXXXX");
assert(valid1.e164 === "+919876543210", "E.164 formatted correctly");

const valid2 = normalizeIndianPhone("+91 98765 43210");
assert(valid2.isValid && valid2.normalized === "919876543210", "+91 with spaces normalized");

const valid3 = normalizeIndianPhone("09876543210");
assert(valid3.isValid && valid3.normalized === "919876543210", "Leading zero normalized");

const valid4 = normalizeIndianPhone("091-9876543210");
assert(valid4.isValid && valid4.normalized === "919876543210", "091-prefix normalized");

const valid5 = normalizeIndianPhone("+91-98765-43210");
assert(valid5.isValid && valid5.normalized === "919876543210", "+91 with hyphens normalized");

const invalidStart = normalizeIndianPhone("5876543210");
assert(!invalidStart.isValid, "Mobile not starting with 6-9 rejected");

const invalidLength = normalizeIndianPhone("98765");
assert(!invalidLength.isValid, "Short number rejected");

const invalidAlpha = normalizeIndianPhone("98765abcde");
assert(!invalidAlpha.isValid, "Alphanumeric string rejected");

const invalidUS = normalizeIndianPhone("+1 555-0199");
assert(!invalidUS.isValid, "Non-Indian international number rejected");
console.log("✓ Phone normalization tests passed across all Indian mobile formats!");

// 2. WhatsApp Message & URL Building Tests
const waTemplate = formatWhatsAppBillMessage({
  restaurantName: "Cafe Mocha",
  invoiceNo: "CM/2026-27/000142",
  grandTotal: 450,
  receiptUrl: "https://cryemic.in/cafe-mocha/bill/token-123",
});
assert(waTemplate.includes("Cafe Mocha"), "Message contains café name");
assert(waTemplate.includes("CM/2026-27/000142"), "Message contains invoice number");
assert(waTemplate.includes("₹450"), "Message contains grand total");
assert(waTemplate.includes("https://cryemic.in/cafe-mocha/bill/token-123"), "Message contains public token URL");

const waUrlRes = buildWhatsAppBillUrl({
  restaurantName: "Cafe Mocha",
  restaurantSlug: "cafe-mocha",
  invoiceNo: "CM/2026-27/000142",
  grandTotal: 450,
  publicToken: "token-abc-999",
  phone: "9876543210",
});
assert(waUrlRes.url?.startsWith("https://wa.me/919876543210?text="), "wa.me link formatted with normalized phone");
assert(waUrlRes.normalizedPhone === "919876543210", "Returned normalized phone");
console.log("✓ WhatsApp message templates and wa.me links verified!");

// 3. Coupon Evaluation & Discount Maths
const baseCoupon: CouponRuleRecord = {
  id: "c1",
  code: "FLAT50",
  type: "flat",
  value: 50,
  min_order_amount: 200,
  max_discount_cap: null,
  valid_from: new Date(Date.now() - 3600000).toISOString(),
  valid_until: new Date(Date.now() + 3600000).toISOString(),
  usage_limit: 100,
  usage_per_customer: 1,
  active_days: [0, 1, 2, 3, 4, 5, 6],
  start_hour: 0,
  end_hour: 24,
  is_active: true,
};

// Flat discount test
const flatRes = evaluateCoupon(baseCoupon, 350);
assert(flatRes.isValid && flatRes.discountAmount === 50, "Flat ₹50 discount applied on ₹350");

// Min order check
const minOrderRes = evaluateCoupon(baseCoupon, 150);
assert(!minOrderRes.isValid && minOrderRes.error?.includes("Minimum order amount"), "Order below minimum rejected");

// Percentage discount with max cap
const pctCoupon: CouponRuleRecord = {
  ...baseCoupon,
  id: "c2",
  code: "SAVE20",
  type: "percentage",
  value: 20,
  min_order_amount: 100,
  max_discount_cap: 80, // Cap at ₹80
};

// 20% on ₹200 = ₹40 (under cap)
const pctUnderCap = evaluateCoupon(pctCoupon, 200);
assert(pctUnderCap.isValid && pctUnderCap.discountAmount === 40, "20% on ₹200 gives ₹40");

// 20% on ₹600 = ₹120 -> capped to ₹80
const pctOverCap = evaluateCoupon(pctCoupon, 600);
assert(pctOverCap.isValid && pctOverCap.discountAmount === 80, "20% on ₹600 capped at ₹80");

// Expiry check
const expiredCoupon: CouponRuleRecord = {
  ...baseCoupon,
  code: "EXPIRED",
  valid_until: new Date(Date.now() - 1000).toISOString(),
};
const expiredRes = evaluateCoupon(expiredCoupon, 500);
assert(!expiredRes.isValid && expiredRes.error?.includes("expired"), "Expired coupon rejected");

// Usage limit check
const exhaustedCoupon: CouponRuleRecord = {
  ...baseCoupon,
  code: "EXHAUSTED",
  usage_limit: 10,
};
const exhaustedRes = evaluateCoupon(exhaustedCoupon, 500, { totalRedemptions: 10 });
assert(!exhaustedRes.isValid && exhaustedRes.error?.includes("maximum total redemptions"), "Exhausted coupon rejected");

// Customer usage limit check
const custExhaustedRes = evaluateCoupon(baseCoupon, 500, { customerRedemptions: 1 });
assert(!custExhaustedRes.isValid && custExhaustedRes.error?.includes("maximum allowed number of times"), "Customer limit enforced");
console.log("✓ Coupon evaluation engine and boundary checks verified!");

// 4. Critical Billing Integration: Discount before GST + Round-off
// Example: Items Subtotal ₹400, Flat Discount ₹50 -> Taxable Subtotal ₹350
// GST 5% on ₹350 = ₹17.50 (CGST ₹8.75 + SGST ₹8.75)
// Total before roundoff = ₹367.50 -> Rounded Grand Total = ₹368, Round-off = +₹0.50
const billWithDiscount = calculateBill({
  items: [{ price: 400, qty: 1 }],
  gstEnabled: true,
  gstRate: 5,
  pricesIncludeGst: false,
  discount: { type: "flat", value: 50 },
});

assert(billWithDiscount.itemsSubtotal === 400, "Items subtotal is ₹400");
assert(billWithDiscount.discountAmount === 50, "Discount amount is ₹50");
assert(billWithDiscount.taxableSubtotal === 350, "Taxable subtotal after discount is ₹350");
assert(billWithDiscount.cgstAmount === 8.75, "CGST 2.5% on ₹350 is ₹8.75");
assert(billWithDiscount.sgstAmount === 8.75, "SGST 2.5% on ₹350 is ₹8.75");
assert(billWithDiscount.taxTotal === 17.5, "Total GST is ₹17.50");
assert(billWithDiscount.rawTotal === 367.5, "Raw total is ₹367.50");
assert(billWithDiscount.grandTotal === 368, "Grand total rounded to nearest rupee is ₹368");
assert(billWithDiscount.roundOff === 0.5, "Round-off is +₹0.50");
console.log("✓ Statutory GST and round-off calculations with discount verified!");

// 5. Zod Validations Tests
const validSub = PushSubscriptionInputSchema.safeParse({
  endpoint: "https://fcm.googleapis.com/fcm/send/sample-token",
  p256dh: "BM123...",
  auth: "secretAuthKey",
  marketing_consent: true,
});
assert(validSub.success, "Valid push subscription accepted");

const invalidSub = PushSubscriptionInputSchema.safeParse({
  endpoint: "not-a-url",
  p256dh: "",
  auth: "",
});
assert(!invalidSub.success, "Invalid push subscription rejected");

const validCampaign = CampaignInputSchema.safeParse({
  title: "Weekend Treat",
  message: "Enjoy 20% off on all mocktails this weekend only!",
  audience: "all",
  schedule_mode: "now",
});
assert(validCampaign.success, "Valid campaign input accepted");

const invalidCampaign = CampaignInputSchema.safeParse({
  title: "A", // too short
  message: "",
});
assert(!invalidCampaign.success, "Invalid campaign input rejected");

const validCouponSchema = CouponInputSchema.safeParse({
  code: "summer50",
  type: "percentage",
  value: 50,
  min_order_amount: 150,
});
assert(validCouponSchema.success && validCouponSchema.data.code === "SUMMER50", "Coupon code converted to uppercase");

const invalidCouponPct = CouponInputSchema.safeParse({
  code: "INVALID150",
  type: "percentage",
  value: 150, // exceeds 100%
});
assert(!invalidCouponPct.success, "Percentage discount over 100% rejected");
console.log("✓ Marketing Zod schemas and validation rules verified!");

console.log("🎉 All Phase 2 & 3 Marketing and WhatsApp tests passed successfully!");
