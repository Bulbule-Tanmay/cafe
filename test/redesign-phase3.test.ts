import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Phase 3 Redesign Test Failure: ${msg}`);
  }
}

const root = path.resolve(__dirname, "..");
const read = (rel: string) => fs.readFileSync(path.join(root, rel), "utf-8");

console.log("=== Testing Cryemic Redesign Phase 3 (Customer Menu & Ordering) ===");

const LEGACY_HEX = /#(B8402A|9E3522|D4573A|A03520|852514|FAF7F2|F2ECE1|F5F0E8|F4EDE2|F4EFEA|E9E1D3|E7DFD3|D5CABE|EFE7DC|FDF0ED|F5C7BD|1F1A17|2B211B|181210|181513|0E0C0B|6F655C|554D47|8C827A)\b/i;

const phase3Files = [
  "app/[slug]/page.tsx",
  "app/[slug]/[table]/page.tsx",
  "app/[slug]/takeaway/page.tsx",
  "features/orders/components/customer-ordering-view.tsx",
  "features/orders/components/customer-order-status-view.tsx",
  "features/orders/components/cart-drawer.tsx",
  "features/orders/components/modifier-sheet.tsx",
  "features/billing/components/public-receipt-client-view.tsx",
  "app/explore/explore-client.tsx",
  "app/my-orders/page.tsx",
  "app/my-rewards/page.tsx",
  "features/marketing/components/offers-opt-in-view.tsx",
  "features/marketing/components/push-opt-in-banner.tsx",
  "features/discovery/components/cafe-card.tsx",
  "features/discovery/components/explore-feed.tsx",
  "features/discovery/components/filter-bar.tsx",
  "features/discovery/components/location-modal.tsx",
  "features/discovery/components/waitlist-card.tsx",
];

for (const rel of phase3Files) {
  const src = read(rel);
  const m = src.match(LEGACY_HEX);
  assert(!m, `${rel} still contains legacy warm-coffee hex color ${m?.[0]}`);
}

// Public receipt uses serrated thermal tear-off edge and preserves print
const publicReceipt = read("features/billing/components/public-receipt-client-view.tsx");
assert(publicReceipt.includes("mp-receipt-edge"), "PublicReceiptClientView must render serrated thermal receipt edge");
assert(publicReceipt.includes("window.print()"), "PublicReceiptClientView must preserve print action");

// Public menu preserves JSON-LD Restaurant schema & FSSAI FoodMark
const menuPage = read("app/[slug]/page.tsx");
assert(menuPage.includes('"@type": "Restaurant"'), "Public menu must preserve Restaurant JSON-LD schema");
assert(menuPage.includes("FoodMark"), "Public menu must preserve Indian FSSAI FoodMark indicator");

console.log("✓ All Phase 3 Redesign tests passed!");
