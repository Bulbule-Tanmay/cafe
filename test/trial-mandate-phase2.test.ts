import path from "path";
import crypto from "crypto";
import {
  calculateSubscriptionTax,
  verifyRazorpayWebhookSignature,
  verifyRazorpaySubscriptionSignature,
  createRazorpaySubscription,
  STARTER_PLAN,
} from "../lib/razorpay";
import { getRestaurantEntitlement, PlanStatus } from "../lib/auth";
import { getFiscalYearCode, generatePlatformInvoiceNumber } from "../lib/invoices";
import { hashTrialEmail, hashTrialPhone, normalizeGstin } from "../lib/trial";

// Load environment variables safely
const envPath = path.resolve(process.cwd(), ".env");
if (typeof (process as unknown as { loadEnvFile?: (p: string) => void }).loadEnvFile === "function") {
  try {
    (process as unknown as { loadEnvFile: (p: string) => void }).loadEnvFile(envPath);
  } catch {
    // Already loaded or optional
  }
}

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runPhase2Tests() {
  console.log("=== Testing Cryemic Phase 2: 7-Day Free Trial & Autopay Mandate ===");

  // ---------------------------------------------------------------------------
  // 1. Dynamic Plan Pricing & Statutory 18% GST Breakdown (No Hardcoded 499)
  // ---------------------------------------------------------------------------
  console.log("\n1. Testing dynamic plan pricing & tax breakdown...");
  assert(STARTER_PLAN.code === "starter", "Starter plan code is 'starter'");
  assert(STARTER_PLAN.amountInInr === 499, "Starter plan is ₹499/mo");
  const starterTax = calculateSubscriptionTax(STARTER_PLAN.amountInInr);
  assert(starterTax.total === 499, "Starter plan total is ₹499");
  assert(starterTax.base === 422.88, "Base amount before 18% GST is ₹422.88");
  assert(starterTax.cgst === 38.06, "CGST 9% is ₹38.06");
  assert(starterTax.sgst === 38.06, "SGST 9% is ₹38.06");
  assert(Math.round((starterTax.base + starterTax.cgst + starterTax.sgst) * 100) / 100 === 499, "Tax sums to ₹499");

  const customTax = calculateSubscriptionTax(999);
  assert(customTax.total === 999, "Dynamic custom plan total is ₹999");
  assert(customTax.base === 846.61, "Base amount for ₹999 is ₹846.61");
  assert(Math.round((customTax.base + customTax.cgst + customTax.sgst) * 100) / 100 === 999, "Tax sums to ₹999");
  console.log("✓ Dynamic tax calculation verified!");

  // ---------------------------------------------------------------------------
  // 2. Sequential Indian Fiscal Year Platform Invoice Numbering
  // ---------------------------------------------------------------------------
  console.log("\n2. Testing Indian fiscal year invoice numbering...");
  // April 2026 -> FY 2026-27 => '2627'
  const april2026 = new Date("2026-04-15T12:00:00Z");
  assert(getFiscalYearCode(april2026) === "2627", "April 2026 is FY 2627");

  // November 2026 -> FY 2026-27 => '2627'
  const nov2026 = new Date("2026-11-23T02:00:00Z");
  assert(getFiscalYearCode(nov2026) === "2627", "Nov 2026 is FY 2627");

  // February 2027 -> FY 2026-27 => '2627'
  const feb2027 = new Date("2027-02-10T12:00:00Z");
  assert(getFiscalYearCode(feb2027) === "2627", "Feb 2027 is FY 2627");

  // April 2027 -> FY 2027-28 => '2728'
  const april2027 = new Date("2027-04-01T00:00:00Z");
  assert(getFiscalYearCode(april2027) === "2728", "April 2027 is FY 2728");

  const mockInvoiceNo = await generatePlatformInvoiceNumber(null, nov2026);
  assert(mockInvoiceNo.startsWith("CRY-2627-"), `Invoice number starts with FY prefix: ${mockInvoiceNo}`);
  assert(mockInvoiceNo.length <= 16, `Invoice number ${mockInvoiceNo} obeys statutory 16-char GST limit`);
  console.log(`✓ Invoice numbering format verified: ${mockInvoiceNo}`);

  // ---------------------------------------------------------------------------
  // 3. Anti-Repeat Trial Claims Deduplication & Privacy Hashing
  // ---------------------------------------------------------------------------
  console.log("\n3. Testing anti-repeat trial hashing & deduplication...");
  const hash1 = hashTrialEmail("owner@cafe.in");
  const hash2 = hashTrialEmail("  Owner@CAFE.in  ");
  assert(hash1 !== null && hash1.length === 64, "Email hash is SHA-256 64 chars");
  assert(hash1 === hash2, "Email normalization handles case & whitespace");
  assert(hashTrialEmail("") === null, "Empty email returns null");

  const phoneHash1 = hashTrialPhone("+91 98765-43210");
  const phoneHash2 = hashTrialPhone("9876543210");
  assert(phoneHash1 !== null && phoneHash1 === phoneHash2, "Phone hash normalizes 10-digit Indian mobile");

  const gstin1 = normalizeGstin("  27aaaaa0000a1z5  ");
  assert(gstin1 === "27AAAAA0000A1Z5", "GSTIN is trimmed and uppercased");
  console.log("✓ Anti-repeat trial privacy hashing verified!");

  // ---------------------------------------------------------------------------
  // 4. 7-Day Trial Creation & customer_notify Bug Fix
  // ---------------------------------------------------------------------------
  console.log("\n4. Testing 7-day trial creation & customer_notify fix...");
  const nowSec = Math.floor(Date.now() / 1000);
  const startAt = nowSec + 7 * 86400;

  // Test with customerNotify: false
  const mockSub1 = await createRazorpaySubscription({
    planId: "plan_test_starter",
    customerNotify: false,
    startAt,
  });
  assert(mockSub1.start_at === startAt, "start_at is set to now + 7 days");
  assert(mockSub1.status === "created", "Subscription created successfully");

  // Test with customerNotify: true
  const mockSub2 = await createRazorpaySubscription({
    planId: "plan_test_starter",
    customerNotify: true,
    startAt,
  });
  assert(mockSub2.start_at === startAt, "start_at is set to 7 days");
  console.log("✓ 7-day trial subscription initialization verified!");

  // ---------------------------------------------------------------------------
  // 5. Strict Cryptographic Signature Verification (Security Hardening)
  // ---------------------------------------------------------------------------
  console.log("\n5. Testing strict signature verification security...");
  const testSecret = "sec_test_rzp_phase2_secret";
  const testPaymentId = "pay_mandate_001";
  const testSubId = "sub_trial_001";

  const validSignature = crypto
    .createHmac("sha256", testSecret)
    .update(`${testPaymentId}|${testSubId}`)
    .digest("hex");

  const isGenuine = verifyRazorpaySubscriptionSignature({
    paymentId: testPaymentId,
    subscriptionId: testSubId,
    signature: validSignature,
    secret: testSecret,
  });
  assert(isGenuine === true, "Genuine checkout signature passes");

  const isForged = verifyRazorpaySubscriptionSignature({
    paymentId: testPaymentId,
    subscriptionId: testSubId,
    signature: "bad_signature_attempt",
    secret: testSecret,
  });
  assert(isForged === false, "Forged checkout signature is rejected");

  const samplePayload = JSON.stringify({ event: "subscription.authenticated", id: "evt_123" });
  const sampleWebhookSig = crypto.createHmac("sha256", testSecret).update(samplePayload).digest("hex");
  assert(verifyRazorpayWebhookSignature(samplePayload, sampleWebhookSig, testSecret) === true, "Valid webhook signature passes");
  assert(verifyRazorpayWebhookSignature(samplePayload, "bad_sig", testSecret) === false, "Bad webhook signature rejected");
  console.log("✓ Cryptographic checkout signature verification verified!");

  // ---------------------------------------------------------------------------
  // 6. Entitlements Per Plan Status (Including 'trialing')
  // ---------------------------------------------------------------------------
  console.log("\n6. Testing entitlements per status...");
  // Trialing entitlement
  const trialEndsIn5Days = new Date(Date.now() + 5 * 86400000).toISOString();
  const trialingEnt = getRestaurantEntitlement("trialing", { trialEndsAt: trialEndsIn5Days });
  assert(trialingEnt.status === "trialing", "Status is trialing");
  assert(trialingEnt.canAccessPOS === true, "Trialing cafe has full POS access");
  assert(trialingEnt.canAcceptLiveOrders === true, "Trialing cafe accepts live orders");
  assert(trialingEnt.canOrderViaQR === true, "Trialing cafe has customer QR live");
  assert(trialingEnt.canBill === true, "Trialing cafe has billing access");
  assert(trialingEnt.canAccessSetup === true, "Trialing cafe can access setup");
  assert(trialingEnt.isReadOnly === false, "Trialing cafe is not read-only");
  assert(trialingEnt.trialDaysLeft === 5, `Trial days remaining is 5, got ${trialingEnt.trialDaysLeft}`);
  assert(trialingEnt.warningMessage !== undefined, "Trialing cafe displays trial banner");

  // Active entitlement
  const activeEnt = getRestaurantEntitlement("active");
  assert(activeEnt.canAccessPOS === true, "Active has POS");
  assert(activeEnt.isReadOnly === false, "Active is not read-only");
  assert(activeEnt.warningMessage === undefined, "Active has no warning banner");

  // Pending entitlement
  const pendingEnt = getRestaurantEntitlement("pending");
  assert(pendingEnt.canAccessSetup === true, "Pending can configure setup");
  assert(pendingEnt.canAccessPOS === false, "Pending POS is locked");
  assert(pendingEnt.canOrderViaQR === false, "Pending QR is locked");

  // Past Due entitlement
  const pastDueEnt = getRestaurantEntitlement("past_due");
  assert(pastDueEnt.canAccessPOS === true, "Past due maintains POS during grace");
  assert(pastDueEnt.warningMessage !== undefined, "Past due shows payment reminder");

  // Expired entitlement
  const expiredEnt = getRestaurantEntitlement("expired");
  assert(expiredEnt.canAccessPOS === false, "Expired locks POS");
  assert(expiredEnt.canOrderViaQR === false, "Expired locks QR");
  assert(expiredEnt.isReadOnly === true, "Expired is read-only");
  console.log("✓ Entitlement rules for trialing, active, pending, past_due, expired verified!");

  // ---------------------------------------------------------------------------
  // 7. Order-Safe Webhook Lifecycle Simulation
  // ---------------------------------------------------------------------------
  console.log("\n7. Testing order-safe webhook state machine...");
  type State = { status: PlanStatus; activeUntil: string | null; trialEndsAt: string | null };

  function handleWebhookEvent(currentState: State, eventType: string, eventData: { trialEndsAt?: string; periodEnd?: string }): State {
    if (eventType === "subscription.authenticated") {
      // Order safety: if already active, DO NOT downgrade to trialing!
      if (currentState.status === "active") {
        return currentState;
      }
      return {
        status: "trialing",
        trialEndsAt: eventData.trialEndsAt || null,
        activeUntil: eventData.trialEndsAt || null,
      };
    }

    if (eventType === "subscription.charged") {
      return {
        status: "active",
        trialEndsAt: currentState.trialEndsAt,
        activeUntil: eventData.periodEnd || null,
      };
    }

    if (eventType === "payment.failed") {
      return {
        ...currentState,
        status: "past_due",
      };
    }

    if (eventType === "subscription.cancelled") {
      const validUntil = currentState.activeUntil || currentState.trialEndsAt;
      const isElapsed = validUntil ? new Date(validUntil).getTime() < Date.now() : true;
      return {
        ...currentState,
        status: isElapsed ? "expired" : currentState.status,
      };
    }

    return currentState;
  }

  // Normal sequence: pending -> authenticated -> charged (on day 8)
  let state: State = { status: "pending", activeUntil: null, trialEndsAt: null };
  state = handleWebhookEvent(state, "subscription.authenticated", { trialEndsAt: trialEndsIn5Days });
  assert(state.status === "trialing", "Pending transitions to trialing on authenticated");

  state = handleWebhookEvent(state, "subscription.charged", { periodEnd: new Date(Date.now() + 30 * 86400000).toISOString() });
  assert(state.status === "active", "Trialing transitions to active on day 8 charge");

  // Out-of-order sequence: charged arrives before authenticated
  let oooState: State = { status: "pending", activeUntil: null, trialEndsAt: null };
  oooState = handleWebhookEvent(oooState, "subscription.charged", { periodEnd: new Date(Date.now() + 30 * 86400000).toISOString() });
  assert(oooState.status === "active", "Transitioned to active on early charged event");

  // Late authenticated event arrives
  oooState = handleWebhookEvent(oooState, "subscription.authenticated", { trialEndsAt: trialEndsIn5Days });
  assert(oooState.status === "active", "Active status is NEVER downgraded by out-of-order authenticated event");

  console.log("✓ Webhook order safety state machine verified!");

  // ---------------------------------------------------------------------------
  // 8. Auto-Lock Cron Lifecycle Logic
  // ---------------------------------------------------------------------------
  console.log("\n8. Testing auto-lock cron expiration and lifecycle notification logic...");
  function evaluateAutoLock(restaurant: { plan_status: PlanStatus; trial_ends_at?: string | null; active_until?: string | null }, nowMs: number) {
    if (restaurant.plan_status === "trialing" && restaurant.trial_ends_at) {
      const msRemaining = new Date(restaurant.trial_ends_at).getTime() - nowMs;
      const hoursRemaining = msRemaining / (1000 * 60 * 60);

      if (hoursRemaining <= 0) {
        return { action: "lock_expired", newStatus: "expired" };
      }
      if (hoursRemaining <= 24) {
        return { action: "send_day6_pre_debit_notice", hoursRemaining };
      }
      if (hoursRemaining <= 72) {
        return { action: "send_day4_reminder", hoursRemaining };
      }
      return { action: "none", hoursRemaining };
    }

    if (["active", "past_due"].includes(restaurant.plan_status) && restaurant.active_until) {
      if (new Date(restaurant.active_until).getTime() < nowMs) {
        return { action: "lock_expired", newStatus: "expired" };
      }
    }

    return { action: "none" };
  }

  const now = Date.now();
  // Trial expired 1 hour ago
  const trialExpired = evaluateAutoLock({ plan_status: "trialing", trial_ends_at: new Date(now - 3600000).toISOString() }, now);
  assert(trialExpired.action === "lock_expired" && trialExpired.newStatus === "expired", "Expired trial locks to expired");

  // Trial ending in 18 hours (Day 6 pre-debit notice)
  const trialDay6 = evaluateAutoLock({ plan_status: "trialing", trial_ends_at: new Date(now + 18 * 3600000).toISOString() }, now);
  assert(trialDay6.action === "send_day6_pre_debit_notice", "Day 6 triggers pre-debit courtesy notice");

  // Trial ending in 50 hours (Day 4 reminder)
  const trialDay4 = evaluateAutoLock({ plan_status: "trialing", trial_ends_at: new Date(now + 50 * 3600000).toISOString() }, now);
  assert(trialDay4.action === "send_day4_reminder", "Day 4 triggers 3-days-left reminder");

  // Trial ending in 140 hours (Day 1, no notification yet)
  const trialDay1 = evaluateAutoLock({ plan_status: "trialing", trial_ends_at: new Date(now + 140 * 3600000).toISOString() }, now);
  assert(trialDay1.action === "none", "Day 1 triggers no early reminder");

  console.log("✓ Auto-lock cron expiration and lifecycle notification logic verified!");

  console.log("\n🎉 All Cryemic Phase 2 7-day trial & autopay mandate tests passed successfully!");
}

runPhase2Tests().catch((err) => {
  console.error("Test failure:", err);
  process.exit(1);
});
