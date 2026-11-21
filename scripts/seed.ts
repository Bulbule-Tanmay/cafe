import { createClient } from "@supabase/supabase-js";

async function main() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.");
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  console.log("Seeding Demo Restaurant: Cafe Mocha for Cryemic...");

  // 1. Restaurant
  const { data: restaurant, error: restError } = await supabase
    .from("restaurants")
    .upsert(
      {
        id: "d1eef100-0000-0000-0000-000000000001",
        name: "Cafe Mocha",
        slug: "cafe-mocha",
        phone: "+91 98765 43210",
        address: "12, 100 Feet Road, Indiranagar",
        city: "Bengaluru",
        state: "Karnataka",
        pincode: "560038",
        gstin: "29AAAAA0000A1Z5",
        gst_enabled: true,
        gst_rate: 5.0,
        prices_include_gst: false,
        upi_id: "cafemocha@okaxis",
        cuisine: ["Artisanal Coffee", "Gourmet Sandwiches", "Fresh Bakes", "Breakfast"],
        opening_hours: {
          monday: "08:00 - 23:00",
          tuesday: "08:00 - 23:00",
          wednesday: "08:00 - 23:00",
          thursday: "08:00 - 23:00",
          friday: "08:00 - 23:30",
          saturday: "08:00 - 23:30",
          sunday: "08:00 - 23:00",
        },
        order_acceptance_mode: "manual",
        receipt_header: "Cafe Mocha — Indiranagar\nFreshly brewed everyday",
        receipt_footer: "Thank you for dining with us!\nGSTIN: 29AAAAA0000A1Z5\nVisit again!",
        plan_status: "active",
        trial_ends_at: null,
        active_until: new Date(Date.now() + 365 * 86400000).toISOString(),
        notes_internal: "Demo flagship café for onboarding showcases",
      },
      { onConflict: "id" }
    )
    .select()
    .single();

  if (restError || !restaurant) {
    console.error("Error upserting restaurant:", restError);
    process.exit(1);
  }
  console.log("✓ Restaurant seeded:", restaurant.name);

  // 2. Categories
  const categories = [
    { id: "c1000000-0000-0000-0000-000000000001", restaurant_id: restaurant.id, name: "Hot Brews & Espresso", sort_order: 1, is_active: true },
    { id: "c1000000-0000-0000-0000-000000000002", restaurant_id: restaurant.id, name: "Cold Brews & Iced", sort_order: 2, is_active: true },
    { id: "c1000000-0000-0000-0000-000000000003", restaurant_id: restaurant.id, name: "Gourmet Sandwiches & Toasties", sort_order: 3, is_active: true },
    { id: "c1000000-0000-0000-0000-000000000004", restaurant_id: restaurant.id, name: "Fresh Bakery & Desserts", sort_order: 4, is_active: true },
    { id: "c1000000-0000-0000-0000-000000000005", restaurant_id: restaurant.id, name: "Artisan Teas & Coolers", sort_order: 5, is_active: true },
  ];
  const { error: catError } = await supabase.from("categories").upsert(categories, { onConflict: "id" });
  if (catError) {
    console.error("Error upserting categories:", catError);
    process.exit(1);
  }
  console.log("✓ 5 Categories seeded");

  // 3. Menu Items (valid hex IDs starting with 'a1')
  const menuItems = [
    { id: "a1000000-0000-0000-0000-000000000001", restaurant_id: restaurant.id, category_id: categories[0].id, name: "Double Espresso", description: "Double shot of single-origin Chikmagalur Arabica with golden crema.", price: 130.0, is_veg: true, is_available: true, is_bestseller: false, prep_time_min: 5, sort_order: 1 },
    { id: "a1000000-0000-0000-0000-000000000002", restaurant_id: restaurant.id, category_id: categories[0].id, name: "Flat White", description: "Velvety micro-foamed milk poured over a rich double ristretto.", price: 180.0, is_veg: true, is_available: true, is_bestseller: true, prep_time_min: 7, sort_order: 2 },
    { id: "a1000000-0000-0000-0000-000000000003", restaurant_id: restaurant.id, category_id: categories[0].id, name: "Signature Cafe Mocha", description: "Dark Belgian chocolate melted into espresso and silky steamed milk.", price: 210.0, is_veg: true, is_available: true, is_bestseller: true, prep_time_min: 8, sort_order: 3 },
    { id: "a1000000-0000-0000-0000-000000000004", restaurant_id: restaurant.id, category_id: categories[0].id, name: "Classic South Indian Filter Coffee", description: "Traditional chicory-infused decoction frothed high with creamy farm milk.", price: 110.0, is_veg: true, is_available: true, is_bestseller: true, prep_time_min: 6, sort_order: 4 },
    { id: "a1000000-0000-0000-0000-000000000005", restaurant_id: restaurant.id, category_id: categories[1].id, name: "18-Hour Steeped Cold Brew", description: "Smooth, naturally sweet black cold brew steeped for 18 hours.", price: 190.0, is_veg: true, is_available: true, is_bestseller: false, prep_time_min: 3, sort_order: 1 },
    { id: "a1000000-0000-0000-0000-000000000006", restaurant_id: restaurant.id, category_id: categories[1].id, name: "Vietnamese Condensed Milk Iced Coffee", description: "Bold dark roast cold brew shaken over ice with sweetened condensed milk.", price: 220.0, is_veg: true, is_available: true, is_bestseller: true, prep_time_min: 5, sort_order: 2 },
    { id: "a1000000-0000-0000-0000-000000000007", restaurant_id: restaurant.id, category_id: categories[1].id, name: "Citrus Tonic Cold Brew", description: "Artisan Indian tonic water layered with cold brew and fresh orange peel.", price: 230.0, is_veg: true, is_available: true, is_bestseller: false, prep_time_min: 5, sort_order: 3 },
    { id: "a1000000-0000-0000-0000-000000000008", restaurant_id: restaurant.id, category_id: categories[2].id, name: "Mumbai Masala Grilled Toastie", description: "Spiced potato mash, beetroot, cucumber, mint chutney and Amul cheese.", price: 195.0, is_veg: true, is_available: true, is_bestseller: true, prep_time_min: 12, sort_order: 1 },
    { id: "a1000000-0000-0000-0000-000000000009", restaurant_id: restaurant.id, category_id: categories[2].id, name: "Smoked Paneer Tikka Focaccia", description: "Tandoori-spiced paneer chunks, roasted bell peppers, garlic aioli on herb focaccia.", price: 245.0, is_veg: true, is_available: true, is_bestseller: false, prep_time_min: 14, sort_order: 2 },
    { id: "a1000000-0000-0000-0000-000000000010", restaurant_id: restaurant.id, category_id: categories[2].id, name: "Roast Chicken & Cheddar Melt", description: "Herbed pulled roast chicken, aged English cheddar, caramelized onions on sourdough.", price: 285.0, is_veg: false, is_available: true, is_bestseller: true, prep_time_min: 15, sort_order: 3 },
    { id: "a1000000-0000-0000-0000-000000000011", restaurant_id: restaurant.id, category_id: categories[3].id, name: "French Butter Croissant", description: "Flaky, buttery multi-layered croissant baked fresh every morning.", price: 145.0, is_veg: true, is_available: true, is_bestseller: false, prep_time_min: 3, sort_order: 1 },
    { id: "a1000000-0000-0000-0000-000000000012", restaurant_id: restaurant.id, category_id: categories[3].id, name: "Dark Chocolate Sea Salt Brownie", description: "Fudgy 70% dark chocolate brownie finished with Cornish sea salt flakes.", price: 175.0, is_veg: true, is_available: true, is_bestseller: true, prep_time_min: 4, sort_order: 2 },
    { id: "a1000000-0000-0000-0000-000000000013", restaurant_id: restaurant.id, category_id: categories[4].id, name: "Kaffir Lime & Lemongrass Iced Tea", description: "Brewed Nilgiri black tea infused with fresh crushed kaffir lime and lemongrass.", price: 160.0, is_veg: true, is_available: true, is_bestseller: false, prep_time_min: 5, sort_order: 1 },
  ];
  const { error: menuError } = await supabase.from("menu_items").upsert(menuItems, { onConflict: "id" });
  if (menuError) {
    console.error("Error upserting menu items:", menuError);
    process.exit(1);
  }
  console.log("✓ 13 Menu Items seeded");

  // 4. Modifier Groups & Modifiers (valid hex IDs starting with 'f1' and 'f2')
  const modifierGroups = [
    { id: "f1000000-0000-0000-0000-000000000001", restaurant_id: restaurant.id, name: "Milk Choice", required: false, min_select: 0, max_select: 1 },
    { id: "f1000000-0000-0000-0000-000000000002", restaurant_id: restaurant.id, name: "Sweetness Level", required: false, min_select: 0, max_select: 1 },
    { id: "f1000000-0000-0000-0000-000000000003", restaurant_id: restaurant.id, name: "Espresso Add-ons", required: false, min_select: 0, max_select: 2 },
  ];
  const { error: mgError } = await supabase.from("modifier_groups").upsert(modifierGroups, { onConflict: "id" });
  if (mgError) {
    console.error("Error upserting modifier groups:", mgError);
    process.exit(1);
  }

  const modifiers = [
    { id: "f2000000-0000-0000-0000-000000000001", group_id: modifierGroups[0].id, name: "Oat Milk", extra_price: 45.0 },
    { id: "f2000000-0000-0000-0000-000000000002", group_id: modifierGroups[0].id, name: "Almond Milk", extra_price: 55.0 },
    { id: "f2000000-0000-0000-0000-000000000003", group_id: modifierGroups[0].id, name: "Lactose-Free Milk", extra_price: 30.0 },
    { id: "f2000000-0000-0000-0000-000000000004", group_id: modifierGroups[1].id, name: "Less Sweet", extra_price: 0.0 },
    { id: "f2000000-0000-0000-0000-000000000005", group_id: modifierGroups[1].id, name: "Sugar-Free Stevia", extra_price: 10.0 },
    { id: "f2000000-0000-0000-0000-000000000006", group_id: modifierGroups[2].id, name: "Extra Espresso Shot", extra_price: 50.0 },
    { id: "f2000000-0000-0000-0000-000000000007", group_id: modifierGroups[2].id, name: "Madagascar Vanilla Syrup", extra_price: 35.0 },
  ];
  const { error: modError } = await supabase.from("modifiers").upsert(modifiers, { onConflict: "id" });
  if (modError) {
    console.error("Error upserting modifiers:", modError);
    process.exit(1);
  }

  const itemModLinks = [
    { item_id: menuItems[1].id, group_id: modifierGroups[0].id },
    { item_id: menuItems[1].id, group_id: modifierGroups[2].id },
    { item_id: menuItems[2].id, group_id: modifierGroups[0].id },
    { item_id: menuItems[2].id, group_id: modifierGroups[1].id },
    { item_id: menuItems[2].id, group_id: modifierGroups[2].id },
  ];
  const { error: linkError } = await supabase.from("menu_item_modifier_groups").upsert(itemModLinks, { onConflict: "item_id,group_id" });
  if (linkError) {
    console.error("Error linking item modifiers:", linkError);
    process.exit(1);
  }
  console.log("✓ Modifier Groups and Modifiers seeded");

  // 5. Tables (5 tables, valid hex IDs starting with 'b1')
  const tables = [
    { id: "b1000000-0000-0000-0000-000000000001", restaurant_id: restaurant.id, label: "Table 1", slug: "table-1", seats: 2, section: "Window Seat", is_active: true },
    { id: "b1000000-0000-0000-0000-000000000002", restaurant_id: restaurant.id, label: "Table 2", slug: "table-2", seats: 4, section: "Main Hall", is_active: true },
    { id: "b1000000-0000-0000-0000-000000000003", restaurant_id: restaurant.id, label: "Table 3", slug: "table-3", seats: 4, section: "Main Hall", is_active: true },
    { id: "b1000000-0000-0000-0000-000000000004", restaurant_id: restaurant.id, label: "Table 4", slug: "table-4", seats: 6, section: "Courtyard Garden", is_active: true },
    { id: "b1000000-0000-0000-0000-000000000005", restaurant_id: restaurant.id, label: "Table 5", slug: "table-5", seats: 2, section: "Verandah", is_active: true },
  ];
  const { error: tableError } = await supabase.from("dining_tables").upsert(tables, { onConflict: "id" });
  if (tableError) {
    console.error("Error upserting dining tables:", tableError);
    process.exit(1);
  }
  console.log("✓ 5 Dining Tables seeded");

  // 6. Inventory Items (valid hex IDs starting with 'e1')
  const inventory = [
    { id: "e1000000-0000-0000-0000-000000000001", restaurant_id: restaurant.id, name: "Chikmagalur Arabica Beans", unit: "kg", current_qty: 18.5, low_stock_threshold: 5.0, cost_per_unit: 950.0 },
    { id: "e1000000-0000-0000-0000-000000000002", restaurant_id: restaurant.id, name: "Organic Whole Milk", unit: "liter", current_qty: 42.0, low_stock_threshold: 10.0, cost_per_unit: 68.0 },
    { id: "e1000000-0000-0000-0000-000000000003", restaurant_id: restaurant.id, name: "Barista Oat Milk", unit: "liter", current_qty: 14.0, low_stock_threshold: 4.0, cost_per_unit: 240.0 },
    { id: "e1000000-0000-0000-0000-000000000004", restaurant_id: restaurant.id, name: "Belgian Dark Chocolate Callets 70%", unit: "kg", current_qty: 7.5, low_stock_threshold: 2.5, cost_per_unit: 680.0 },
    { id: "e1000000-0000-0000-0000-000000000005", restaurant_id: restaurant.id, name: "Artisan Sourdough Loaves", unit: "unit", current_qty: 10.0, low_stock_threshold: 3.0, cost_per_unit: 90.0 },
  ];
  const { error: invError } = await supabase.from("inventory_items").upsert(inventory, { onConflict: "id" });
  if (invError) {
    console.error("Error upserting inventory items:", invError);
    process.exit(1);
  }
  console.log("✓ 5 Inventory Items seeded");

  console.log("\n🎉 Database successfully seeded with Cafe Mocha demo data for Cryemic!");
}

main().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
