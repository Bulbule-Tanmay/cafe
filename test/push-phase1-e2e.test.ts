import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";

// Point Supabase admin client at an in-memory PostgREST fetch handler
process.env.SUPABASE_URL = "https://mock-supabase.local";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://mock-supabase.local";
process.env.SUPABASE_SERVICE_ROLE_KEY = "mock-service-role-key";

type Row = Record<string, unknown>;

const db = {
  restaurants: [
    { id: "rest-a", slug: "cafe-alpha", name: "Cafe Alpha" },
    { id: "rest-b", slug: "cafe-beta", name: "Cafe Beta" },
  ] as Row[],
  customers: [
    { id: "cust-real", restaurant_id: "rest-a", phone: "919876543210" },
  ] as Row[],
  orders: [
    {
      id: "ord-dinein-no-phone",
      restaurant_id: "rest-a",
      public_token: "tok_dinein_no_phone_123",
      customer_phone: null,
    },
    {
      id: "ord-with-phone",
      restaurant_id: "rest-a",
      public_token: "tok_with_phone_456",
      customer_phone: "919876543210",
    },
    {
      id: "ord-second",
      restaurant_id: "rest-a",
      public_token: "tok_second_order_789",
      customer_phone: null,
    },
  ] as Row[],
  push_subscriptions: [] as Row[],
  order_push_subscriptions: [] as Row[],
  push_opt_in_events: [] as Row[],
};

let seq = 1;
function nextId(prefix: string) {
  return `${prefix}-${seq++}`;
}

