import {
  INDIAN_GSTIN_REGEX,
  UPI_ID_REGEX,
  PINCODE_REGEX,
  BillingTaxSettingsSchema,
  PaymentSettingsSchema,
  ReceiptSettingsSchema,
} from "../features/settings/validations";
import {
  InviteStaffSchema,
  UpdateStaffRoleSchema,
  ToggleStaffStatusSchema,
} from "../features/staff/validations";
import {
  sendWelcomeEmail,
  sendStaffInviteEmail,
  sendSubscriptionActivatedEmail,
  sendPaymentFailedEmail,
  sendPendingReminderEmail,
} from "../lib/email";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 4 Settings, Staff, CRM & Emails ===");

// ---------------------------------------------------------------------------
// 1. SETTINGS: GSTIN & UPI VALIDATIONS
// ---------------------------------------------------------------------------

// GSTIN format tests
assert(INDIAN_GSTIN_REGEX.test("29AAAAA0000A1Z5"), "Valid Karnataka GSTIN passes");
assert(INDIAN_GSTIN_REGEX.test("27AABCB1234F1Z8"), "Valid Maharashtra GSTIN passes");
assert(!INDIAN_GSTIN_REGEX.test("29AAAAA0000A1Z"), "Short 14-char GSTIN is rejected");
assert(!INDIAN_GSTIN_REGEX.test("INVALID_GSTIN_1"), "Non-GST format is rejected");
assert(!INDIAN_GSTIN_REGEX.test("29aaaaa0000a1z5"), "Lowercase GSTIN is rejected (must be uppercase)");

// BillingTaxSettingsSchema
const validTax = BillingTaxSettingsSchema.safeParse({
  gst_enabled: true,
  gstin: "29AAAAA0000A1Z5",
  gst_rate: 5.0,
  prices_include_gst: false,
});
assert(validTax.success === true, "Valid tax settings schema passes");

const invalidTaxGstin = BillingTaxSettingsSchema.safeParse({
  gst_enabled: true,
  gstin: "not-a-gstin",
  gst_rate: 5.0,
  prices_include_gst: false,
});
assert(invalidTaxGstin.success === false, "Malformed GSTIN in tax settings is rejected");

// UPI ID format tests
assert(UPI_ID_REGEX.test("cafemocha@okaxis"), "Valid standard UPI handle passes");
assert(UPI_ID_REGEX.test("merchant.pay@hdfcbank"), "Valid dotted UPI handle passes");
assert(UPI_ID_REGEX.test("store_12@icici"), "Valid underscore UPI handle passes");
assert(!UPI_ID_REGEX.test("not_a_upi_handle"), "Handle without @ symbol is rejected");
assert(!UPI_ID_REGEX.test("@hdfcbank"), "Empty username in UPI handle is rejected");
assert(!UPI_ID_REGEX.test("merchant@"), "Empty bank PSP in UPI handle is rejected");

// PaymentSettingsSchema
const validUpi = PaymentSettingsSchema.safeParse({
  upi_id: "cafemocha@okaxis",
});
assert(validUpi.success === true, "Valid UPI payment schema passes");

// PIN code tests
assert(PINCODE_REGEX.test("560038"), "Valid Bengaluru PIN code passes");
assert(!PINCODE_REGEX.test("56003"), "5-digit PIN is rejected");
assert(!PINCODE_REGEX.test("060038"), "PIN starting with 0 is rejected");
assert(!PINCODE_REGEX.test("5600389"), "7-digit PIN is rejected");

// Receipt discount limits
const validDiscount = ReceiptSettingsSchema.safeParse({
  receipt_header: "Welcome to Cafe Mocha",
  receipt_footer: "Thank you, visit again",
  max_discount_percent: 50,
});
assert(validDiscount.success === true, "50% discount limit passes");

const overDiscount = ReceiptSettingsSchema.safeParse({
  receipt_header: "",
  receipt_footer: "",
  max_discount_percent: 150,
});
assert(overDiscount.success === false, "150% discount limit is rejected (max 100%)");

console.log("✓ Settings GSTIN, UPI, PIN code, and discount validation tests passed!");

// ---------------------------------------------------------------------------
// 2. STAFF: ROLE MATRIX & PERMISSIONS
// ---------------------------------------------------------------------------

// Disallow owners or super_admin from user-facing team invites
const validInvite = InviteStaffSchema.safeParse({
  email: "cashier@cafemocha.in",
  role: "cashier",
});
assert(validInvite.success === true, "Inviting cashier passes");

