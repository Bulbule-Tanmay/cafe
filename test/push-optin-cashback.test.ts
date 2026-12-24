import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

async function runTests() {
  console.log("Running Push Opt-In Cashback tests...");

  // 1. Test wallet cashback calculation helper
  const walletMod = await import("../lib/wallet");
  assert.equal(
    typeof walletMod.calculatePushCashback,
    "function",
    "calculatePushCashback helper must be exported from lib/wallet.ts"
  );
  assert.equal(walletMod.calculatePushCashback(250, 10), 25, "10% of 250 should be 25");
  assert.equal(walletMod.calculatePushCashback(199, 5), 9.95, "5% of 199 should be 9.95");
  assert.equal(walletMod.calculatePushCashback(250, 0), 0, "0% should return 0");
  assert.equal(walletMod.calculatePushCashback(0, 10), 0, "0 total should return 0");
  assert.equal(walletMod.calculatePushCashback(-100, 10), 0, "negative total should return 0");
  assert.equal(walletMod.calculatePushCashback(100, 80), 50, "percent must be clamped to 50% max");
  console.log("  [PASS] 1. calculatePushCashback math and bounds");

  // 2. Test settings validation schema
  const settingsVal = await import("../features/settings/validations");
  assert.ok(
    settingsVal.PushCashbackSettingsSchema,
    "PushCashbackSettingsSchema must be exported from features/settings/validations.ts"
  );
  const validDisabled = settingsVal.PushCashbackSettingsSchema.safeParse({
    push_cashback_enabled: false,
    push_cashback_percent: 0,
  });
  assert.equal(validDisabled.success, true, "Disabled 0% should be valid");

  const validEnabled = settingsVal.PushCashbackSettingsSchema.safeParse({
    push_cashback_enabled: true,
    push_cashback_percent: 10,
  });
  assert.equal(validEnabled.success, true, "Enabled 10% should be valid");

  const invalidTooHigh = settingsVal.PushCashbackSettingsSchema.safeParse({
    push_cashback_enabled: true,
    push_cashback_percent: 60,
  });
  assert.equal(invalidTooHigh.success, false, "Percent > 50 must fail validation");

  const invalidNegative = settingsVal.PushCashbackSettingsSchema.safeParse({
    push_cashback_enabled: true,
    push_cashback_percent: -5,
  });
  assert.equal(invalidNegative.success, false, "Negative percent must fail validation");
  console.log("  [PASS] 2. PushCashbackSettingsSchema validation");

  // 3. Test migration file exists and covers required columns & constraint
  const migrationPath = path.join(
    process.cwd(),
    "supabase/migrations/00027_push_optin_cashback.sql"
  );
  assert.equal(fs.existsSync(migrationPath), true, "Migration 00027_push_optin_cashback.sql must exist");
  const migrationSql = fs.readFileSync(migrationPath, "utf8");
  assert.ok(
    migrationSql.includes("push_cashback_enabled"),
    "Migration must add push_cashback_enabled column"
  );
  assert.ok(
    migrationSql.includes("push_cashback_percent"),
    "Migration must add push_cashback_percent column"
  );
  assert.ok(
    migrationSql.includes("push_cashback"),
    "Migration must allow push_cashback in wallet_transactions.type"
  );
  console.log("  [PASS] 3. Migration 00027_push_optin_cashback.sql");

  // 4. Test awardPushOptInCashback helper (mock supabase)
  const cashbackMod = await import("../features/marketing/push-cashback");
  assert.equal(typeof cashbackMod.awardPushOptInCashback, "function");

  const insertedTxs: Record<string, unknown>[] = [];
  let balance = 0;

  function makeMockSupabase(existingKeys: Set<string>) {
    return {
      from(table: string) {
        if (table === "wallet_transactions") {
          return {
            select: () => ({
              eq: (_col: string, val: string) => ({
                maybeSingle: async () =>
                  existingKeys.has(val) ? { data: { id: "tx-existing" } } : { data: null },
              }),
            }),
            insert: async (row: Record<string, unknown>) => {
              const key = String(row.idempotency_key || "");
              if (existingKeys.has(key)) {
                return { error: { code: "23505", message: "duplicate key" } };
              }
              existingKeys.add(key);
              insertedTxs.push(row);
              return { error: null };
            },
          };
        }
        if (table === "wallet_accounts") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: { id: "w-1", balance } }),
                }),
              }),
            }),
            update: (row: { balance: number }) => ({
              eq: async () => {
                balance = row.balance;
                return { error: null };
              },
            }),
            insert: () => ({
              select: () => ({
                single: async () => ({ data: { id: "w-1", balance: 0 }, error: null }),
              }),
            }),
          };
        }
        throw new Error(`Unexpected table: ${table}`);
      },
    };
  }

  const keys = new Set<string>();
  const mockSupabase = makeMockSupabase(keys);

  // Disabled -> no credit
  const resDisabled = await cashbackMod.awardPushOptInCashback({
    supabase: mockSupabase as never,
    restaurantId: "r-1",
    orderId: "o-1",
    customerId: "c-1",
    grandTotal: 500,
    enabled: false,
    percent: 10,
  });
  assert.equal(resDisabled.awarded, false);
  assert.equal(resDisabled.reason, "disabled");
  assert.equal(insertedTxs.length, 0);

  // Missing customer -> deferred
  const resNoCustomer = await cashbackMod.awardPushOptInCashback({
    supabase: mockSupabase as never,
    restaurantId: "r-1",
    orderId: "o-1",
    customerId: null,
    grandTotal: 500,
    enabled: true,
    percent: 10,
  });
  assert.equal(resNoCustomer.awarded, false);
  assert.equal(resNoCustomer.reason, "needs_phone");
  assert.equal(resNoCustomer.amount, 50);

  // Valid -> credited once
  const resOk = await cashbackMod.awardPushOptInCashback({
    supabase: mockSupabase as never,
    restaurantId: "r-1",
    orderId: "o-1",
    customerId: "c-1",
    grandTotal: 500,
    enabled: true,
    percent: 10,
  });
  assert.equal(resOk.awarded, true);
  assert.equal(resOk.amount, 50);
  assert.equal(balance, 50);
  assert.equal(insertedTxs.length, 1);
  assert.equal(insertedTxs[0].type, "push_cashback");
  assert.equal(insertedTxs[0].idempotency_key, "push_cashback:o-1");

  // Repeat call for same order -> idempotent (no second credit)
  const resDup = await cashbackMod.awardPushOptInCashback({
    supabase: mockSupabase as never,
    restaurantId: "r-1",
    orderId: "o-1",
    customerId: "c-1",
    grandTotal: 500,
    enabled: true,
    percent: 10,
  });
  assert.equal(resDup.awarded, false);
  assert.equal(resDup.reason, "already_awarded");
  assert.equal(balance, 50);
  assert.equal(insertedTxs.length, 1);
  console.log("  [PASS] 4. awardPushOptInCashback credit, deferral, and idempotency");

  // 5. Verify UI wiring exists in PushOptInBanner and settings-manager
  const bannerSrc = fs.readFileSync(
    path.join(process.cwd(), "features/marketing/components/push-opt-in-banner.tsx"),
    "utf8"
  );
  assert.ok(bannerSrc.includes("pushCashbackPercent"), "PushOptInBanner must accept pushCashbackPercent");

  const settingsSrc = fs.readFileSync(
    path.join(process.cwd(), "features/settings/components/settings-manager.tsx"),
    "utf8"
  );
  assert.ok(
    settingsSrc.includes("pushCashbackEnabled") || settingsSrc.includes("push_cashback_enabled"),
    "SettingsManager must expose push cashback toggle"
  );
  console.log("  [PASS] 5. UI wiring checks");

  // 6. Verify billing, receipt, my-rewards, and wallet RPC integration
  const billingQueriesSrc = fs.readFileSync(
    path.join(process.cwd(), "features/billing/queries.ts"),
    "utf8"
  );
  assert.ok(
    billingQueriesSrc.includes("push_cashback_credit") &&
      billingQueriesSrc.includes("getPushCashbackByOrderIds"),
    "billing/queries.ts must hydrate push_cashback_credit per order"
  );

  const billingViewSrc = fs.readFileSync(
    path.join(process.cwd(), "features/billing/components/billing-view.tsx"),
    "utf8"
  );
  assert.ok(
    billingViewSrc.includes("push_cashback_credit"),
    "billing-view.tsx must display push_cashback_credit"
  );

  const receiptSrc = fs.readFileSync(
    path.join(process.cwd(), "features/billing/components/receipt-modal.tsx"),
    "utf8"
  );
  assert.ok(
    receiptSrc.includes("push_cashback_credit"),
    "receipt-modal.tsx must display push_cashback_credit"
  );

  const myRewardsSrc = fs.readFileSync(
    path.join(process.cwd(), "app/my-rewards/page.tsx"),
    "utf8"
  );
  assert.ok(
    myRewardsSrc.includes("push_cashback") &&
      myRewardsSrc.includes("Notification Cashback Credit"),
    "my-rewards/page.tsx must label push_cashback transactions properly"
  );

  const rpcMigrationPath = path.join(
    process.cwd(),
    "supabase/migrations/00028_push_cashback_billing_rpc.sql"
  );
  assert.equal(fs.existsSync(rpcMigrationPath), true, "Migration 00028 must exist");
  const rpcSql = fs.readFileSync(rpcMigrationPath, "utf8");
  assert.ok(
    rpcSql.includes("in ('roundup_credit', 'push_cashback')"),
    "Migration 00028 must include push_cashback in both void_wallet_transaction and get_restaurant_wallet_liability"
  );
  console.log("  [PASS] 6. Billing, receipt, my-rewards, and wallet RPC integration");

  console.log("\nALL PUSH OPT-IN CASHBACK TESTS PASSED!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
