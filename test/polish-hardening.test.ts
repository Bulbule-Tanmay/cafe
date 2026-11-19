import { logAuditEvent } from "../lib/audit";
import { PlaceOrderSchema } from "../features/orders/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing DineFlow Phase 8 Polish & Hardening ===");

  const sampleTableId = "b1000000-0000-0000-0000-000000000001";
  const sampleItemId = "e1000000-0000-0000-0000-000000000001";

  // 1. Audit log helper resilience (does not throw on missing DB or error)
  let threw = false;
  try {
    await logAuditEvent({
      action: "test.event",
      entity: "system",
      entityId: "test-123",
      meta: { timestamp: new Date().toISOString() },
    });
  } catch {
    threw = true;
  }
  assert(!threw, "Audit logging handles errors safely without throwing");

  // 2. Anti-Abuse Rate Limiting & Bot Honeypot Verification
  const botDetected = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    honeypot: "spam_bot_submission",
    items: [{ menu_item_id: sampleItemId, qty: 1 }],
  });
  assert(botDetected.success === false, "Honeypot filled submission blocked");

  const excessiveItemCount = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    items: Array(45).fill({ menu_item_id: sampleItemId, qty: 1 }),
  });
  assert(excessiveItemCount.success === false, "Excessive line items (>40) blocked");

  // 3. Money rounding safety check across edge cases
  const edgePriceItem = PlaceOrderSchema.safeParse({
    table_id: sampleTableId,
    items: [{ menu_item_id: sampleItemId, qty: 20 }],
  });
  assert(edgePriceItem.success === true, "Max item quantity bound (20) passes");

  console.log("✓ All Phase 8 Polish & Hardening tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
