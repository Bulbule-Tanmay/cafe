import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";

// Load .env manually if not set
if (!process.env.SUPABASE_URL && fs.existsSync(".env")) {
  const envContent = fs.readFileSync(".env", "utf-8");
  for (const line of envContent.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const [key, ...vals] = trimmed.split("=");
    if (key && vals.length > 0) {
      const val = vals.join("=").replace(/^["']|["']$/g, "");
      process.env[key.trim()] = val;
    }
  }
}

import { getSalesReportData } from "../features/reports/queries";
import { getLiveOrders } from "../features/orders/queries";
import { getRestaurantMenu } from "../features/menu/queries";

async function run() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("Missing Supabase credentials in environment");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  // 1. Fetch a sample restaurant (e.g., 'cafe-mocha' or the first one)
  const { data: restaurants } = await supabase.from("restaurants").select("id, slug, name").limit(1);
  if (!restaurants || restaurants.length === 0) {
    console.log("No restaurants found to benchmark");
    return;
  }
  const restaurant = restaurants[0];
  console.log(`\n--- BENCHMARK FOR RESTAURANT: ${restaurant.name} (${restaurant.slug}) ---`);

  // Benchmark 1: Restaurant lookup by slug (direct DB query)
  const t0 = performance.now();
  for (let i = 0; i < 5; i++) {
    await supabase.from("restaurants").select("*").eq("slug", restaurant.slug).maybeSingle();
  }
  const t1 = performance.now();
  const avgRestaurantLookup = ((t1 - t0) / 5).toFixed(2);
  console.log(`1. Restaurant DB lookup (average of 5): ${avgRestaurantLookup}ms`);

  // Benchmark 2: Onboarding 4 count queries vs RPC
  const t2 = performance.now();
  for (let i = 0; i < 3; i++) {
    await Promise.all([
      supabase.from("categories").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id),
      supabase.from("menu_items").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id),
      supabase.from("dining_tables").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id),
      supabase.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("restaurant_id", restaurant.id).eq("is_active", true),
    ]);
  }
  const t3 = performance.now();
  const avgOnboarding4Queries = ((t3 - t2) / 3).toFixed(2);
  console.log(`2a. Dashboard 4 onboarding count queries (unoptimized): ${avgOnboarding4Queries}ms`);

  const t2b = performance.now();
  for (let i = 0; i < 3; i++) {
    await supabase.rpc("get_restaurant_onboarding_counts", { p_restaurant_id: restaurant.id });
  }
  const t3b = performance.now();
  const avgOnboardingRpc = ((t3b - t2b) / 3).toFixed(2);
  console.log(`2b. Dashboard onboarding single RPC: ${avgOnboardingRpc}ms`);

  // Benchmark 3: Live orders query (with narrowed fields)
  const t4 = performance.now();
  for (let i = 0; i < 3; i++) {
    await getLiveOrders(restaurant.id);
  }
  const t5 = performance.now();
  const avgLiveOrders = ((t5 - t4) / 3).toFixed(2);
  console.log(`3. Live orders query (narrowed columns): ${avgLiveOrders}ms`);

  // Benchmark 4: Reports query (all orders fetched vs cached RPC)
  const t6 = performance.now();
  for (let i = 0; i < 3; i++) {
    await getSalesReportData(restaurant.id, "30d");
  }
  const t7 = performance.now();
  const avgReports = ((t7 - t6) / 3).toFixed(2);
  console.log(`4. Sales report query (optimized + cached): ${avgReports}ms`);

  // Benchmark 5: Diner QR page data resolution (Table + Menu)
  const t8 = performance.now();
  for (let i = 0; i < 3; i++) {
    await Promise.all([
      supabase.from("dining_tables").select("id, label, slug, section, is_active, deleted_at").eq("restaurant_id", restaurant.id).limit(1).maybeSingle(),
      getRestaurantMenu(restaurant.id),
    ]);
  }
  const t9 = performance.now();
  const avgDinerMenu = ((t9 - t8) / 3).toFixed(2);
  console.log(`5. Diner QR page (table + menu resolution): ${avgDinerMenu}ms`);

  console.log("---------------------------------------------------\n");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
