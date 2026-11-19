import {
  SettleBillSchema,
  PaymentEntrySchema,
} from "../features/billing/validations";
import { buildUPILink, generateUPIQRCodeDataUrl } from "../features/billing/utils/upi-qr";
import { calculateBill, generateBillNumber, formatINR } from "../lib/money";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing DineFlow Phase 5 POS & Billing Validations ===");

  const sampleOrderId = "f1000000-0000-0000-0000-000000000001";

  // 1. PaymentEntrySchema tests
  const validCash = PaymentEntrySchema.safeParse({
    method: "cash",
    amount: 500,
  });
  assert(validCash.success === true, "Valid cash payment passes");

  const validUpi = PaymentEntrySchema.safeParse({
    method: "upi",
    amount: 350.5,
    reference: "UPI/1234567890/AXIS",
  });
  assert(validUpi.success === true, "Valid UPI payment with ref passes");

  const invalidMethod = PaymentEntrySchema.safeParse({
    method: "crypto",
    amount: 100,
  });
  assert(invalidMethod.success === false, "Invalid payment method rejected");

  const negativeAmount = PaymentEntrySchema.safeParse({
    method: "cash",
    amount: -50,
  });
  assert(negativeAmount.success === false, "Negative payment amount rejected");

  // 2. SettleBillSchema tests
  const validSettle = SettleBillSchema.safeParse({
    order_id: sampleOrderId,
    discount_type: "percentage",
    discount_value: 10,
    service_charge_percent: 5,
    payments: [
      { method: "cash", amount: 200 },
      { method: "upi", amount: 300, reference: "UTR98765" },
    ],
  });
  assert(validSettle.success === true, "Valid bill settlement payload passes");

  const emptyPayments = SettleBillSchema.safeParse({
    order_id: sampleOrderId,
    payments: [],
  });
  assert(emptyPayments.success === false, "Empty payments array rejected");

  // 3. NPCI UPI Link Generation
  const upiLink = buildUPILink({
    upiId: "cafemocha@okaxis",
    payeeName: "Cafe Mocha",
    amount: 536.0,
    note: "Bill CM/2026-27/000042",
  });

  assert(upiLink.startsWith("upi://pay"), "UPI URL protocol check");
  assert(upiLink.includes("pa=cafemocha%40okaxis") || upiLink.includes("pa=cafemocha@okaxis"), "UPI pa check");
  assert(upiLink.includes("am=536.00"), "UPI amount check");
  assert(upiLink.includes("cu=INR"), "UPI currency check");

  // 4. UPI QR Data URL Generation
  const upiQrDataUrl = await generateUPIQRCodeDataUrl({
    upiId: "cafemocha@okaxis",
    payeeName: "Cafe Mocha",
    amount: 536.0,
  });
  assert(upiQrDataUrl.startsWith("data:image/png;base64,"), "UPI QR DataURL format check");

  // 5. Sequential Bill Numbering Format
  const billNo = generateBillNumber("CM", 42, "2026-27");
  assert(billNo === "CM/2026-27/000042", `Bill number format check: expected CM/2026-27/000042, got ${billNo}`);

  // 6. Split Payment Math & Round-off Integrity
  // Subtotal = 2 items @ 245 = 490
  // Discount 10% = 49 -> Taxable = 441
  // 5% GST on 441 = 22.05 (CGST 11.025 -> 11.03, SGST 11.025 -> 11.03) -> Raw Total = 463.10
  // Rounded Grand Total = 463, Round Off = -0.10
  const bill = calculateBill({
    items: [{ price: 245, qty: 2 }],
    gstEnabled: true,
    gstRate: 5,
    pricesIncludeGst: false,
    discount: { type: "percentage", value: 10 },
  });

  assert(bill.grandTotal === 463, `Expected grandTotal 463, got ${bill.grandTotal}`);
  assert(bill.roundOff === -0.06, `Expected roundOff -0.06, got ${bill.roundOff}`);

  // Split payment validation: Cash 200 + UPI 263 = 463
  const splitCash = 200;
  const splitUpi = 263;
  assert(splitCash + splitUpi === bill.grandTotal, "Split cash and UPI equals grand total");

  console.log("✓ All Phase 5 POS & Billing validation tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
