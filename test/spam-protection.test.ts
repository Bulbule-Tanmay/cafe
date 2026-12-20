import * as fs from "fs";
import * as path from "path";
import {
  checkRateLimitInMemory,
  hashIpForRateLimit,
  verifyTurnstileToken,
  verifyCronAuth,
} from "../lib/rate-limit";
import { PlaceOrderSchema } from "../features/orders/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Spam Protection Test Failure: ${msg}`);
  }
}

async function runSpamProtectionTests() {
  console.log("=== Testing Phase 2: Spam Protection, Rate Limits & RPC Security ===");

  // 1. Rate limiting: burst blocked, window resets, keys isolated
  console.log("1. Testing rate limiter (burst, window reset, key isolation)...");
  {
    const store: Array<{ key: string; createdAtMs: number }> = [];
    const t0 = 1_700_000_000_000;

    for (let i = 0; i < 3; i++) {
      const r = checkRateLimitInMemory(store, "order:ip:abc", 3, 600, t0 + i * 1000);
      assert(r.allowed, `Attempt ${i + 1} should be allowed`);
    }

    // 4th attempt within window blocked
    const blocked = checkRateLimitInMemory(store, "order:ip:abc", 3, 600, t0 + 5000);
    assert(!blocked.allowed, "4th attempt in burst must be blocked");
    assert(blocked.retryAfterSeconds > 0, "Blocked result must return positive retryAfterSeconds");

    // Different key is completely isolated
    const otherKey = checkRateLimitInMemory(store, "order:ip:xyz", 3, 600, t0 + 5000);
    assert(otherKey.allowed, "Separate key must not be affected by another key's limit");

    // Window resets after 600s
    const afterWindow = checkRateLimitInMemory(store, "order:ip:abc", 3, 600, t0 + 601_000);
    assert(afterWindow.allowed, "Limiter must allow requests again after window resets");
  }
  console.log("  ✓ Rate limiter blocks bursts, isolates keys, and resets windows");

  // 2. IP hashing never returns raw IP and is deterministic per secret
  console.log("2. Testing IP hashing...");
  {
    const h1 = hashIpForRateLimit("203.0.113.42", "secret-1");
    const h2 = hashIpForRateLimit("203.0.113.42", "secret-1");
    const h3 = hashIpForRateLimit("203.0.113.42", "secret-2");
    assert(h1 === h2, "Same IP + secret must produce same hash");
    assert(h1 !== h3, "Different secrets must produce different hashes");
    assert(!h1.includes("203.0.113.42"), "Hash must not contain raw IP");
  }
  console.log("  ✓ IP hashing verified");

  // 3. Turnstile verification blocks failure & missing token, passes valid token
  console.log("3. Testing Turnstile server-side verification...");
  {
    const missing = await verifyTurnstileToken("", { secretKey: "test-secret" });
    assert(!missing.success, "Missing Turnstile token must fail");

    const failedFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ success: false }), { status: 200 });
    const bad = await verifyTurnstileToken("bad-token", {
      secretKey: "test-secret",
      fetchImpl: failedFetch,
    });
    assert(!bad.success, "Failed Turnstile response must fail");

    const okFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ success: true }), { status: 200 });
    const ok = await verifyTurnstileToken("good-token", {
      secretKey: "test-secret",
      remoteIp: "1.2.3.4",
      fetchImpl: okFetch,
    });
    assert(ok.success, "Valid Turnstile response must pass");
  }
  console.log("  ✓ Turnstile verification blocks invalid/missing tokens");

  // 4. Server ignores client-sent prices
  console.log("4. Testing client-sent price stripping...");
  {
    const parsed = PlaceOrderSchema.safeParse({
      table_id: "00000000-0000-0000-0000-000000000010",
      order_type: "dine_in",
      grand_total: 1, // forged
      subtotal: 1, // forged
      items: [
        {
          menu_item_id: "00000000-0000-0000-0000-000000000011",
          qty: 2,
          price: 0.01, // forged
        },
      ],
    });
    assert(parsed.success, "Valid order payload still parses cleanly");
    if (!parsed.success) throw new Error("unreachable");
    const rawData = parsed.data as Record<string, unknown>;
    assert(!("grand_total" in rawData) && !("subtotal" in rawData), "Top-level forged prices must be stripped");
    const firstItem = parsed.data.items[0] as Record<string, unknown>;
    assert(!("price" in firstItem), "Item-level forged price must be stripped");
  }
  console.log("  ✓ Client-sent prices strictly stripped");

  // 5. Regression test: place_order anon revoked AND placeOrderAction uses server-side admin client first
  console.log("5. Regression test: place_order anon execute revoked & server-side client used...");
  {
    const sqlPath = path.resolve(__dirname, "../supabase/migrations/00022_spam_protection.sql");
    assert(fs.existsSync(sqlPath), "00022_spam_protection.sql must exist");
    const sql = fs.readFileSync(sqlPath, "utf-8");
    assert(sql.includes("rate_limit_events"), "Must create rate_limit_events table");
    assert(sql.includes("idx_rate_limit_events_key_created"), "Must index (key, created_at)");
    assert(sql.includes("idempotency_key"), "Must add idempotency_key column");
    assert(sql.includes("check_rate_limit"), "Must add atomic check_rate_limit RPC");
    assert(
      sql.includes("revoke execute on function public.place_order(uuid, uuid, text, text, text, text, text, jsonb) from public, anon"),
      "Must revoke anon execute on public.place_order"
    );

    const actionsSrc = fs.readFileSync(path.resolve(__dirname, "../features/orders/actions.ts"), "utf-8");
    const fnStart = actionsSrc.indexOf("export async function placeOrderAction");
    const fnEnd = actionsSrc.indexOf("const VALID_ORDER_TRANSITIONS");
    const fnBody = actionsSrc.slice(fnStart, fnEnd);
    const adminIdx = fnBody.indexOf("const supabase = createAdminClient()");
    const rpcIdx = fnBody.indexOf('.rpc("place_order"');
    assert(adminIdx !== -1 && rpcIdx !== -1 && adminIdx < rpcIdx, "placeOrderAction MUST initialize createAdminClient() before calling rpc('place_order')");
    assert(fnBody.includes("verifyTurnstileToken"), "placeOrderAction must verify Turnstile token");
    assert(fnBody.includes("checkRateLimit"), "placeOrderAction must call checkRateLimit");
    assert(fnBody.includes("hashIpForRateLimit"), "placeOrderAction must hash client IP");
  }
  console.log("  ✓ place_order anon revoke & server-side admin client regression verified");

  // 6. Cron Bearer auth constant-time verification
  console.log("6. Testing cron Bearer auth verification...");
  {
    assert(verifyCronAuth("Bearer super-secret", "super-secret"), "Matching Bearer token passes");
    assert(!verifyCronAuth("Bearer wrong-secret", "super-secret"), "Wrong Bearer token fails");
    assert(!verifyCronAuth(null, "super-secret"), "Missing auth header fails");
    assert(!verifyCronAuth("Bearer super-secret", undefined), "Missing secret fails");
  }
  console.log("  ✓ Cron auth verified");

  console.log("\n✅ All Phase 2 Spam Protection tests passed!");
}

runSpamProtectionTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
