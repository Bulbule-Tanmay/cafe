import { validateReturnUrl, getRestaurantEntitlement } from "../lib/auth";
import { safeJsonLd } from "../lib/html";
import { APP_CONFIG, getAppUrl, getMenuUrl, getReceiptUrl } from "../lib/config";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Security test assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 1 Security & Hardening ===");

// 1. Open-Redirect Prevention in validateReturnUrl
const openRedirectVectors = [
  "//attacker.com",
  "//attacker.com/path",
  "/\\attacker.com",
  "http://attacker.com",
  "https://attacker.com",
  "javascript:alert(1)",
  "javascript://alert(1)",
  "data:text/html,<script>alert(1)</script>",
  "mailto:victim@example.com",
  "   //spaces.com",
  "ftp://attacker.com",
];

for (const vector of openRedirectVectors) {
  const result = validateReturnUrl(vector);
  assert(
    result === "",
    `Open redirect vector '${vector}' must be rejected (returned: '${result}')`
  );
}

// Valid relative return URLs must be preserved
const validRelativeUrls = [
  "/admin",
  "/admin/restaurants/123",
  "/cafe-mocha/dashboard",
  "/cafe-mocha/dashboard/pos?table=2",
  "/cafe-mocha/dashboard/menu",
];

for (const url of validRelativeUrls) {
  const result = validateReturnUrl(url);
  assert(
    result === url,
    `Valid relative path '${url}' must be accepted (got: '${result}')`
  );
}

console.log("✓ Open-redirect validation tests passed!");

// 2. Stored XSS Neutralization in safeJsonLd
const maliciousPayloads = [
  { name: "</script><script>alert('XSS')</script>" },
  { description: "Delicious curry <script src='https://evil.com/xss.js'></script>" },
  { note: "<!-- HTML comment injection --> <img src=x onerror=alert(1)>" },
  { unicode: "Paragraph separator \u2028 and \u2029 line separator" },
];

for (const payload of maliciousPayloads) {
  const serialized = safeJsonLd(payload);
  assert(!serialized.includes("<script>"), "Raw <script> tags must not exist in serialized JSON-LD");
  assert(!serialized.includes("</script>"), "Raw </script> tags must not exist in serialized JSON-LD");
  assert(!serialized.includes("<img"), "Raw <img tags must not exist in serialized JSON-LD");
  assert(!serialized.includes("\u2028"), "Unescaped U+2028 must not exist in serialized JSON-LD");
  assert(!serialized.includes("\u2029"), "Unescaped U+2029 must not exist in serialized JSON-LD");
  if (JSON.stringify(payload).includes("<")) {
    assert(serialized.includes("\\u003c"), "Angle bracket '<' must be escaped to \\u003c");
  }
  if (JSON.stringify(payload).includes(">")) {
    assert(serialized.includes("\\u003e"), "Angle bracket '>' must be escaped to \\u003e");
  }
  if (JSON.stringify(payload).includes("\u2028")) {
    assert(serialized.includes("\\u2028"), "U+2028 must be escaped to \\u2028");
  }
  if (JSON.stringify(payload).includes("\u2029")) {
    assert(serialized.includes("\\u2029"), "U+2029 must be escaped to \\u2029");
  }
}

console.log("✓ JSON-LD XSS neutralization tests passed!");

// 3. Subscription Entitlement State Machine
const pendingEntitlement = getRestaurantEntitlement("pending");
assert(pendingEntitlement.canAccessSetup === true, "Pending restaurant can complete setup");
assert(pendingEntitlement.canAccessPOS === false, "Pending restaurant POS is locked");
assert(pendingEntitlement.canOrderViaQR === false, "Pending restaurant QR ordering is locked");
assert(pendingEntitlement.canBill === false, "Pending restaurant billing is locked");

const activeEntitlement = getRestaurantEntitlement("active");
assert(activeEntitlement.canAccessPOS === true, "Active restaurant has full POS access");
assert(activeEntitlement.canOrderViaQR === true, "Active restaurant has live QR ordering");
assert(activeEntitlement.canBill === true, "Active restaurant has billing access");

const pastDueEntitlement = getRestaurantEntitlement("past_due");
assert(pastDueEntitlement.canAccessPOS === true, "Past-due grace period maintains POS access");
assert(pastDueEntitlement.canOrderViaQR === true, "Past-due grace period maintains QR ordering");
assert(pastDueEntitlement.warningMessage !== undefined, "Past-due presents a warning message");

const expiredEntitlement = getRestaurantEntitlement("expired");
assert(expiredEntitlement.isReadOnly === true, "Expired restaurant is in read-only mode");
assert(expiredEntitlement.canOrderViaQR === false, "Expired restaurant QR ordering is paused");

const suspendedEntitlement = getRestaurantEntitlement("suspended");
assert(suspendedEntitlement.canOrderViaQR === false, "Suspended restaurant ordering is locked");
assert(suspendedEntitlement.isReadOnly === true, "Suspended restaurant is locked");

console.log("✓ Subscription entitlement state machine tests passed!");

// 4. Brand & Configuration Helpers
assert(APP_CONFIG.name === "Cryemic", "Brand name configured as Cryemic");
assert(getAppUrl("/cafe-mocha").startsWith("http"), "getAppUrl returns full URL");
assert(getMenuUrl("cafe-mocha", "table-1").endsWith("/cafe-mocha/table-1"), "getMenuUrl includes table");
assert(getReceiptUrl("token-123").endsWith("/receipt/token-123"), "getReceiptUrl includes token");

console.log("✓ Brand configuration and URL routing tests passed!");

console.log("🎉 All Phase 1 Security & Hardening tests passed successfully!");
