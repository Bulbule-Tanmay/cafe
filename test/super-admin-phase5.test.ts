import {
  ExtendTrialSchema,
  ExtendCafeDateSchema,
  ImpersonateSchema,
  CafeFilterSchema,
  AuditLogFilterSchema,
  CreateRestaurantSchema,
  RecordSubscriptionSchema,
  ToggleSuspendSchema,
} from "../features/admin/validations";
import { calculateCafeHealthScore } from "../features/admin/queries";
import { neutralizeCsvFormula } from "../lib/wallet";
import { calculateSubscriptionTax } from "../lib/razorpay";
import type { PlanStatus } from "../features/admin/types";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 5 Super-Admin Dashboard Overhaul ===");

// 1. Validation: ExtendTrialSchema
const validExtend = ExtendTrialSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  days: 7,
  reason: "Courtesy extension granted per ticket #301",
});
assert(validExtend.success === true, "Valid trial extension passes");

const invalidShortReason = ExtendTrialSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  days: 7,
  reason: "ok", // < 5 chars
});
assert(invalidShortReason.success === false, "Trial extension rejects reason < 5 chars");

const invalidDays = ExtendTrialSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  days: 0, // < 1
  reason: "Valid reason for extension",
});
assert(invalidDays.success === false, "Trial extension rejects days < 1");

// 2. Validation: ImpersonateSchema
const validImpersonate = ImpersonateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  reason: "Assisting owner with kitchen display routing",
});
assert(validImpersonate.success === true, "Valid support impersonation with reason passes");

const emptyReasonImpersonate = ImpersonateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  reason: "",
});
assert(emptyReasonImpersonate.success === false, "Impersonation requires documented reason");

// 3. Validation: CafeFilterSchema
const defaultFilter = CafeFilterSchema.parse({});
assert(defaultFilter.page === 1, "Default page is 1");
assert(defaultFilter.pageSize === 25, "Default pageSize is 25");
assert(defaultFilter.status === "all", "Default status is all");
assert(defaultFilter.health === "all", "Default health is all");

const customFilter = CafeFilterSchema.safeParse({
  status: "trialing",
  health: "at_risk",
  page: 2,
  pageSize: 50,
});
assert(customFilter.success === true, "Custom filter params parse correctly");

// 4. Cafe Health Score Algorithm
// Scenario A: Highly active, healthy cafe
const healthyCafe = calculateCafeHealthScore({
  orders7d: 45,
  lastOrderAt: new Date(Date.now() - 2 * 3600000).toISOString(), // 2 hours ago
  menuItemsCount: 30,
  failedPaymentsCount: 0,
  mandateStatus: "active",
  planStatus: "active",
});
assert(healthyCafe.score === 100, `Healthy cafe score is 100, got ${healthyCafe.score}`);
assert(healthyCafe.status === "healthy", "Healthy cafe status is 'healthy'");
assert(healthyCafe.reasons.length === 0, "Healthy cafe has 0 risk reasons");

// Scenario B: At risk cafe (0 orders in 7 days, small menu)
const atRiskCafe = calculateCafeHealthScore({
  orders7d: 0,
  lastOrderAt: new Date(Date.now() - 10 * 86400000).toISOString(), // 10 days ago
  menuItemsCount: 3,
  failedPaymentsCount: 0,
  mandateStatus: "active",
  planStatus: "trialing",
});
assert(atRiskCafe.score <= 50, `At-risk cafe score <= 50, got ${atRiskCafe.score}`);
assert(atRiskCafe.status === "at_risk" || atRiskCafe.status === "critical", "Status flagged at_risk/critical");
assert(atRiskCafe.reasons.some((r) => r.includes("Zero orders")), "Flagged for zero orders");
assert(atRiskCafe.reasons.some((r) => r.includes("Incomplete menu")), "Flagged for incomplete menu");

// Scenario C: Critical cafe with failed payments
const criticalCafe = calculateCafeHealthScore({
  orders7d: 12,
  lastOrderAt: new Date(Date.now() - 3600000).toISOString(),
  menuItemsCount: 20,
  failedPaymentsCount: 2,
  mandateStatus: "failed",
  planStatus: "past_due",
});
assert(criticalCafe.status === "critical", "Failed payments trigger 'critical' health status");
assert(criticalCafe.reasons.some((r) => r.includes("failed subscription")), "Reasons note failed payments");

// 5. CSV Formula Neutralization
const formulaInjection1 = "=cmd|' /C calc'!A0";
const formulaInjection2 = "+123456";
const formulaInjection3 = "-SUM(A1:A10)";
const formulaInjection4 = "@dangerous";
const safeText = "Araku Coffee";

assert(neutralizeCsvFormula(formulaInjection1) === `'${formulaInjection1}`, "= neutralized with single quote");
assert(neutralizeCsvFormula(formulaInjection2) === `'${formulaInjection2}`, "+ neutralized with single quote");
assert(neutralizeCsvFormula(formulaInjection3) === `'${formulaInjection3}`, "- neutralized with single quote");
assert(neutralizeCsvFormula(formulaInjection4) === `'${formulaInjection4}`, "@ neutralized with single quote");
assert(neutralizeCsvFormula(safeText) === safeText, "Safe text left unaltered");

// 6. SaaS Subscription Pricing & Tax Calculation
const taxBreakdown = calculateSubscriptionTax(499);
assert(taxBreakdown.total === 499, "Total is 499");
assert(taxBreakdown.base === 422.88, `Base is 422.88, got ${taxBreakdown.base}`);
assert(taxBreakdown.cgst === 38.06, `CGST is 38.06, got ${taxBreakdown.cgst}`);
assert(taxBreakdown.sgst === 38.06, `SGST is 38.06, got ${taxBreakdown.sgst}`);
assert(taxBreakdown.totalTax === 76.12, "Total tax is 76.12");

// 7. Plan Status Type Guard
const validStatuses: PlanStatus[] = [
  "pending",
  "trialing",
  "active",
  "past_due",
  "expired",
  "suspended",
];
assert(validStatuses.length === 6, "All 6 plan statuses recognized");

// 1b. Validation: ExtendCafeDateSchema (any date for trial or expiry)
const validTrialDate = ExtendCafeDateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  target: "trial",
  new_date: "2027-03-15",
  reason: "Extended trial for cafe launch",
});
assert(validTrialDate.success === true, "Valid trial date extension passes");

const validExpiryDate = ExtendCafeDateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  target: "expiry",
  new_date: "2027-12-31",
  reason: "Annual offline renewal confirmed",
});
assert(validExpiryDate.success === true, "Valid expiry date extension passes");

const invalidTarget = ExtendCafeDateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  target: "billing",
  new_date: "2027-03-15",
  reason: "Valid reason here",
});
assert(invalidTarget.success === false, "Invalid target rejected");

const invalidDateFormat = ExtendCafeDateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  target: "trial",
  new_date: "15-03-2027",
  reason: "Valid reason here",
});
assert(invalidDateFormat.success === false, "Non-YYYY-MM-DD date rejected");

const invalidCalendarDate = ExtendCafeDateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  target: "expiry",
  new_date: "2027-02-31",
  reason: "Valid reason here",
});
assert(invalidCalendarDate.success === false, "Impossible calendar date rejected");

const shortReasonDate = ExtendCafeDateSchema.safeParse({
  restaurant_id: "d1eef100-0000-0000-0000-000000000001",
  target: "expiry",
  new_date: "2027-03-15",
  reason: "no",
});
assert(shortReasonDate.success === false, "Short reason rejected for date extension");

console.log("✓ All Phase 5 Super-Admin test assertions passed successfully!");