function matchesFilter(row: Row, key: string, expr: string): boolean {
  if (expr.startsWith("eq.")) {
    const val = expr.slice(3);
    if (val === "true") return row[key] === true;
    if (val === "false") return row[key] === false;
    return String(row[key] ?? "") === val;
  }
  return true;
}

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
  if (!urlStr.startsWith("https://mock-supabase.local/rest/v1/")) {
    return originalFetch(input, init);
  }

  const url = new URL(urlStr);
  const table = url.pathname.replace("/rest/v1/", "") as keyof typeof db;
  const rows = db[table];
  if (!rows) {
    return new Response(JSON.stringify({ message: `Unknown table ${table}` }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const method = (init?.method || "GET").toUpperCase();
  const filters: Array<[string, string]> = [];
  url.searchParams.forEach((v, k) => {
    if (k !== "select" && k !== "on_conflict" && k !== "columns" && k !== "order" && k !== "limit") {
      filters.push([k, v]);
    }
  });

  const matching = rows.filter((r) => filters.every(([k, v]) => matchesFilter(r, k, v)));
  const accept = new Headers(init?.headers).get("accept") || "";
  const prefer = new Headers(init?.headers).get("prefer") || "";
  const wantsSingle = accept.includes("application/vnd.pgrst.object+json");

  if (method === "GET") {
    const enriched = matching.map((r) => {
      if (table === "push_subscriptions" && (url.searchParams.get("select") || "").includes("restaurants!inner")) {
        const rest = db.restaurants.find((x) => x.id === r.restaurant_id);
        return { ...r, restaurants: rest ? { slug: rest.slug, name: rest.name } : null };
      }
      return r;
    });
    if (wantsSingle) {
      if (enriched.length === 0) {
        return new Response(JSON.stringify(null), { status: 406, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify(enriched[0]), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify(enriched), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  const body = init?.body ? JSON.parse(String(init.body)) : {};

  if (method === "POST") {
    const payload = Array.isArray(body) ? body : [body];
    const onConflict = (url.searchParams.get("on_conflict") || "").split(",").filter(Boolean);
    const results: Row[] = [];

    for (const item of payload) {
      let existing: Row | undefined;
      if (onConflict.length > 0 && prefer.includes("merge-duplicates")) {
        existing = rows.find((r) => onConflict.every((col) => r[col] === item[col]));
      }
      if (existing) {
        Object.assign(existing, item);
        results.push(existing);
      } else {
        const newRow = { id: item.id || nextId(table.slice(0, 3)), ...item };
        rows.push(newRow);
        results.push(newRow);
      }
    }

    if (wantsSingle) {
      return new Response(JSON.stringify(results[0]), { status: 201, headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify(results), { status: 201, headers: { "Content-Type": "application/json" } });
  }

  if (method === "PATCH") {
    for (const r of matching) {
      Object.assign(r, body);
    }
    if (wantsSingle) {
      if (matching.length === 0) {
        return new Response(JSON.stringify(null), { status: 406, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify(matching[0]), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify(matching), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  return new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } });
};

async function run() {
  console.log("=== Testing Phase 1 Web Push E2E Behavior ===");

  const { PushSubscriptionInputSchema } = await import("../features/marketing/validations");
  const {
    subscribePushAction,
    resyncPushSubscriptionAction,
    unsubscribePushAction,
    updateMarketingConsentAction,
    getPushSubscriptionStatusAction,
    getSubscribedCafesAction,
    recordPushOptInEventAction,
  } = await import("../features/marketing/actions");

  const endpoint = "https://fcm.googleapis.com/fcm/send/device-123";

  // 1. Schema strips client customer_phone and defaults marketing_consent to false
  const parsed = PushSubscriptionInputSchema.parse({
    endpoint,
    p256dh: "key-p256dh",
    auth: "key-auth",
    order_token: "tok_dinein_no_phone_123",
    customer_phone: "9876543210",
  } as Record<string, unknown>);
  assert.equal("customer_phone" in parsed, false, "Schema must strip customer_phone");
  assert.equal(parsed.marketing_consent, false, "marketing_consent must default to false");
  assert.equal(parsed.order_token, "tok_dinein_no_phone_123");
  console.log("  ✓ Validation strips customer_phone and defaults marketing_consent=false");

  // 2. Dine-in order with NO phone links subscription via order_token
  const sub1 = await subscribePushAction("cafe-alpha", {
    endpoint,
    p256dh: "p1",
    auth: "a1",
    order_token: "tok_dinein_no_phone_123",
    marketing_consent: false,
  });
  assert.equal(sub1.success, true);
  assert.equal(db.push_subscriptions.length, 1);
  assert.equal(db.push_subscriptions[0].customer_id, null, "No phone order should leave customer_id null");
  assert.equal(db.push_subscriptions[0].marketing_consent, false);
  assert.equal(db.order_push_subscriptions.length, 1);
  assert.equal(db.order_push_subscriptions[0].order_id, "ord-dinein-no-phone");
  console.log("  ✓ Dine-in order with no phone links to order_push_subscriptions via public_token");

  // 3. Passing a spoofed phone from client creates NO customer link
  const subSpoof = await subscribePushAction("cafe-alpha", {
    endpoint: "https://fcm.googleapis.com/fcm/send/attacker-999",
    p256dh: "p-att",
    auth: "a-att",
    marketing_consent: false,
    ...({ customer_phone: "9876543210" } as Record<string, unknown>),
  });
  assert.equal(subSpoof.success, true);
  const attackerRow = db.push_subscriptions.find((r) => r.endpoint === "https://fcm.googleapis.com/fcm/send/attacker-999");
  assert.equal(attackerRow?.customer_id, null, "Attacker must NOT link to victim customer via phone");
  console.log("  ✓ Client-supplied phone cannot hijack another customer's subscription");

  // 4. Server-derived customer_id from order WITH phone + explicit marketing consent preserved across re-subscribe
  const sub2 = await subscribePushAction("cafe-alpha", {
    endpoint,
    p256dh: "p1",
    auth: "a1",
    order_token: "tok_with_phone_456",
    marketing_consent: true,
  });
  assert.equal(sub2.success, true);
  const alphaRow = db.push_subscriptions.find((r) => r.restaurant_id === "rest-a" && r.endpoint === endpoint)!;
  assert.equal(alphaRow.customer_id, "cust-real");
  assert.equal(alphaRow.marketing_consent, true);

  // Re-subscribing with marketing_consent: false and no order_token must preserve existing link & consent
  await subscribePushAction("cafe-alpha", {
    endpoint,
    p256dh: "p2",
    auth: "a2",
    marketing_consent: false,
  });
  assert.equal(alphaRow.customer_id, "cust-real", "Must preserve customer_id");
  assert.equal(alphaRow.marketing_consent, true, "Must preserve explicit marketing_consent");
  console.log("  ✓ Server-derived customer_id and explicit consent preserved on update");

  // 5. Silent re-sync preserves customer_id/consent, links new order, and never reactivates unsubscribed rows
  const resyncActive = await resyncPushSubscriptionAction("cafe-alpha", {
    endpoint,
    p256dh: "p3",
    auth: "a3",
    order_token: "tok_second_order_789",
  });
  assert.equal(resyncActive.success, true);
  assert.equal(resyncActive.data?.synced, true);
  assert.equal(alphaRow.p256dh, "p3");
  assert.equal(alphaRow.customer_id, "cust-real");
  assert.equal(alphaRow.marketing_consent, true);
  assert.ok(
    db.order_push_subscriptions.some((l) => l.order_id === "ord-second" && l.subscription_id === alphaRow.id),
    "Active resync should link new order"
  );

  // Unknown endpoint must NOT be inserted by silent re-sync
  const resyncUnknown = await resyncPushSubscriptionAction("cafe-beta", {
    endpoint: "https://fcm.googleapis.com/fcm/send/unknown-ep",
    p256dh: "px",
    auth: "ax",
  });
  assert.equal(resyncUnknown.data?.synced, false);
  assert.equal(
    db.push_subscriptions.some((r) => r.endpoint === "https://fcm.googleapis.com/fcm/send/unknown-ep"),
    false,
    "Silent resync must not create new subscription rows"
  );
  console.log("  ✓ Silent re-sync updates keys safely and never inserts unknown endpoints");

  // 6. Multi-café isolation: same endpoint subscribed at cafe-alpha AND cafe-beta
  const statusBetaBefore = await getPushSubscriptionStatusAction("cafe-beta", endpoint);
  assert.equal(statusBetaBefore.data?.subscribed, false, "Beta must report false even though Alpha is subscribed");

  await subscribePushAction("cafe-beta", {
    endpoint,
    p256dh: "p3",
    auth: "a3",
    marketing_consent: false,
  });
  const betaRow = db.push_subscriptions.find((r) => r.restaurant_id === "rest-b" && r.endpoint === endpoint)!;
  assert.ok(betaRow, "Beta must have its own row");
  assert.equal(alphaRow.is_active, true, "Subscribing at Beta must keep Alpha active");

  const listBoth = await getSubscribedCafesAction(endpoint);
  assert.equal(listBoth.data?.cafes.length, 2, "Device should list both cafés");

  // Unsubscribe only from Alpha -> Beta stays active, and silent resync does NOT reactivate Alpha
  const unsubAlpha = await unsubscribePushAction("cafe-alpha", endpoint);
  assert.equal(unsubAlpha.success, true);
  assert.equal(alphaRow.is_active, false);
  assert.equal(betaRow.is_active, true, "Unsubscribing Alpha must leave Beta active");

  const resyncAfterUnsub = await resyncPushSubscriptionAction("cafe-alpha", {
    endpoint,
    p256dh: "p4",
    auth: "a4",
  });
  assert.equal(resyncAfterUnsub.data?.synced, false);
  assert.equal(alphaRow.is_active, false, "Silent resync must NEVER reactivate an unsubscribed row");

  const listOnlyBeta = await getSubscribedCafesAction(endpoint);
  assert.equal(listOnlyBeta.data?.cafes.length, 1);
  assert.equal(listOnlyBeta.data?.cafes[0].slug, "cafe-beta");
  console.log("  ✓ Per-café uniqueness, isolation, unsubscribe, and no-reactivation verified");

  // 7. Separate marketing consent toggle
  const consentOn = await updateMarketingConsentAction("cafe-beta", endpoint, true);
  assert.equal(consentOn.success, true);
  assert.equal(consentOn.data?.marketingConsent, true);
  const consentOff = await updateMarketingConsentAction("cafe-beta", endpoint, false);
  assert.equal(consentOff.success, true);
  assert.equal(consentOff.data?.marketingConsent, false);
  console.log("  ✓ Separate marketing consent toggle works");

  // 8. Opt-in funnel events
  const evOk = await recordPushOptInEventAction("cafe-alpha", "card_shown");
  assert.equal(evOk.success, true);
  const evBad = await recordPushOptInEventAction("cafe-alpha", "bogus" as "card_shown");
  assert.equal(evBad.success, false);
  assert.equal(db.push_opt_in_events.length, 1);
  console.log("  ✓ Opt-in funnel events accept valid types and reject invalid ones");

  // 9. Sanity-check push-sender deactivates ALL rows matching endpoint on 404/410
  const pushSenderSrc = fs.readFileSync(path.join(process.cwd(), "features", "marketing", "push-sender.ts"), "utf-8");
  assert.ok(
    pushSenderSrc.includes('.eq("endpoint", subscription.endpoint)'),
    "404/410 handler must deactivate all rows with matching endpoint"
  );
  // Sanity-check no hardcoded cafe-mocha push opt-in in explore or settings
  const exploreSrc = fs.readFileSync(path.join(process.cwd(), "app", "explore", "explore-client.tsx"), "utf-8");
  const settingsSrc = fs.readFileSync(path.join(process.cwd(), "app", "settings", "page.tsx"), "utf-8");
  assert.equal(exploreSrc.includes("PushOptInBanner"), false, "explore-client must not hardcode PushOptInBanner");
  assert.equal(settingsSrc.includes("PushOptInBanner"), false, "settings/page must not hardcode PushOptInBanner");
  console.log("  ✓ 404/410 endpoint deactivation and hardcoded cafe-mocha removal verified");

  globalThis.fetch = originalFetch;
  console.log("🎉 All Phase 1 Web Push E2E behavioral tests passed!");
}

run().catch((err) => {
  globalThis.fetch = originalFetch;
  console.error("❌ Phase 1 Web Push E2E test failed:", err);
  process.exit(1);
});