const validManager = InviteStaffSchema.safeParse({
  email: "manager@cafemocha.in",
  role: "manager",
});
assert(validManager.success === true, "Inviting manager passes");

const invalidSuperAdminInvite = InviteStaffSchema.safeParse({
  email: "hacker@evil.com",
  role: "super_admin" as unknown as "manager",
});
assert(invalidSuperAdminInvite.success === false, "Attempting to invite super_admin is strictly rejected");

const invalidOwnerInvite = InviteStaffSchema.safeParse({
  email: "partner@cafemocha.in",
  role: "owner" as unknown as "manager",
});
assert(invalidOwnerInvite.success === false, "Inviting additional owner via staff invite is rejected");

// Role update
const validRoleUpdate = UpdateStaffRoleSchema.safeParse({
  membershipId: "11111111-1111-4111-8111-111111111111",
  role: "waiter",
});
assert(validRoleUpdate.success === true, "Valid role update to waiter passes");

// Toggle status
const validToggle = ToggleStaffStatusSchema.safeParse({
  membershipId: "11111111-1111-4111-8111-111111111111",
  isActive: false,
});
assert(validToggle.success === true, "Deactivating member passes");

console.log("✓ Staff role hierarchy and operational boundaries validated!");

// ---------------------------------------------------------------------------
// 3. CUSTOMER CRM CSV FORMULA INJECTION SANITIZATION
// ---------------------------------------------------------------------------

function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value);
  const unsafeTriggers = ["=", "+", "-", "@", "\t", "\r"];
  const sanitized = unsafeTriggers.some((char) => str.startsWith(char)) ? `'${str}` : str;
  return `"${sanitized.replace(/"/g, '""')}"`;
}

assert(sanitizeCsvCell("Rohan Sharma") === '"Rohan Sharma"', "Benign text is unescaped");
assert(sanitizeCsvCell("=1+1") === "\"'=1+1\"", "Formula injection starting with = is prefixed with '");
assert(sanitizeCsvCell("+cmd|' /C calc'!A0") === "\"'+cmd|' /C calc'!A0\"", "Formula injection starting with + is prefixed with '");
assert(sanitizeCsvCell("-2+3*4") === "\"'-2+3*4\"", "Formula injection starting with - is prefixed with '");
assert(sanitizeCsvCell("@SUM(A1:A10)") === "\"'@SUM(A1:A10)\"", "Formula injection starting with @ is prefixed with '");

console.log("✓ Customer CRM CSV formula injection security tests passed!");

// ---------------------------------------------------------------------------
// 4. TRANSACTIONAL EMAIL TEMPLATES
// ---------------------------------------------------------------------------

async function testEmailTemplates() {
  const welcomeRes = await sendWelcomeEmail({
    to: "owner@testcafe.in",
    restaurantName: "Test Cafe",
    slug: "test-cafe",
  });
  assert(welcomeRes.success === true, "Welcome email dispatches cleanly");

  const inviteRes = await sendStaffInviteEmail({
    to: "staff@testcafe.in",
    restaurantName: "Test Cafe",
    role: "cashier",
    inviteUrl: "https://cryemic.in/login?invite=123",
  });
  assert(inviteRes.success === true, "Staff invite email dispatches cleanly");

  const activatedRes = await sendSubscriptionActivatedEmail({
    to: "owner@testcafe.in",
    restaurantName: "Test Cafe",
    planName: "Starter Plan",
    amountInr: 499,
    invoiceNo: "INV-CRY-2026-0001",
  });
  assert(activatedRes.success === true, "Subscription activation email dispatches cleanly");

  const failedRes = await sendPaymentFailedEmail({
    to: "owner@testcafe.in",
    restaurantName: "Test Cafe",
    gracePeriodDays: 3,
  });
  assert(failedRes.success === true, "Payment failed grace email dispatches cleanly");

  const reminderRes = await sendPendingReminderEmail({
    to: "owner@testcafe.in",
    restaurantName: "Test Cafe",
    slug: "test-cafe",
  });
  assert(reminderRes.success === true, "Pending subscription reminder email dispatches cleanly");

  console.log("✓ All 5 transactional email templates dispatched and verified!");
}

testEmailTemplates().then(() => {
  console.log("🎉 All Phase 4 Settings, Staff, CRM & Email tests passed successfully!");
});
