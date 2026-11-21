import { CategorySchema, MenuItemSchema, ModifierGroupSchema } from "../features/menu/validations";
import { TableSchema } from "../features/tables/validations";
import { generateTableQRCodeDataUrl } from "../features/tables/utils/qr-generator";
import { THEMES, ORDER_STEPS } from "../features/tables/utils/table-card-canvas";
import type { TableCardTheme } from "../features/tables/utils/table-card-canvas";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing Cryemic Phase 3 Menu & Tables Validations ===");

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
  const qrDataUrl = await generateTableQRCodeDataUrl("https://cryemic.in/cafe-mocha/table-1");
  assert(qrDataUrl.startsWith("data:image/png;base64,"), "QR DataURL format check");

  // 6. Branded Table QR Standee Card Generator Integrity
  const themeKeys: TableCardTheme[] = ["terracotta", "linen", "midnight"];
  assert(themeKeys.length === 3, "Three primary standee themes defined");
  for (const key of themeKeys) {
    const theme = THEMES[key];
    assert(!!theme, `Theme ${key} exists`);
    assert(typeof theme.name === "string" && theme.name.length > 0, `${key} has a display name`);
    assert(typeof theme.bgSolid === "string" && theme.bgSolid.startsWith("#"), `${key} has valid solid hex background`);
    assert(typeof theme.textColor === "string", `${key} has textColor`);
    assert(typeof theme.cardBg === "string", `${key} has cardBg`);
    assert(typeof theme.tableBadgeBg === "string", `${key} has tableBadgeBg`);
    assert(typeof theme.accent === "string", `${key} has accent color`);
    assert(typeof theme.outerBorder === "string", `${key} has outerBorder`);
  }

  assert(ORDER_STEPS.length === 3, "Exactly 3 diner ordering steps defined");
  assert(ORDER_STEPS[0].num === "1" && ORDER_STEPS[0].title === "SCAN QR", "Step 1 is Scan QR");
  assert(ORDER_STEPS[1].num === "2" && ORDER_STEPS[1].title === "PICK ITEMS", "Step 2 is Pick Items");
  assert(ORDER_STEPS[2].num === "3" && ORDER_STEPS[2].title === "ORDER & PAY", "Step 3 is Order & Pay");

  console.log("✓ All Phase 3 Menu & Tables validation tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
