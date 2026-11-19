import {
  PlaceOrderSchema,
  UpdateOrderStatusSchema,
  CallWaiterSchema,
} from "../features/orders/validations";
import { calculateBill, formatINR } from "../lib/money";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing DineFlow Phase 4 Orders & Live Tracking Validations ===");

  const sampleTableId = "b1000000-0000-0000-0000-000000000001";
  const sampleItemId = "e1000000-0000-0000-0000-000000000001";
  const sampleModId = "d1000000-0000-0000-0000-000000000001";

  // 1. Valid PlaceOrderSchema
  const validOrder = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    customer_name: "Rahul Verma",
    customer_phone: "9876543210",
    note: "Please serve hot",
    honeypot: "",
    items: [
      {
        menu_item_id: sampleItemId,
        qty: 2,
        modifier_ids: [sampleModId],
        item_note: "Less sugar",
      },
    ],
  });
  assert(validOrder.success === true, "Valid order passes validation");

  // 2. Reject empty items
  const emptyItemsOrder = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    items: [],
  });
  assert(emptyItemsOrder.success === false, "Empty items order rejected");

  // 3. Reject invalid quantity
  const zeroQtyOrder = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    items: [
      {
        menu_item_id: sampleItemId,
        qty: 0,
        modifier_ids: [],
      },
    ],
  });
  assert(zeroQtyOrder.success === false, "Zero quantity order rejected");

  const excessiveQtyOrder = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    items: [
      {
        menu_item_id: sampleItemId,
        qty: 25,
        modifier_ids: [],
      },
    ],
  });
  assert(excessiveQtyOrder.success === false, "Excessive quantity (>20) rejected");

  // 4. Honeypot bot protection check
  const botOrder = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    honeypot: "spam_bot_input",
    items: [
      {
        menu_item_id: sampleItemId,
        qty: 1,
        modifier_ids: [],
      },
    ],
  });
  assert(botOrder.success === false, "Honeypot filled submission rejected as bot");

  // 5. UpdateOrderStatusSchema validation
  const validStatusUpdate = UpdateOrderStatusSchema.safeParse({
    order_id: "f1000000-0000-0000-0000-000000000001",
    status: "preparing",
  });
  assert(validStatusUpdate.success === true, "Valid status transition passes");

  const validRejection = UpdateOrderStatusSchema.safeParse({
    order_id: "f1000000-0000-0000-0000-000000000001",
    status: "cancelled",
    rejection_reason: "Item out of stock",
  });
  assert(validRejection.success === true, "Cancelled with reason passes");

  const invalidStatus = UpdateOrderStatusSchema.safeParse({
    order_id: "f1000000-0000-0000-0000-000000000001",
    status: "invalid_status",
  });
  assert(invalidStatus.success === false, "Invalid status rejected");

  // 6. CallWaiterSchema validation
  const validCallWaiter = CallWaiterSchema.safeParse({
    table_id: sampleTableId,
    type: "call_waiter",
  });
  assert(validCallWaiter.success === true, "Call waiter passes");

  const validRequestBill = CallWaiterSchema.safeParse({
    table_id: sampleTableId,
    type: "request_bill",
  });
  assert(validRequestBill.success === true, "Request bill passes");

  const invalidCallType = CallWaiterSchema.safeParse({
    table_id: sampleTableId,
    type: "order_more",
  });
  assert(invalidCallType.success === false, "Invalid call waiter type rejected");

  // 7. Money Calculation Verification for Customer Cart
  // 2 items @ ₹210 each + ₹45 oat milk modifier = (210 + 45) * 2 = 510
  // 5% GST = ₹25.50 (CGST 12.75 + SGST 12.75) -> raw total 535.50 -> rounded 536, roundOff +0.50
  const bill = calculateBill({
    items: [
      {
        price: 210,
        qty: 2,
        modifiersPrice: 45,
      },
    ],
    gstEnabled: true,
    gstRate: 5,
    pricesIncludeGst: false,
  });

  assert(bill.itemsSubtotal === 510, `Expected itemsSubtotal 510, got ${bill.itemsSubtotal}`);
  assert(bill.taxTotal === 25.5, `Expected taxTotal 25.5, got ${bill.taxTotal}`);
  assert(bill.grandTotal === 536, `Expected grandTotal 536, got ${bill.grandTotal}`);
  assert(bill.roundOff === 0.5, `Expected roundOff 0.5, got ${bill.roundOff}`);
  assert(formatINR(bill.grandTotal).includes("536"), "Formatted INR grand total check");

  console.log("✓ All Phase 4 Orders & Live Tracking validation tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
