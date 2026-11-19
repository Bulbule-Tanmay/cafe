import { CategorySchema, MenuItemSchema, ModifierGroupSchema } from "../features/menu/validations";
import { TableSchema } from "../features/tables/validations";
import { generateTableQRCodeDataUrl } from "../features/tables/utils/qr-generator";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing DineFlow Phase 3 Menu & Tables Validations ===");

  // 1. CategorySchema validation
  const validCat = CategorySchema.safeParse({
    name: "Cold Brews & Refreshers",
    sort_order: 1,
    is_active: true,
  });
  assert(validCat.success === true, "Valid category passes");

  const shortCat = CategorySchema.safeParse({ name: "A" });
  assert(shortCat.success === false, "Short category name rejected");

  // 2. MenuItemSchema validation
  const validItem = MenuItemSchema.safeParse({
    name: "Artisan Iced Latte",
    category_id: "c1000000-0000-0000-0000-000000000001",
    price: 195.0,
    is_veg: true,
    is_available: true,
    is_bestseller: true,
    prep_time_min: 6,
    modifier_group_ids: ["a1000000-0000-0000-0000-000000000001"],
  });
  assert(validItem.success === true, "Valid menu item passes");

  const negativePrice = MenuItemSchema.safeParse({
    name: "Latte",
    category_id: "c1000000-0000-0000-0000-000000000001",
    price: -50,
  });
  assert(negativePrice.success === false, "Negative price rejected");

  // 3. ModifierGroupSchema validation
  const validModGroup = ModifierGroupSchema.safeParse({
    name: "Milk Choice",
    required: false,
    min_select: 0,
    max_select: 1,
    modifiers: [
      { name: "Oat Milk", extra_price: 45 },
      { name: "Almond Milk", extra_price: 55 },
    ],
  });
  assert(validModGroup.success === true, "Valid modifier group passes");

  // 4. TableSchema validation
  const validTable = TableSchema.safeParse({
    label: "Table 7",
    slug: "table-7",
    seats: 4,
    section: "Courtyard",
    is_active: true,
  });
  assert(validTable.success === true, "Valid table passes");

  // Reserved table slug check ('dashboard' is reserved to prevent clash with /<slug>/dashboard)
  const reservedTableSlug = TableSchema.safeParse({
    label: "Dashboard Table",
    slug: "dashboard",
    seats: 2,
  });
  assert(reservedTableSlug.success === false, "Reserved slug 'dashboard' rejected for table");

  // 5. QR Code generation test
  const qrDataUrl = await generateTableQRCodeDataUrl("https://dineflow.in/cafe-mocha/table-1");
  assert(qrDataUrl.startsWith("data:image/png;base64,"), "QR DataURL format check");

  console.log("✓ All Phase 3 Menu & Tables validation tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
