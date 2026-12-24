import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

process.env.SUPABASE_URL = "https://mock-supabase-p2.local";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://mock-supabase-p2.local";
process.env.SUPABASE_SERVICE_ROLE_KEY = "mock-service-role-key";

type Row = Record<string, unknown>;

const nowIso = new Date().toISOString();
const db = {
  customers: [
    { id: "cust-vip", restaurant_id: "rest-1", visits: 5, total_spent: 2500, last_visit: nowIso },
    { id: "cust-new", restaurant_id: "rest-1", visits: 1, total_spent: 200, last_visit: nowIso },
  ] as Row[],
  push_subscriptions: [
    {
      id: "sub-eligible-vip",
      restaurant_id: "rest-1",
      customer_id: "cust-vip",
      endpoint: "https://fcm.googleapis.com/fcm/send/vip-consent",
      p256dh: "k1",
      auth: "a1",
      is_active: true,
      marketing_consent: true,
      is_staff_test: false,
    },
    {
      id: "sub-order-only",
      restaurant_id: "rest-1",
      customer_id: "cust-vip",
      endpoint: "https://fcm.googleapis.com/fcm/send/order-only",
      p256dh: "k2",
      auth: "a2",
      is_active: true,
      marketing_consent: false,
      is_staff_test: false,
    },
    {
      id: "sub-staff-test",
      restaurant_id: "rest-1",
      customer_id: null,
      endpoint: "https://fcm.googleapis.com/fcm/send/staff-device",
      p256dh: "k3",
      auth: "a3",
      is_active: true,
      marketing_consent: true, // even if true, is_staff_test must exclude it
      is_staff_test: true,
    },
    {
      id: "sub-inactive",
      restaurant_id: "rest-1",
      customer_id: "cust-new",
      endpoint: "https://fcm.googleapis.com/fcm/send/inactive",
      p256dh: "k4",
      auth: "a4",
      is_active: false,
      marketing_consent: true,
      is_staff_test: false,
    },
  ] as Row[],
};

function matchesFilter(row: Row, key: string, expr: string): boolean {
  if (key === "or") {
    return (Number(row.visits) || 0) >= 3 || (Number(row.total_spent) || 0) >= 1000;
  }
  if (expr.startsWith("eq.")) {
    const val = expr.slice(3);
    if (val === "true") return row[key] === true;
    if (val === "false") return row[key] === false;
    return String(row[key] ?? "") === val;
  }
  if (expr.startsWith("gte.")) {
    return String(row[key] ?? "") >= expr.slice(4);
  }
  if (expr.startsWith("in.(") && expr.endsWith(")")) {
    const list = expr.slice(4, -1).split(",").map((s) => s.replace(/^"|"$/g, ""));
    return list.includes(String(row[key] ?? ""));
  }
  return true;
}

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
  if (!urlStr.startsWith("https://mock-supabase-p2.local/rest/v1/")) {
    return originalFetch(input, init);
  }

  const url = new URL(urlStr);
  const table = url.pathname.replace("/rest/v1/", "") as keyof typeof db;
  const rows = db[table] || [];
  const filters: Array<[string, string]> = [];
  url.searchParams.forEach((v, k) => {
    if (k !== "select" && k !== "order" && k !== "limit") filters.push([k, v]);
  });
  const matched = rows.filter((r) => filters.every(([k, v]) => matchesFilter(r, k, v)));
  return new Response(JSON.stringify(matched), { status: 200, headers: { "Content-Type": "application/json" } });
};

