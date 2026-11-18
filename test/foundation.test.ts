import { calculateBill, formatINR, generateBillNumber, getCurrentFiscalYear, round2 } from "../lib/money";
import { isValidRestaurantSlug, isValidTableSlug, slugify } from "../lib/slug";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing DineFlow Foundation Utilities ===");

// 1. Money & Rounding
assert(round2(100.004) === 100, "round2 down");
assert(round2(100.006) === 100.01, "round2 up");

// 2. INR Formatting
const inrStr = formatINR(1850.5);
assert(inrStr.includes("1,850.50"), `formatINR formatting check: ${inrStr}`);

// 3. Fiscal Year Calculation
const fy = getCurrentFiscalYear(new Date("2026-08-15"));
assert(fy === "2026-27", `FY for Aug 2026: ${fy}`);
const fyJan = getCurrentFiscalYear(new Date("2026-02-10"));
assert(fyJan === "2025-26", `FY for Feb 2026: ${fyJan}`);

// 4. Sequential Bill Number
const billNo = generateBillNumber("CM", 42, "2026-27");
assert(billNo === "CM/2026-27/000042", `Bill Number: ${billNo}`);

// 5. Bill Calculation (GST Exclusive: ₹100 item + 5% GST = ₹105, CGST ₹2.50, SGST ₹2.50)
const bill1 = calculateBill({
  items: [{ price: 100, qty: 1 }],
  gstEnabled: true,
  gstRate: 5,
  pricesIncludeGst: false,
});
assert(bill1.itemsSubtotal === 100, "Bill1 subtotal");
assert(bill1.cgstAmount === 2.5, "Bill1 CGST 2.5");
assert(bill1.sgstAmount === 2.5, "Bill1 SGST 2.5");
assert(bill1.taxTotal === 5, "Bill1 taxTotal 5");
assert(bill1.grandTotal === 105, "Bill1 grandTotal 105");

// 6. Bill Calculation with Round-off (e.g. ₹103.40 -> ₹103 with round-off -0.40)
const bill2 = calculateBill({
  items: [{ price: 98.48, qty: 1 }],
  gstEnabled: true,
  gstRate: 5,
  pricesIncludeGst: false,
});
assert(bill2.grandTotal === 103, `Bill2 rounded: ${bill2.grandTotal}, raw: ${bill2.rawTotal}, roundOff: ${bill2.roundOff}`);

// 7. Slug Validation
assert(isValidRestaurantSlug("cafe-mocha").valid === true, "Valid slug");
assert(isValidRestaurantSlug("admin").valid === false, "Reserved slug admin rejected");
assert(isValidRestaurantSlug("api").valid === false, "Reserved slug api rejected");
assert(isValidRestaurantSlug("dashboard").valid === false, "Reserved slug dashboard rejected");
assert(isValidTableSlug("table-1").valid === true, "Valid table slug");
assert(isValidTableSlug("dashboard").valid === false, "Reserved table slug dashboard rejected");
assert(slugify("Cafe Mocha & Co.!") === "cafe-mocha-co", "Slugify test");

console.log("✓ All foundation unit tests passed successfully!");
