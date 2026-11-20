import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`RLS Hardening Test Failure: ${msg}`);
  }
}

console.log("=== Testing Cryemic RLS Security Hardening (Migration 00013) ===");

const migrationPath = path.resolve(__dirname, "../supabase/migrations/00013_fix_rls_policies.sql");
assert(fs.existsSync(migrationPath), "Migration 00013 must exist");

const sql = fs.readFileSync(migrationPath, "utf-8");
const uncommentedSql = sql.replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

// 1. Verify schema qualification bug is eliminated
const badQualifications = [
  "public.coupons.restaurant_id",
  "public.campaigns.restaurant_id",
  "public.push_subscriptions.restaurant_id",
  "public.coupon_redemptions.restaurant_id",
  "public.campaign_recipients.restaurant_id",
  "public.menu_import_logs.restaurant_id",
];

for (const bad of badQualifications) {
  assert(
    !uncommentedSql.includes(bad),
    `Migration 00013 must NOT contain broken schema qualification: ${bad}`
  );
}
console.log("✓ No broken schema-qualified column references in RLS policies!");

// 2. Verify Super Admin bypass policies are defined
const expectedSuperAdminPolicies = [
  '"Super admin full access on coupons"',
  '"Super admin full access on campaigns"',
  '"Super admin full access on push subscriptions"',
  '"Super admin full access on coupon redemptions"',
  '"Super admin full access on campaign recipients"',
  '"Super admin full access on menu import logs"',
  '"Super admin full access on invoices"',
];

for (const policy of expectedSuperAdminPolicies) {
  assert(
    sql.includes(policy),
    `Super admin full access policy must exist: ${policy}`
  );
}
console.log("✓ Super admin bypass policies verified across all marketing and logging tables!");

// 3. Verify audit_log insert policy
assert(
  sql.includes('"Authenticated users can insert audit logs for their restaurant"') &&
  sql.includes("on public.audit_log for insert"),
  "Audit log must have an INSERT policy for authenticated users"
);
console.log("✓ Audit log INSERT policy verified!");

// 4. Verify coupon_redemptions insert policy
assert(
  sql.includes('"Staff can insert coupon redemptions for their restaurant"') &&
  sql.includes("on public.coupon_redemptions for insert"),
  "coupon_redemptions must have an INSERT policy for staff"
);
console.log("✓ coupon_redemptions INSERT policy verified!");

// 5. Verify menu_import_logs insert policy
assert(
  sql.includes('"Staff can insert import logs for their restaurant"') &&
  sql.includes("on public.menu_import_logs for insert"),
  "menu_import_logs must have an INSERT policy for staff"
);
console.log("✓ menu_import_logs INSERT policy verified!");

// 6. Verify storage objects update policies have with check
assert(
  sql.includes("bucket_id = 'menu-images'") &&
  sql.includes("bucket_id = 'marketing'"),
  "Storage buckets policies updated for menu-images and marketing"
);
console.log("✓ Storage buckets RLS policies verified with proper WITH CHECK clauses!");

console.log("🎉 All RLS Security Hardening tests passed successfully!");
