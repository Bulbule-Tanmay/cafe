import * as fs from "fs";
import * as path from "path";
import { calculateRoundup, ROUNDUP_MAX_INR, neutralizeCsvFormula } from "../lib/wallet";
import { SettleBillSchema } from "../features/billing/validations";
import { RoundupRewardSettingsSchema } from "../features/settings/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Round-Up Rewards Phase 4 Test Failure: ${msg}`);
  }
}

async function runPhase4Tests() {
  console.log("=== Testing Cryemic Phase 4: Round-Up Rewards & Diner Wallet (Max ₹9) ===");

  // -------------------------------------------------------------------------
  // 1. Pure Unit Tests: calculateRoundup
  // -------------------------------------------------------------------------
  console.log("1. Testing calculateRoundup math & bounds...");
  assert(ROUNDUP_MAX_INR === 9, "ROUNDUP_MAX_INR constant must equal 9");
  {
    // Case 1: Received <= grandTotal
    const res1 = calculateRoundup(100, 100);
    assert(res1.changeDue === 0, "Exact payment has 0 change");
    assert(res1.eligibleRoundup === 0, "Exact payment has 0 eligible round-up");
    assert(res1.actualChangeAfterRoundup === 0, "Exact payment has 0 remaining change");
    assert(!res1.canRoundup, "Exact payment cannot round up");

    const res2 = calculateRoundup(150, 100);
    assert(res2.changeDue === 0, "Partial payment has 0 change");
    assert(res2.eligibleRoundup === 0, "Partial payment has 0 eligible round-up");

    // Case 2: Change under ₹9 (e.g. ₹93 total, ₹100 note -> ₹7 change)
    const res3 = calculateRoundup(93, 100);
    assert(res3.changeDue === 7, "Change due should be ₹7.00");
    assert(res3.eligibleRoundup === 7, "Eligible round-up should be ₹7.00");
    assert(res3.actualChangeAfterRoundup === 0, "Remaining change handed to diner should be ₹0");
    assert(res3.canRoundup === true, "Can round up should be true");

    // Case 3: Change over ₹9 (e.g. ₹80 total, ₹100 note -> ₹20 change)
    const res4 = calculateRoundup(80, 100);
    assert(res4.changeDue === 20, "Change due should be ₹20.00");
    assert(res4.eligibleRoundup === 9, "Eligible round-up MUST be capped at ₹9.00");
    assert(res4.actualChangeAfterRoundup === 11, "Remaining change handed to diner should be ₹11.00");
    assert(res4.canRoundup === true, "Can round up should be true");

    // Case 4: Cafe owner set custom lower cap (e.g. ₹5)
    const res5 = calculateRoundup(92, 100, 5);
    assert(res5.changeDue === 8, "Change due should be ₹8.00");
    assert(res5.eligibleRoundup === 5, "Eligible round-up should be ₹5.00");
    assert(res5.actualChangeAfterRoundup === 3, "Remaining change handed to diner should be ₹3.00");

    // Case 5: Cafe attempted to exceed platform max ₹9 (e.g. passed cap = 25)
    const res6 = calculateRoundup(70, 100, 25);
    assert(res6.changeDue === 30, "Change due should be ₹30.00");
    assert(res6.eligibleRoundup === 9, "Eligible round-up must never exceed statutory ₹9.00 cap");
    assert(res6.actualChangeAfterRoundup === 21, "Remaining change handed to diner should be ₹21.00");

    // Case 6: Paisa decimals
    const res7 = calculateRoundup(96.5, 100);
    assert(res7.changeDue === 3.5, "Change due should be ₹3.50");
    assert(res7.eligibleRoundup === 3.5, "Eligible round-up should be ₹3.50");
    assert(res7.actualChangeAfterRoundup === 0, "Remaining change should be ₹0");
  }
  console.log("  ✓ calculateRoundup correctly clamps, calculates change, and hard-caps at ₹9");

  // -------------------------------------------------------------------------
  // 2. CSV Formula Injection Sanitization
  // -------------------------------------------------------------------------
  console.log("2. Testing CSV Formula Injection Sanitization...");
  {
    assert(neutralizeCsvFormula("=cmd|'/C calc'!A0") === "'=cmd|'/C calc'!A0", "Prepends ' to = commands");
    assert(neutralizeCsvFormula("+12345") === "'+12345", "Prepends ' to + prefixed entries");
    assert(neutralizeCsvFormula("-500") === "'-500", "Prepends ' to - prefixed entries");
    assert(neutralizeCsvFormula("@SUM(A1:A10)") === "'@SUM(A1:A10)", "Prepends ' to @ prefixed entries");
    assert(neutralizeCsvFormula("Bengaluru Cafe") === "Bengaluru Cafe", "Leaves clean text unchanged");
    assert(neutralizeCsvFormula("9876543210") === "9876543210", "Leaves phone numbers unchanged");
    assert(neutralizeCsvFormula(125.5) === "125.5", "Converts numbers cleanly");
    assert(neutralizeCsvFormula(null) === "", "Converts null to empty string");
    assert(neutralizeCsvFormula(undefined) === "", "Converts undefined to empty string");
  }
  console.log("  ✓ Formula injection attacks (=, +, -, @) safely neutralized for CSV export");

  // -------------------------------------------------------------------------
  // 3. Zod Validation Schemas
  // -------------------------------------------------------------------------
  console.log("3. Testing Zod Validation Schemas...");
  {
    // SettleBillSchema: valid round-up
    const validBill = SettleBillSchema.safeParse({
      order_id: "00000000-0000-0000-0000-000000000001",
      discount_type: "none",
      discount_value: 0,
      service_charge_percent: 0,
      payments: [{ method: "cash", amount: 100 }],
      roundup_credit: 7,
      customer_phone: "9876543210",
    });
    assert(validBill.success, "Valid bill with round-up <= 9 must parse successfully");

    // SettleBillSchema: round-up > 9 rejected
    const overCapBill = SettleBillSchema.safeParse({
      order_id: "00000000-0000-0000-0000-000000000001",
      discount_type: "none",
      discount_value: 0,
      service_charge_percent: 0,
      payments: [{ method: "cash", amount: 100 }],
      roundup_credit: 9.5,
      customer_phone: "9876543210",
    });
    assert(!overCapBill.success, "Bill with round-up > 9 must be rejected");

    // SettleBillSchema: negative round-up rejected
    const negBill = SettleBillSchema.safeParse({
      order_id: "00000000-0000-0000-0000-000000000001",
      discount_type: "none",
      discount_value: 0,
      service_charge_percent: 0,
      payments: [{ method: "cash", amount: 100 }],
      roundup_credit: -2,
    });
    assert(!negBill.success, "Negative round-up must be rejected");

    // RoundupRewardSettingsSchema: valid settings
    const validSettings = RoundupRewardSettingsSchema.safeParse({
      roundup_enabled: true,
      roundup_max_inr: 5,
      roundup_expiry_days: 90,
      roundup_daily_limit_per_phone: 30,
    });
    assert(validSettings.success, "Valid reward settings must parse");

    // RoundupRewardSettingsSchema: max_inr > 9 rejected
    const overCapSettings = RoundupRewardSettingsSchema.safeParse({
      roundup_enabled: true,
      roundup_max_inr: 10,
      roundup_expiry_days: 90,
      roundup_daily_limit_per_phone: 30,
    });
    assert(!overCapSettings.success, "Settings with cap > 9 must be rejected");

    // RoundupRewardSettingsSchema: max_inr < 1 rejected
    const underCapSettings = RoundupRewardSettingsSchema.safeParse({
      roundup_enabled: true,
      roundup_max_inr: 0,
      roundup_expiry_days: 90,
      roundup_daily_limit_per_phone: 30,
    });
    assert(!underCapSettings.success, "Settings with cap < 1 must be rejected");

    // RoundupRewardSettingsSchema: expiry_days > 365 rejected
    const overExpirySettings = RoundupRewardSettingsSchema.safeParse({
      roundup_enabled: true,
      roundup_max_inr: 9,
      roundup_expiry_days: 400,
      roundup_daily_limit_per_phone: 30,
    });
    assert(!overExpirySettings.success, "Settings with expiry > 365 must be rejected");

    // RoundupRewardSettingsSchema: daily_limit > 100 rejected
    const overDailySettings = RoundupRewardSettingsSchema.safeParse({
      roundup_enabled: true,
      roundup_max_inr: 9,
      roundup_expiry_days: 90,
      roundup_daily_limit_per_phone: 150,
    });
    assert(!overDailySettings.success, "Settings with daily limit > 100 must be rejected");
  }
  console.log("  ✓ Zod validation schemas strictly enforce limits and reject violations");

  // -------------------------------------------------------------------------
  // 4. Migration 00016 SQL Schema Inspection
  // -------------------------------------------------------------------------
  console.log("4. Testing Migration 00016 SQL Schema & Constraints...");
  {
    const migrationPath = path.resolve(__dirname, "../supabase/migrations/00016_roundup_rewards_wallet.sql");
    assert(fs.existsSync(migrationPath), "00016_roundup_rewards_wallet.sql must exist");

    const sql = fs.readFileSync(migrationPath, "utf-8");
    assert(sql.includes("check (type != 'roundup_credit' or amount <= 9.00)"), "DB CHECK constraint enforces max ₹9 on roundup_credit");
    assert(sql.includes("check (roundup_max_inr >= 1.00 and roundup_max_inr <= 9.00)"), "DB CHECK constraint enforces max ₹9 on restaurant config");
    assert(sql.includes("check (balance >= 0.00)"), "DB CHECK constraint prevents negative wallet balance");
    assert(sql.includes("alter table public.wallet_accounts enable row level security;"), "RLS enabled on wallet_accounts");
    assert(sql.includes("alter table public.wallet_transactions enable row level security;"), "RLS enabled on wallet_transactions");
    assert(sql.includes("create or replace function public.settle_bill"), "settle_bill RPC exists");
    assert(sql.includes("create or replace function public.get_wallet_balance_by_phone"), "get_wallet_balance_by_phone RPC exists");
    assert(sql.includes("create or replace function public.void_wallet_transaction"), "void_wallet_transaction RPC exists");
    assert(sql.includes("create or replace function public.expire_stale_wallets"), "expire_stale_wallets RPC exists");
    assert(sql.includes("create or replace function public.get_restaurant_wallet_liability"), "get_restaurant_wallet_liability RPC exists");
  }
  console.log("  ✓ Database migration 00016 contains required constraints, RLS policies, and RPCs");

  // -------------------------------------------------------------------------
  // 5. Expiry Cron Route Security
  // -------------------------------------------------------------------------
  console.log("5. Testing Expiry Cron Route...");
  {
    const cronPath = path.resolve(__dirname, "../app/api/cron/wallet-expiry/route.ts");
    assert(fs.existsSync(cronPath), "wallet-expiry cron route must exist");

    const cronSource = fs.readFileSync(cronPath, "utf-8");
    assert(cronSource.includes("CRON_SECRET"), "Cron route must check CRON_SECRET");
    assert(cronSource.includes("expire_stale_wallets"), "Cron route must invoke expire_stale_wallets");
  }
  console.log("  ✓ Wallet expiry cron route secured with bearer token");

  console.log("=== All Phase 4 Round-Up Rewards tests passed successfully! ===");
}

runPhase4Tests().catch((err) => {
  console.error(err);
  process.exit(1);
});
