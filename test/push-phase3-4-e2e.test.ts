import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

process.env.SUPABASE_URL = "https://mock-supabase-p34.local";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://mock-supabase-p34.local";
process.env.SUPABASE_SERVICE_ROLE_KEY = "mock-service-role-key";

const TOTAL_SUBS = 1250;
const fakeSubs = Array.from({ length: TOTAL_SUBS }, (_, i) => ({
  id: `sub-${String(i).padStart(4, "0")}`,
  restaurant_id: "rest-big",
  customer_id: null,
  endpoint: `https://fcm.googleapis.com/fcm/send/dev-${i}`,
  p256dh: `k-${i}`,
  auth: `a-${i}`,
  is_active: true,
  marketing_consent: true,
  is_staff_test: false,
}));

const insertedRecipients: Array<Record<string, unknown>> = [];
let rangeCalls = 0;

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
  if (!urlStr.startsWith("https://mock-supabase-p34.local/rest/v1/")) {
    return originalFetch(input, init);
  }

  const url = new URL(urlStr);
  const table = url.pathname.replace("/rest/v1/", "");
  const method = (init?.method || "GET").toUpperCase();
  const accept = new Headers(init?.headers).get("accept") || "";
  const wantsSingle = accept.includes("application/vnd.pgrst.object+json");

  if (table === "restaurants" && method === "GET") {
    const rest = { id: "rest-big", slug: "big-cafe" };
    return new Response(JSON.stringify(wantsSingle ? rest : [rest]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (table === "campaigns" && method === "GET") {
    const camp = { id: "camp-1", restaurant_id: "rest-big", audience: "all", status: "queued" };
    return new Response(JSON.stringify(wantsSingle ? camp : [camp]), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (table === "campaigns" && method === "PATCH") {
    return new Response(JSON.stringify({ id: "camp-1" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (table === "push_subscriptions" && method === "GET") {
    const offsetParam = url.searchParams.get("offset");
    const limitParam = url.searchParams.get("limit");
    const rangeHeader = new Headers(init?.headers).get("range") || "";
    if (offsetParam !== null && limitParam !== null) {
      rangeCalls++;
      const start = Number(offsetParam);
      const count = Number(limitParam);
      const slice = fakeSubs.slice(start, start + count);
      return new Response(JSON.stringify(slice), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (rangeHeader) {
      rangeCalls++;
      const [startStr, endStr] = rangeHeader.split("-");
      const slice = fakeSubs.slice(Number(startStr), Number(endStr) + 1);
      return new Response(JSON.stringify(slice), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(null), {
      status: 406,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (table === "push_subscriptions" && method === "POST") {
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    const saved = { id: "sub-rl", ...body };
    return new Response(JSON.stringify(wantsSingle ? saved : [saved]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (table === "campaign_recipients" && method === "POST") {
    const body = init?.body ? JSON.parse(String(init.body)) : [];
    const arr = Array.isArray(body) ? body : [body];
    insertedRecipients.push(...arr);
    return new Response(JSON.stringify(arr), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } });
};

async function run() {
  console.log("=== Testing Phase 3 & 4 Web Push Delivery Engine & Tracking ===");

  const { isAllowedPushEndpoint, normalizeAndValidateDeepLink } = await import(
    "../features/marketing/validations"
  );
  const { getAudienceSubscriptions, enqueueCampaign } = await import(
    "../features/marketing/push-sender"
  );
  const { subscribePushAction } = await import("../features/marketing/actions");

  // 1. Endpoint allowlist
  assert.equal(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/abc"), true);
  assert.equal(isAllowedPushEndpoint("https://android.googleapis.com/gcm/send/abc"), true);
  assert.equal(isAllowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/abc"), true);
  assert.equal(isAllowedPushEndpoint("https://wns2-bn3p.notify.windows.com/w/?token=abc"), true);
  assert.equal(isAllowedPushEndpoint("https://web.push.apple.com/abc"), true);
  assert.equal(isAllowedPushEndpoint("http://fcm.googleapis.com/fcm/send/abc"), false, "Must reject HTTP");
  assert.equal(isAllowedPushEndpoint("https://evil.example.com/fcm.googleapis.com"), false, "Must reject spoofed host");
  assert.equal(isAllowedPushEndpoint("https://localhost:3000/push"), false, "Must reject localhost");
  console.log("  ✓ Push endpoint allowlist accepts only HTTPS known push services");

  // 2. Deep link validation (own domain allowed, external rejected)
  assert.deepEqual(normalizeAndValidateDeepLink(""), { valid: true, value: null });
  assert.deepEqual(normalizeAndValidateDeepLink("/cafe-alpha"), { valid: true, value: "/cafe-alpha" });
  assert.deepEqual(normalizeAndValidateDeepLink("https://cryemic.in/cafe-alpha?promo=1"), {
    valid: true,
    value: "/cafe-alpha?promo=1",
  });
  assert.deepEqual(normalizeAndValidateDeepLink("https://www.cryemic.in/cafe-alpha/offers"), {
    valid: true,
    value: "/cafe-alpha/offers",
  });
  assert.equal(normalizeAndValidateDeepLink("https://evil.com/phish").valid, false);
  assert.equal(normalizeAndValidateDeepLink("http://cryemic.in/cafe-alpha").valid, false);
  assert.equal(normalizeAndValidateDeepLink("//evil.com/phish").valid, false);
  console.log("  ✓ Deep link validation allows own domain and rejects external links");

  // 3. Pagination past 1,000 subscribers
  const audience = await getAudienceSubscriptions("rest-big", "all");
  assert.equal(audience.length, TOTAL_SUBS, `Expected ${TOTAL_SUBS} subscribers, got ${audience.length}`);
  assert.ok(rangeCalls >= 3, `Expected >= 3 paginated range calls, got ${rangeCalls}`);

  const { recipientsCount } = await enqueueCampaign("camp-1", "rest-big");
  assert.equal(recipientsCount, TOTAL_SUBS);
  assert.equal(insertedRecipients.length, TOTAL_SUBS);
  console.log(`  ✓ Audience query & recipient enqueue paginated cleanly for ${TOTAL_SUBS} subscribers`);

  // 4. Subscribe rate limiting (max 10 per minute per café+endpoint)
  const rlEndpoint = "https://fcm.googleapis.com/fcm/send/rate-limit-test";
  let lastRes: { success: boolean; error?: string } = { success: true };
  for (let i = 0; i < 11; i++) {
    lastRes = await subscribePushAction("big-cafe", {
      endpoint: rlEndpoint,
      p256dh: "p",
      auth: "a",
      marketing_consent: false,
    });
  }
  assert.equal(lastRes.success, false, "11th rapid subscribe call should be rate-limited");
  console.log("  ✓ Subscribe rate limit blocks excessive requests");

  // 5. Verify migration 00026 SQL primitives
  const mig26 = fs.readFileSync(
    path.join(process.cwd(), "supabase", "migrations", "00026_push_engine_and_unique_clicks.sql"),
    "utf-8"
  );
  assert.ok(mig26.includes("for update skip locked"));
  assert.ok(mig26.includes("lease_until"));
  assert.ok(mig26.includes("claim_campaign_recipients"));
  assert.ok(mig26.includes("record_recipient_click"));

  // 6. Verify push-sender 401/403 non-deactivation, TTL/urgency, temporary-only retry
  const senderSrc = fs.readFileSync(path.join(process.cwd(), "features", "marketing", "push-sender.ts"), "utf-8");
  assert.ok(senderSrc.includes("vapidAuthError: true"));
  assert.ok(senderSrc.includes("TTL: 14400"));
  assert.ok(senderSrc.includes('urgency: "normal"'));
  assert.ok(senderSrc.includes("status_code.gte.500"));

  // 7. Verify orders/actions uses after(), Promise.allSettled, TTL 3600/high, and served fallback
  const orderActionsSrc = fs.readFileSync(path.join(process.cwd(), "features", "orders", "actions.ts"), "utf-8");
  assert.ok(orderActionsSrc.includes("after(async () =>"));
  assert.ok(orderActionsSrc.includes("Promise.allSettled"));
  assert.ok(orderActionsSrc.includes('status === "served" && currentOrder.status !== "ready"'));
  assert.ok(orderActionsSrc.includes('{ TTL: 3600, urgency: "high" }'));

  // 8. Verify sw.js v3, exact pathname focus, and pushsubscriptionchange
  const swSrc = fs.readFileSync(path.join(process.cwd(), "public", "sw.js"), "utf-8");
  assert.ok(swSrc.includes('const STATIC_CACHE_NAME = "cryemic-static-v3"'));
  assert.ok(swSrc.includes("clientUrl.pathname === resolvedTarget.pathname"));
  assert.ok(swSrc.includes('self.addEventListener("pushsubscriptionchange"'));
  assert.ok(swSrc.includes("/api/push/resubscribe"));

  // 9. Verify click route uses record_recipient_click and marketing dashboard uses "Accepted"
  const clickSrc = fs.readFileSync(path.join(process.cwd(), "app", "api", "track", "push-click", "route.ts"), "utf-8");
  assert.ok(clickSrc.includes("record_recipient_click"));
  assert.ok(clickSrc.includes("normalizeAndValidateDeepLink"));
  const dashSrc = fs.readFileSync(
    path.join(process.cwd(), "features", "marketing", "components", "marketing-dashboard.tsx"),
    "utf-8"
  );
  assert.ok(dashSrc.includes("accepted by push service"));
  console.log("  ✓ Migration 00026, after() order alerts, SW v3, click deduplication, and labels verified");

  globalThis.fetch = originalFetch;
  console.log("🎉 All Phase 3 & 4 Web Push E2E tests passed!");
}

run().catch((err) => {
  globalThis.fetch = originalFetch;
  console.error("❌ Phase 3 & 4 Web Push E2E test failed:", err);
  process.exit(1);
});
