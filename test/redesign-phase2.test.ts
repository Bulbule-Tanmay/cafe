import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Phase 2 Redesign Test Failure: ${msg}`);
  }
}

const root = path.resolve(__dirname, "..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf-8");

console.log("=== Testing Cryemic Redesign Phase 2 (Restaurant Dashboard) ===");

// 1. DashboardShell uses CryemicLogo + MobPie wash/ink/brand chrome
const shell = read("features/dashboard/components/dashboard-shell.tsx");
assert(shell.includes("CryemicLogo"), "DashboardShell must use CryemicLogo mark");
assert(shell.includes("bg-wash") && shell.includes("border-rule"), "DashboardShell must use wash & hairline rule tokens");
assert(!shell.includes("#FAF7F2") && !shell.includes("#F2ECE1"), "DashboardShell must have zero legacy cream hex colors");

// 2. Zero legacy warm-coffee hex colors in core Phase 2 dashboard files
const LEGACY_HEX = /#(B8402A|9E3522|D4573A|A03520|FAF7F2|F2ECE1|F5F0E8|E9E1D3|E7DFD3|D5CABE|1F1A17|2B211B|181210|6F655C|554D47|EFE7DC|FDF0ED|F5C7BD|F4EFEA)\b/i;
const phase2Files = [
  "features/dashboard/components/dashboard-shell.tsx",
  "features/orders/components/live-orders-board.tsx",
  "features/pos/components/pos-terminal.tsx",
  "features/billing/components/billing-view.tsx",
  "features/billing/components/receipt-modal.tsx",
  "features/billing/components/upi-qr-modal.tsx",
  "features/inventory/components/inventory-manager.tsx",
  "features/reports/components/reports-dashboard.tsx",
  "features/tables/components/floor-view.tsx",
  "features/tables/components/tables-manager.tsx",
  "features/tables/components/qr-modal.tsx",
  "features/tables/components/printable-a4-sheet.tsx",
  "features/tables/components/table-card-preview.tsx",
  "features/tables/components/table-form-dialog.tsx",
  "features/menu/components/menu-manager.tsx",
  "features/menu/components/bulk-price-modal.tsx",
  "features/menu/components/item-form-dialog.tsx",
  "features/menu/components/modifier-manager-dialog.tsx",
  "features/subscriptions/components/subscription-manager.tsx",
];

for (const rel of phase2Files) {
  const src = read(rel);
  const m = src.match(LEGACY_HEX);
  assert(!m, `${rel} still contains legacy warm-coffee hex color ${m?.[0]}`);
}

// 3. Receipt modal preserves print styles and uses tactile thermal styling on screen
const receipt = read("features/billing/components/receipt-modal.tsx");
assert(receipt.includes("print:hidden") && receipt.includes("window.print()"), "ReceiptModal must preserve browser print behavior");

// 4. Existing mobile assertions remain intact (double-checked via dashboard-mobile.test.ts)
assert(shell.includes("mobileMenuOpen") && shell.includes("safe-area-inset-bottom"), "DashboardShell must keep mobile drawer and safe-area inset");

console.log("✓ All Phase 2 Redesign tests passed!");
