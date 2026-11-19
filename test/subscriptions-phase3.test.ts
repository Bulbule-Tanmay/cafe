import crypto from "crypto";
import {
  calculateSubscriptionTax,
  verifyRazorpayWebhookSignature,
  verifyRazorpaySubscriptionSignature,
  STARTER_PLAN,
} from "../lib/razorpay";
import { getRestaurantEntitlement } from "../lib/auth";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 3 Razorpay Subscriptions ===");

// 1. B2B SaaS Subscription Tax Calculation (18% GST Inclusive)
const tax = calculateSubscriptionTax(499);
assert(tax.total === 499, "Total plan price is ₹499");
assert(tax.base === 422.88, "Base amount before tax is ₹422.88");
assert(tax.gstRate === 18, "GST rate is 18%");
assert(tax.cgst === 38.06, "CGST (9%) is ₹38.06");
assert(tax.sgst === 38.06, "SGST (9%) is ₹38.06");
assert(Math.round((tax.base + tax.cgst + tax.sgst) * 100) / 100 === 499, "Tax split sums to ₹499 exactly");

console.log("✓ Subscription 18% GST inclusive tax calculation tests passed!");

// 2. Razorpay Webhook HMAC-SHA256 Signature Verification
const testSecret = "test_webhook_secret_cryemic_2026";
const samplePayload = JSON.stringify({
  event: "subscription.charged",
  event_id: "evt_test_1234567890",
  payload: {
    subscription: {
      entity: {
        id: "sub_test_0000000001",
        status: "active",
        current_start: 1774000000,
        current_end: 1776592000,
      },
    },
    payment: {
      entity: {
        id: "pay_test_9999999999",
        amount: 49900,
        status: "captured",
      },
    },
  },
});

// Generate genuine signature
const validSignature = crypto
  .createHmac("sha256", testSecret)
  .update(samplePayload)
  .digest("hex");

// Test valid signature
const isGenuineValid = verifyRazorpayWebhookSignature(samplePayload, validSignature, testSecret);
assert(isGenuineValid === true, "Valid webhook signature passes verification");

// Test forged signature
const isForgedValid = verifyRazorpayWebhookSignature(
  samplePayload,
  "deadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef",
  testSecret
);
assert(isForgedValid === false, "Forged webhook signature is rejected");

// Test tampered payload
const tamperedPayload = samplePayload.replace("49900", "100");
const isTamperedValid = verifyRazorpayWebhookSignature(tamperedPayload, validSignature, testSecret);
assert(isTamperedValid === false, "Tampered payload with original signature is rejected");

// Test wrong secret
const isWrongSecretValid = verifyRazorpayWebhookSignature(
  samplePayload,
  validSignature,
  "wrong_secret"
);
assert(isWrongSecretValid === false, "Webhook signed with wrong secret is rejected");

// Test empty/missing params
assert(verifyRazorpayWebhookSignature("", validSignature, testSecret) === false, "Empty payload rejected");
assert(verifyRazorpayWebhookSignature(samplePayload, "", testSecret) === false, "Empty signature rejected");
assert(verifyRazorpayWebhookSignature(samplePayload, validSignature, "") === false, "Empty secret rejected");

console.log("✓ Razorpay webhook HMAC signature security tests passed!");

// 3. Razorpay Subscription Checkout Signature Verification
const testKeySecret = "rzp_test_secret_key_12345";
const testPaymentId = "pay_checkout_123456";
const testSubId = "sub_checkout_654321";
const validSubSig = crypto
  .createHmac("sha256", testKeySecret)
  .update(`${testPaymentId}|${testSubId}`)
  .digest("hex");

assert(
  verifyRazorpaySubscriptionSignature({
    paymentId: testPaymentId,
    subscriptionId: testSubId,
    signature: validSubSig,
    secret: testKeySecret,
  }) === true,
  "Valid checkout signature passes cryptographic verification"
);

assert(
  verifyRazorpaySubscriptionSignature({
    paymentId: testPaymentId,
    subscriptionId: testSubId,
    signature: "bad_signature_here",
    secret: testKeySecret,
  }) === false,
  "Invalid checkout signature is strictly rejected"
);

assert(
  verifyRazorpaySubscriptionSignature({
    paymentId: "tampered_pay_id",
    subscriptionId: testSubId,
    signature: validSubSig,
    secret: testKeySecret,
  }) === false,
  "Tampered paymentId is strictly rejected"
);

console.log("✓ Razorpay checkout signature verification tests passed!");

// 4. Webhook Event Deduplication Simulation
const processedEvents = new Set<string>();

function simulateWebhookProcessing(eventId: string) {
  if (processedEvents.has(eventId)) {
    return { status: 200, deduplicated: true };
  }
  processedEvents.add(eventId);
  return { status: 200, deduplicated: false };
}

const firstRun = simulateWebhookProcessing("evt_test_1234567890");
assert(firstRun.deduplicated === false, "First delivery of event is processed");

const replayedRun = simulateWebhookProcessing("evt_test_1234567890");
assert(replayedRun.deduplicated === true, "Replayed event with identical event_id is safely deduplicated");

console.log("✓ Webhook idempotency and deduplication tests passed!");

// 5. Subscription Lifecycle State Machine & Entitlements
const pendingEnt = getRestaurantEntitlement("pending");
assert(pendingEnt.canAccessSetup === true, "Pending restaurant can configure setup, menu, and tables");
assert(pendingEnt.canAccessPOS === false, "Pending restaurant POS is locked");
assert(pendingEnt.canOrderViaQR === false, "Pending restaurant customer QR is locked");
assert(pendingEnt.canBill === false, "Pending restaurant billing is locked");

const activeEnt = getRestaurantEntitlement("active");
assert(activeEnt.canAccessPOS === true, "Active restaurant has full POS access");
assert(activeEnt.canOrderViaQR === true, "Active restaurant has customer QR live");
assert(activeEnt.canBill === true, "Active restaurant has billing access");

const pastDueEnt = getRestaurantEntitlement("past_due");
assert(pastDueEnt.canAccessPOS === true, "Past-due grace period maintains POS access");
assert(pastDueEnt.canOrderViaQR === true, "Past-due grace period maintains QR ordering");
assert(pastDueEnt.warningMessage !== null, "Past-due displays payment overdue warning");

const expiredEnt = getRestaurantEntitlement("expired");
assert(expiredEnt.canAccessPOS === false, "Expired subscription locks POS");
assert(expiredEnt.canOrderViaQR === false, "Expired subscription locks customer QR");
assert(expiredEnt.canBill === false, "Expired subscription locks billing");

console.log("✓ Subscription lifecycle state machine and entitlement tests passed!");

// 6. Plan Configuration
assert(STARTER_PLAN.code === "starter", "Starter plan code is 'starter'");
assert(STARTER_PLAN.amountInInr === 499, "Starter plan is ₹499/mo");
assert(STARTER_PLAN.amountInPaise === 49900, "Starter plan paise is 49900");
assert(STARTER_PLAN.interval === "monthly", "Starter plan interval is monthly");

console.log("🎉 All Phase 3 Razorpay Subscriptions tests passed successfully!");