async function run() {
  console.log("=== Testing Phase 2 Web Push E2E Behavior ===");

  const {
    getISTDayStartUTC,
    isISTQuietHours,
    getAudienceSubscriptions,
  } = await import("../features/marketing/push-sender");
  const { normalizeIndianPhone } = await import("../lib/phone");

  // 1. IST midnight reset boundary
  // 2026-12-24T19:00:00Z = 2026-12-25T00:30:00 IST -> IST day start is 2026-12-24T18:30:00Z
  const justAfterISTMidnight = new Date("2026-12-24T19:00:00.000Z");
  assert.equal(getISTDayStartUTC(justAfterISTMidnight).toISOString(), "2026-12-24T18:30:00.000Z");
  // 2026-12-24T18:00:00Z = 2026-12-24T23:30:00 IST -> IST day start is 2026-12-23T18:30:00Z
  const justBeforeISTMidnight = new Date("2026-12-24T18:00:00.000Z");
  assert.equal(getISTDayStartUTC(justBeforeISTMidnight).toISOString(), "2026-12-23T18:30:00.000Z");
  console.log("  ✓ getISTDayStartUTC resets at midnight IST, not UTC");

  // 2. Quiet hours boundaries
  assert.equal(isISTQuietHours(new Date("2026-12-24T16:29:00.000Z")).inQuietHours, false); // 21:59 IST
  assert.equal(isISTQuietHours(new Date("2026-12-24T16:30:00.000Z")).inQuietHours, true);  // 22:00 IST
  assert.equal(isISTQuietHours(new Date("2026-12-24T02:29:00.000Z")).inQuietHours, true);  // 07:59 IST
  assert.equal(isISTQuietHours(new Date("2026-12-24T02:30:00.000Z")).inQuietHours, false); // 08:00 IST
  console.log("  ✓ IST quiet hours boundaries (10 PM – 8 AM IST) verified");

  // 3. Audience filtering: explicit marketing_consent=true AND is_staff_test=false AND is_active=true
  const allAudience = await getAudienceSubscriptions("rest-1", "all");
  assert.deepEqual(allAudience.map((s) => s.id), ["sub-eligible-vip"]);

  const recentAudience = await getAudienceSubscriptions("rest-1", "recent_30");
  assert.deepEqual(recentAudience.map((s) => s.id), ["sub-eligible-vip"]);

  const vipAudience = await getAudienceSubscriptions("rest-1", "vip");
  assert.deepEqual(vipAudience.map((s) => s.id), ["sub-eligible-vip"]);
  console.log("  ✓ Audience excludes order-only, inactive, and staff test devices");

  // 4. Phone normalization consistency
  const variants = ["9876543210", "+91 98765 43210", "09876543210", "091-9876543210", "919876543210"];
  for (const v of variants) {
    const res = normalizeIndianPhone(v);
    assert.equal(res.isValid, true, `Should accept ${v}`);
    assert.equal(res.normalized, "919876543210", `Should normalize ${v} to 919876543210`);
  }
  console.log("  ✓ Phone normalization produces identical 91XXXXXXXXXX across formats");

  // 5. Verify sendTestNotificationAction requires targetEndpoint and is_staff_test
  const actionsSrc = fs.readFileSync(path.join(process.cwd(), "features", "marketing", "actions.ts"), "utf-8");
  assert.ok(actionsSrc.includes('if (!targetEndpoint || !targetEndpoint.startsWith("http"))'));
  assert.ok(actionsSrc.includes('.eq("is_staff_test", true)'));
  assert.ok(actionsSrc.includes("getISTDayStartUTC()"));

  // 6. Verify campaign-dialog passes currentEndpoint and refuses without it
  const dialogSrc = fs.readFileSync(
    path.join(process.cwd(), "features", "marketing", "components", "campaign-dialog.tsx"),
    "utf-8"
  );
  assert.ok(dialogSrc.includes("currentEndpoint"), "campaign-dialog must pass currentEndpoint");
  assert.ok(dialogSrc.includes("if (!currentEndpoint)"), "campaign-dialog must refuse without currentEndpoint");

  // 7. Verify quiet hours check at send time in worker
  const senderSrc = fs.readFileSync(
    path.join(process.cwd(), "features", "marketing", "push-sender.ts"),
    "utf-8"
  );
  assert.ok(
    senderSrc.includes("if (isISTQuietHours().inQuietHours)"),
    "claimAndProcessQueue must enforce quiet hours at send time"
  );

  // 8. Verify migration 00025 contents
  const mig25 = fs.readFileSync(
    path.join(process.cwd(), "supabase", "migrations", "00025_push_staff_test_phone_norm_and_cron.sql"),
    "utf-8"
  );
  assert.ok(mig25.includes("is_staff_test boolean not null default false"));
  assert.ok(mig25.includes("normalize_indian_phone"));
  assert.ok(mig25.includes("wallet_accounts"));
  assert.ok(mig25.includes("wallet_transactions"));
  assert.ok(mig25.includes("*/5 * * * *"));
  assert.ok(mig25.includes("vault.decrypted_secrets"));
  console.log("  ✓ Test push guards, quiet hours at send time, and migration 00025 verified");

  globalThis.fetch = originalFetch;
  console.log("🎉 All Phase 2 Web Push E2E behavioral tests passed!");
}

run().catch((err) => {
  globalThis.fetch = originalFetch;
  console.error("❌ Phase 2 Web Push E2E test failed:", err);
  process.exit(1);
});
