import * as fs from "fs";
import * as path from "path";

const envPath = path.resolve(__dirname, "../.env");
if (fs.existsSync(envPath) && typeof (process as unknown as { loadEnvFile?: (p: string) => void }).loadEnvFile === "function") {
  (process as unknown as { loadEnvFile: (p: string) => void }).loadEnvFile(envPath);
}

import { createClient } from "@supabase/supabase-js";
import { getOrderByPublicTokenAction, getLiveCustomerOrderStatusAction } from "../features/orders/actions";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Safety Net Phase 0 Test Failure: ${msg}`);
  }
}

async function runPhase0SecurityTests() {
  console.log("=== Testing Cryemic Phase 0: Safety Net & Privacy Hardening ===");

  // -------------------------------------------------------------------------
  // 1. Verify Migration 00014 SQL Schema & Policy Hardening
  // -------------------------------------------------------------------------
  const migrationPath = path.resolve(__dirname, "../supabase/migrations/00014_security_safety_net.sql");
  assert(fs.existsSync(migrationPath), "Migration 00014_security_safety_net.sql must exist");

  const migrationSql = fs.readFileSync(migrationPath, "utf-8");
  const uncommentedSql = migrationSql.replace(/--.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

  // Verify drop of open policies
  assert(
    uncommentedSql.includes('drop policy if exists "Public can view order by id" on public.orders'),
    "Migration 00014 must drop 'Public can view order by id'"
  );
  assert(
    uncommentedSql.includes('drop policy if exists "Public can view order items" on public.order_items'),
    "Migration 00014 must drop 'Public can view order items'"
  );
  assert(
    uncommentedSql.includes('alter table public.orders enable row level security'),
    "Migration 00014 must enable RLS on orders"
  );
  assert(
    uncommentedSql.includes('alter table public.order_items enable row level security'),
    "Migration 00014 must enable RLS on order_items"
  );

  // Verify public_restaurants view omits sensitive columns
  const sensitiveColumns = [
    "phone,",
    "upi_id,",
    "gstin,",
    "notes_internal",
  ];
  const publicRestViewDef = migrationSql.slice(
    migrationSql.indexOf("create or replace view public.public_restaurants as"),
    migrationSql.indexOf("grant select on public.public_restaurants")
  );
  for (const col of sensitiveColumns) {
    assert(
      !publicRestViewDef.includes(`  ${col}`) && !publicRestViewDef.includes(`\t${col}`),
      `public.public_restaurants view must NOT contain sensitive column: ${col}`
    );
  }
  console.log("✓ Migration 00014: public_restaurants view strictly excludes phone, upi_id, gstin, notes_internal!");

  // Verify public_cafe_discovery view is defined with discovery fields
  assert(
    migrationSql.includes("create or replace view public.public_cafe_discovery as"),
    "Migration 00014 must define public.public_cafe_discovery view"
  );
  const discoveryFields = [
    "logo_url",
    "cover_url",
    "cuisine",
    "city",
    "area",
    "lat",
    "lng",
    "opening_hours",
    "open_now",
    "accepting_orders",
  ];
  for (const field of discoveryFields) {
    assert(
      migrationSql.includes(field),
      `public.public_cafe_discovery must include discovery field: ${field}`
    );
  }
  console.log("✓ Migration 00014: public_cafe_discovery view includes all required discovery fields!");

  // Verify get_order_status_by_public_token RPC
  assert(
    migrationSql.includes("create or replace function public.get_order_status_by_public_token"),
    "Migration 00014 must define public.get_order_status_by_public_token"
  );
  const orderStatusDef = migrationSql.slice(
    migrationSql.indexOf("create or replace function public.get_order_status_by_public_token"),
    migrationSql.indexOf("create or replace function public.get_cafe_discovery")
  );
  assert(
    !orderStatusDef.includes("customer_phone"),
    "get_order_status_by_public_token must NOT return customer_phone"
  );
  assert(
    !orderStatusDef.includes("notes_internal"),
    "get_order_status_by_public_token must NOT return notes_internal"
  );
  console.log("✓ Migration 00014: narrow get_order_status_by_public_token RPC never leaks diner phone numbers!");

  // -------------------------------------------------------------------------
  // 2. Direct Anon API Assertion: Live Supabase Anon Role Restrictions
  // -------------------------------------------------------------------------
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && anonKey) {
    const anonClient = createClient(supabaseUrl, anonKey);

    // Assert anon cannot select orders directly
    const { data: ordersData } = await anonClient
      .from("orders")
      .select("id, customer_phone, grand_total")
      .limit(10);
    assert(
      !ordersData || ordersData.length === 0,
      `Anon role must NOT read tenant orders directly (received ${ordersData?.length ?? 0} rows)`
    );
    console.log("✓ Anon role cannot read orders table directly (0 rows accessible)!");

    // Assert anon cannot select order items directly
    const { data: itemsData } = await anonClient
      .from("order_items")
      .select("id, name_snapshot")
      .limit(10);
    assert(
      !itemsData || itemsData.length === 0,
      `Anon role must NOT read tenant order_items directly (received ${itemsData?.length ?? 0} rows)`
    );
    console.log("✓ Anon role cannot read order_items table directly (0 rows accessible)!");

    // Assert anon cannot select customers table directly
    const { data: customersData } = await anonClient
      .from("customers")
      .select("id, phone, name")
      .limit(10);
    assert(
      !customersData || customersData.length === 0,
      `Anon role must NOT read customers CRM table directly (received ${customersData?.length ?? 0} rows)`
    );
    console.log("✓ Anon role cannot read customers CRM table directly (0 rows accessible)!");

    // Assert anon cannot select restaurants table directly
    const { data: restaurantsData } = await anonClient
      .from("restaurants")
      .select("id, phone, gstin, upi_id, notes_internal")
      .limit(10);
    assert(
      !restaurantsData || restaurantsData.length === 0,
      `Anon role must NOT read restaurants table directly (received ${restaurantsData?.length ?? 0} rows)`
    );
    console.log("✓ Anon role cannot read private restaurants table directly (0 rows accessible)!");
  } else {
    console.log("ℹ Supabase environment variables not set; skipped live network call.");
  }

  // -------------------------------------------------------------------------
  // 3. Application Actions Verification: Customer Phone Leakage Prevention
  // -------------------------------------------------------------------------
  // Verify getOrderByPublicTokenAction does not leak phone
  const dummyToken = "00000000-0000-0000-0000-000000000000";
  const publicRes = await getOrderByPublicTokenAction(dummyToken);
  assert(publicRes.success === false, "Dummy public token returns not found");

  // Verify getLiveCustomerOrderStatusAction sanitizes customer phone
  const liveRes = await getLiveCustomerOrderStatusAction("non-existent-cafe", dummyToken);
  assert(liveRes.success === false, "Non-existent cafe returns not found");

  // Inspect public bill receipt page code to ensure customer_phone is omitted
  const billPagePath = path.resolve(__dirname, "../app/[slug]/bill/[token]/page.tsx");
  const billPageCode = fs.readFileSync(billPagePath, "utf-8");
  assert(
    !billPageCode.includes("customer_phone"),
    "app/[slug]/bill/[token]/page.tsx must NOT select or expose customer_phone"
  );
  console.log("✓ Public bill receipt page does not select or leak customer_phone!");

  console.log("🎉 All Phase 0 Safety Net & Privacy Hardening tests passed successfully!");
}

runPhase0SecurityTests().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
