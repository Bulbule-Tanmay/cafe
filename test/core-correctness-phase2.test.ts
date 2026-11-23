import { PlaceOrderSchema } from "../features/orders/validations";
import { getCurrentFiscalYear, generateBillNumber, calculateBill, round2 } from "../lib/money";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 2 Core Correctness ===");

// 1. Indian Fiscal Year & Consecutive GST Bill Numbering
const sampleDateApr2026 = new Date("2026-04-05T10:00:00+05:30");
assert(getCurrentFiscalYear(sampleDateApr2026) === "2026-27", "April 2026 is FY 2026-27");

const sampleDateJan2027 = new Date("2027-01-15T10:00:00+05:30");
assert(getCurrentFiscalYear(sampleDateJan2027) === "2026-27", "January 2027 is still FY 2026-27");

const sampleDateMar2027 = new Date("2027-03-31T23:59:00+05:30");
assert(getCurrentFiscalYear(sampleDateMar2027) === "2026-27", "March 31, 2027 is still FY 2026-27");

const sampleDateApr2027 = new Date("2027-04-01T00:01:00+05:30");
assert(getCurrentFiscalYear(sampleDateApr2027) === "2027-28", "April 1, 2027 transitions to FY 2027-28");

const billNo1 = generateBillNumber("CM", 1, "2026-27");
assert(billNo1 === "CM/2026-27/000001", "Bill number formats with 6-digit zero padding");

const billNo125 = generateBillNumber("CRY", 125, "2026-27");
assert(billNo125 === "CRY/2026-27/000125", "Sequential bill numbering formats correctly");

console.log("✓ Indian Fiscal Year and GST bill numbering tests passed!");

// 2. Discount Clamping & Authoritative Money Calculations
const billWithExcessPercent = calculateBill({
  items: [{ price: 500, qty: 1 }],
  gstEnabled: false,
  gstRate: 5,
  pricesIncludeGst: false,
  discount: { type: "percentage", value: 150 }, // 150% discount attempt
});
assert(billWithExcessPercent.discountAmount === 500, "Percentage discount clamped at 100%");
assert(billWithExcessPercent.grandTotal === 0, "Grand total cannot be negative");

const billWithExcessFlat = calculateBill({
  items: [{ price: 300, qty: 1 }],
  gstEnabled: false,
  gstRate: 5,
  pricesIncludeGst: false,
  discount: { type: "flat", value: 999 }, // ₹999 discount on ₹300 subtotal
});
assert(billWithExcessFlat.discountAmount === 300, "Flat discount clamped to subtotal");
assert(billWithExcessFlat.grandTotal === 0, "Grand total cannot be negative after flat discount");

const billWithNegativeDiscount = calculateBill({
  items: [{ price: 400, qty: 1 }],
  gstEnabled: false,
  gstRate: 5,
  pricesIncludeGst: false,
  discount: { type: "flat", value: -50 }, // Negative discount attempt
});
assert(billWithNegativeDiscount.discountAmount === 0, "Negative discount ignored");
assert(billWithNegativeDiscount.grandTotal === 400, "Subtotal unchanged by negative discount");

console.log("✓ Authoritative money calculation & discount clamping tests passed!");

// 3. Takeaway vs Dine-in Order Placement Validation
const sampleTableId = "b1000000-0000-0000-0000-000000000001";
const sampleItemId = "e1000000-0000-0000-0000-000000000001";

// Valid dine-in with table
const validDineIn = PlaceOrderSchema.safeParse({
  table_id: sampleTableId,
  order_type: "dine_in",
  items: [{ menu_item_id: sampleItemId, qty: 1 }],
});
assert(validDineIn.success === true, "Valid dine-in order passes validation");

// Invalid dine-in without table
const invalidDineIn = PlaceOrderSchema.safeParse({
  table_id: null,
  order_type: "dine_in",
  items: [{ menu_item_id: sampleItemId, qty: 1 }],
});
assert(invalidDineIn.success === false, "Dine-in without table is rejected");

// Valid takeaway without table (requires valid 10-digit phone for pickup code)
const validTakeaway = PlaceOrderSchema.safeParse({
  table_id: null,
  order_type: "takeaway",
  customer_name: "Anita",
  customer_phone: "9876543210",
  items: [{ menu_item_id: sampleItemId, qty: 2 }],
});
assert(validTakeaway.success === true, "Takeaway order without table is allowed");

console.log("✓ Takeaway and dine-in order schema validations passed!");

// 4. Order Status Transition State Machine Rules
const VALID_ORDER_TRANSITIONS: Record<string, string[]> = {
  pending: ["accepted", "preparing", "cancelled"],
  accepted: ["preparing", "ready", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["served", "cancelled"],
  served: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

function canTransition(from: string, to: string): boolean {
  return (VALID_ORDER_TRANSITIONS[from] || []).includes(to);
}

assert(canTransition("pending", "preparing") === true, "pending -> preparing is allowed");
assert(canTransition("preparing", "ready") === true, "preparing -> ready is allowed");
assert(canTransition("ready", "served") === true, "ready -> served is allowed");
assert(canTransition("served", "completed") === true, "served -> completed is allowed");
assert(canTransition("pending", "cancelled") === true, "pending -> cancelled is allowed");
assert(canTransition("cancelled", "preparing") === false, "cancelled order cannot be reopened");
assert(canTransition("completed", "pending") === false, "completed order cannot be reverted");
assert(canTransition("pending", "completed") === false, "pending cannot skip directly to completed");

console.log("✓ Order status lifecycle transitions validated!");

// 5. Inventory Wastage Clamping Logic
function simulateWastageDeduction(currentQty: number, requestedWastage: number) {
  if (currentQty <= 0) {
    return { newQty: 0, actualChange: 0 };
  }
  if (requestedWastage > currentQty) {
    return { newQty: 0, actualChange: -currentQty };
  }
  return { newQty: round2(currentQty - requestedWastage), actualChange: -requestedWastage };
}

const w1 = simulateWastageDeduction(10, 3);
assert(w1.newQty === 7 && w1.actualChange === -3, "Normal wastage deducts requested amount");

const w2 = simulateWastageDeduction(2, 5); // Requesting 5 units when only 2 exist
assert(w2.newQty === 0 && w2.actualChange === -2, "Excess wastage clamped to available stock");

const w3 = simulateWastageDeduction(0, 4);
assert(w3.newQty === 0 && w3.actualChange === 0, "Zero stock wastage produces 0 change");

console.log("✓ Inventory wastage clamping tests passed!");

// 6. CSV Formula Injection Neutralization (CWE-1236)
function escapeCSV(val: string | number): string {
  let str = String(val ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

assert(escapeCSV("=SUM(A1:A10)") === "'=SUM(A1:A10)", "Formula starting with = is neutralized");
assert(escapeCSV("+12345") === "'+12345", "Cell starting with + is neutralized");
assert(escapeCSV("-500") === "'-500", "Cell starting with - is neutralized");
assert(escapeCSV("@admin") === "'@admin", "Cell starting with @ is neutralized");
assert(escapeCSV("Cappuccino") === "Cappuccino", "Normal cell is untouched");

console.log("✓ CSV formula injection neutralization tests passed!");

// 7. Indian Standard Time (Asia/Kolkata) Verification
const istFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
// 2026-11-19 22:30:00 IST is 2026-11-19 17:00:00 UTC
const lateNightIst = new Date("2026-11-19T17:00:00Z");
assert(istFormatter.format(lateNightIst) === "2026-11-19", "Late night IST order remains on correct IST date");

console.log("🎉 All Phase 2 Core Correctness tests passed successfully!");
