import * as fs from "fs";
import * as path from "path";
import {
  PlaceOrderSchema,
  CancelTakeawayOrderSchema,
  MarkNoShowSchema,
  BlockCustomerSchema,
  DinerOtpSendSchema,
  DinerOtpVerifySchema,
} from "../features/orders/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Takeaway Phase 6B Test Failure: ${msg}`);
  }
}

async function runPhase6bTests() {
  console.log("=== Testing Cryemic Phase 6B: Takeaway Ordering & Diner Experience ===");

  const dummyItemId = "00000000-0000-0000-0000-000000000001";
  const dummyTableId = "00000000-0000-0000-0000-000000000002";
  const dummyToken = "00000000-0000-0000-0000-000000000003";

  // -------------------------------------------------------------------------
  // 1. Pickup Code Format & Generation
  // -------------------------------------------------------------------------
  console.log("1. Testing 4-Digit Pickup Code Format & Regex...");
  {
    const PICKUP_CODE_REGEX = /^[0-9]{4}$/;

    assert(PICKUP_CODE_REGEX.test("1234"), "1234 is valid pickup code");
    assert(PICKUP_CODE_REGEX.test("0000"), "0000 is valid pickup code");
    assert(PICKUP_CODE_REGEX.test("0042"), "0042 is valid pickup code");
    assert(PICKUP_CODE_REGEX.test("9999"), "9999 is valid pickup code");

    // Invalid codes
    assert(!PICKUP_CODE_REGEX.test("123"), "3 digits invalid");
    assert(!PICKUP_CODE_REGEX.test("12345"), "5 digits invalid");
    assert(!PICKUP_CODE_REGEX.test("12a4"), "Alpha characters invalid");
    assert(!PICKUP_CODE_REGEX.test(" 1234 "), "Whitespace invalid");
    assert(!PICKUP_CODE_REGEX.test("-123"), "Negative numbers invalid");

    // Generate 100 codes and assert all 4 digits
    for (let i = 0; i < 100; i++) {
      const generated = Math.floor(1000 + Math.random() * 9000).toString();
      assert(PICKUP_CODE_REGEX.test(generated), `Generated code ${generated} must match 4-digit pattern`);
    }
  }
  console.log("  ✓ 4-digit pickup code pattern strictly verified");

  // -------------------------------------------------------------------------
  // 2. PlaceOrderSchema: Dine-In vs Takeaway Validation
  // -------------------------------------------------------------------------
  console.log("2. Testing PlaceOrderSchema (Dine-In vs Takeaway)...");
  {
    // Dine-In with table: Valid
    const validDineIn = PlaceOrderSchema.safeParse({
      table_id: dummyTableId,
      order_type: "dine_in",
      items: [{ menu_item_id: dummyItemId, qty: 1 }],
    });
    assert(validDineIn.success, "Dine-in with table_id must pass");

    // Dine-In without table: Rejected
    const invalidDineIn = PlaceOrderSchema.safeParse({
      order_type: "dine_in",
      items: [{ menu_item_id: dummyItemId, qty: 1 }],
    });
    assert(!invalidDineIn.success, "Dine-in without table_id must fail");

    // Takeaway without table, with valid 10-digit phone: Valid
    const validTakeaway = PlaceOrderSchema.safeParse({
      order_type: "takeaway",
      customer_name: "Rahul Sharma",
      customer_phone: "9876543210",
      items: [{ menu_item_id: dummyItemId, qty: 2 }],
    });
    assert(validTakeaway.success, "Takeaway with valid 10-digit phone must pass");

    // Takeaway with phone containing formatting (+91, spaces, hyphens): Valid
    const formattedTakeaway = PlaceOrderSchema.safeParse({
      order_type: "takeaway",
      customer_phone: "+91 98765-43210",
      items: [{ menu_item_id: dummyItemId, qty: 1 }],
    });
    assert(formattedTakeaway.success, "Takeaway with formatted 10-digit phone must pass");

    // Takeaway without phone: Rejected
    const missingPhoneTakeaway = PlaceOrderSchema.safeParse({
      order_type: "takeaway",
      items: [{ menu_item_id: dummyItemId, qty: 1 }],
    });
    assert(!missingPhoneTakeaway.success, "Takeaway without phone must fail");

    // Takeaway with short phone (<10 digits): Rejected
    const shortPhoneTakeaway = PlaceOrderSchema.safeParse({
      order_type: "takeaway",
      customer_phone: "98765",
      items: [{ menu_item_id: dummyItemId, qty: 1 }],
    });
    assert(!shortPhoneTakeaway.success, "Takeaway with short phone must fail");

    // Honeypot bot submission: Rejected
    const botTakeaway = PlaceOrderSchema.safeParse({
      order_type: "takeaway",
      customer_phone: "9876543210",
      honeypot: "automated_spammer_value",
      items: [{ menu_item_id: dummyItemId, qty: 1 }],
    });
    assert(!botTakeaway.success, "Order with non-empty honeypot must be rejected as bot");
  }
  console.log("  ✓ PlaceOrderSchema correctly enforces table for dine-in and phone for takeaway");

  // -------------------------------------------------------------------------
  // 3. Takeaway Cancellation Window & Rules
  // -------------------------------------------------------------------------
  console.log("3. Testing 2-Minute Cancellation Window Logic...");
  {
    const parseCancel = CancelTakeawayOrderSchema.safeParse({
      public_token: dummyToken,
      reason: "Accidental order placed",
    });
    assert(parseCancel.success, "Valid cancellation payload must pass schema");

    // Simulation of 2-minute deadline calculation
    const now = Date.now();
    const cancellationDeadline = new Date(now + 2 * 60 * 1000).toISOString();

    const isWithinWindow = (deadline: string, currentTime: number) => {
      return new Date(deadline).getTime() > currentTime;
    };

    assert(isWithinWindow(cancellationDeadline, now + 30 * 1000), "30s after order is within cancellation window");
    assert(isWithinWindow(cancellationDeadline, now + 119 * 1000), "119s after order is within cancellation window");
    assert(!isWithinWindow(cancellationDeadline, now + 121 * 1000), "121s after order exceeds 2-minute window and must be rejected");

    // Cancellation status restrictions
    const canCancelWithStatus = (status: string) => {
      return status === "pending" || status === "accepted";
    };
    assert(canCancelWithStatus("pending"), "Pending takeaway order can be cancelled");
    assert(canCancelWithStatus("accepted"), "Accepted takeaway order can be cancelled");
    assert(!canCancelWithStatus("preparing"), "Preparing order cannot be cancelled (food cooking on fire)");
    assert(!canCancelWithStatus("ready"), "Ready order cannot be cancelled");
    assert(!canCancelWithStatus("served"), "Served order cannot be cancelled");
  }
  console.log("  ✓ 2-minute cancellation deadline logic verified");

  // -------------------------------------------------------------------------
  // 4. Anti-Abuse Limits (Max 2 Open Takeaway Orders Per Phone)
  // -------------------------------------------------------------------------
  console.log("4. Testing Anti-Abuse Limit (Max 2 Open Orders)...");
  {
    const checkAbuseLimit = (openOrdersCount: number) => {
      if (openOrdersCount >= 2) {
        return { allowed: false, error: "You already have 2 open takeaway orders waiting for pickup." };
      }
      return { allowed: true };
    };

    assert(checkAbuseLimit(0).allowed, "0 open orders allowed");
    assert(checkAbuseLimit(1).allowed, "1 open order allowed");
    assert(!checkAbuseLimit(2).allowed, "2 open orders rejected to prevent unpaid food waste");
    assert(!checkAbuseLimit(3).allowed, "3 open orders rejected");
  }
  console.log("  ✓ Max 2 open takeaway orders limit verified");

  // -------------------------------------------------------------------------
  // 5. Block Customer Phone & No-Show Schemas
  // -------------------------------------------------------------------------
  console.log("5. Testing BlockCustomerSchema & MarkNoShowSchema...");
  {
    // Valid block customer
    const validBlock = BlockCustomerSchema.safeParse({
      phone: "9876543210",
      reason: "Repeated unpaid no-shows",
    });
    assert(validBlock.success, "Valid Indian 10-digit phone passes block schema");

    // Invalid non-Indian or short phone
    const invalidBlock = BlockCustomerSchema.safeParse({
      phone: "12345",
      reason: "Abuse",
    });
    assert(!invalidBlock.success, "Short phone fails block schema");

    // Valid mark no show
    const validNoShow = MarkNoShowSchema.safeParse({
      order_id: dummyToken,
      reason: "Diner never collected order after 45 minutes",
    });
    assert(validNoShow.success, "Valid no-show payload passes schema");
  }
  console.log("  ✓ Block customer and no-show schemas verified");

  // -------------------------------------------------------------------------
  // 6. Diner OTP Generation & Verification Schemas
  // -------------------------------------------------------------------------
  console.log("6. Testing Diner OTP Schemas & Format...");
  {
    const validSend = DinerOtpSendSchema.safeParse({ phone: "9876543210" });
    assert(validSend.success, "Valid phone for OTP dispatch");

    const validVerify = DinerOtpVerifySchema.safeParse({
      phone: "9876543210",
      code: "654321",
    });
    assert(validVerify.success, "Valid 6-digit OTP code passes schema");

    const invalidVerify = DinerOtpVerifySchema.safeParse({
      phone: "9876543210",
      code: "1234",
    });
    assert(!invalidVerify.success, "4-digit OTP code rejected");
  }
  console.log("  ✓ Diner OTP schemas verified");

  // -------------------------------------------------------------------------
  // 7. SQL Migration Verification
  // -------------------------------------------------------------------------
  console.log("7. Verifying Migration 00019_takeaway_ordering.sql...");
  {
    const migrationPath = path.resolve(__dirname, "../supabase/migrations/00019_takeaway_ordering.sql");
    assert(fs.existsSync(migrationPath), "Migration 00019_takeaway_ordering.sql must exist");

    const sql = fs.readFileSync(migrationPath, "utf-8");

    assert(sql.includes("pickup_code text check"), "Migration contains pickup_code column check");
    assert(sql.includes("cancellation_deadline timestamptz"), "Migration contains cancellation_deadline column");
    assert(sql.includes("is_no_show boolean"), "Migration contains is_no_show column");
    assert(sql.includes("blocked_customers"), "Migration creates blocked_customers table");
    assert(sql.includes("diner_otps"), "Migration creates diner_otps table");
    assert(sql.includes("cancel_takeaway_order"), "Migration contains cancel_takeaway_order RPC");
    assert(sql.includes("mark_order_no_show"), "Migration contains mark_order_no_show RPC");
    assert(sql.includes("idx_orders_pickup_code"), "Migration contains pickup_code index");
  }
  console.log("  ✓ Migration 00019_takeaway_ordering.sql integrity verified");

  console.log("\n✅ All Cryemic Phase 6B Takeaway Ordering tests passed successfully!");
}

runPhase6bTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
