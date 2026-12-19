import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Dashboard Mobile Test Failure: ${msg}`);
  }
}

console.log("=== Testing Restaurant Dashboard Mobile Views (Shell, Orders, Billing) ===");

const layoutPath = path.resolve(__dirname, "../app/[slug]/dashboard/layout.tsx");
const shellPath = path.resolve(__dirname, "../features/dashboard/components/dashboard-shell.tsx");
const ordersPath = path.resolve(__dirname, "../features/orders/components/live-orders-board.tsx");
const billingPath = path.resolve(__dirname, "../features/billing/components/billing-view.tsx");
const receiptModalPath = path.resolve(__dirname, "../features/billing/components/receipt-modal.tsx");

// 1. Dashboard Shell & Mobile Navigation
assert(fs.existsSync(shellPath), "DashboardShell client component must exist");
const layoutContent = fs.readFileSync(layoutPath, "utf-8");
const shellContent = fs.readFileSync(shellPath, "utf-8");

assert(layoutContent.includes("DashboardShell"), "Dashboard layout must delegate chrome to DashboardShell");
assert(shellContent.includes('"use client"'), "DashboardShell must be a Client Component");
assert(shellContent.includes("usePathname"), "DashboardShell must derive active nav state via usePathname");
assert(shellContent.includes("mobileMenuOpen"), "DashboardShell must include a mobile slide-out drawer state");
assert(shellContent.includes("aria-label=\"Open navigation menu\""), "DashboardShell must expose an accessible mobile menu button");
assert(shellContent.includes("safe-area-inset-bottom"), "DashboardShell mobile bottom nav must respect safe-area inset");
assert(shellContent.includes("logoutAction"), "DashboardShell must keep Sign Out reachable in the mobile drawer");
console.log("✓ DashboardShell mobile drawer, active route, and safe-area checks passed!");

// 2. Live Orders Mobile Layout
const ordersContent = fs.readFileSync(ordersPath, "utf-8");
assert(ordersContent.includes("mobileStage"), "LiveOrdersBoard must manage a mobile stage tab switcher");
assert(ordersContent.includes("md:hidden"), "LiveOrdersBoard must render mobile-only stage tabs");
assert(ordersContent.includes("md:min-h-[500px]"), "LiveOrdersBoard must not force 500px empty column heights on mobile");
const controlHeaderMatch = ordersContent.match(/Control Header[\s\S]{0,1800}flex flex-wrap items-center gap-2/);
assert(Boolean(controlHeaderMatch), "LiveOrdersBoard header control buttons must wrap on narrow screens");
console.log("✓ LiveOrdersBoard mobile stage switcher and header wrapping checks passed!");

// 3. Billing Dashboard Mobile Layout
const billingContent = fs.readFileSync(billingPath, "utf-8");
assert(billingContent.includes("mobilePane"), "BillingView must use master-detail pane switching on mobile");
assert(billingContent.includes("Back to Unbilled Orders"), "BillingView must offer a mobile back button from bill pane to orders list");
assert(billingContent.includes("md:hidden space-y-3"), "BillingView bill history must render a mobile card list without horizontal table scrolling");
assert(billingContent.includes("hidden md:block overflow-x-auto"), "BillingView bill history table must be desktop-only (md+)");
assert(billingContent.includes("flex-col-reverse sm:flex-row"), "BillingView settle/UPI actions must stack cleanly on mobile");
console.log("✓ BillingView mobile master-detail, actions, and history card checks passed!");

// 4. Receipt Modal Mobile Toolbar
const receiptContent = fs.readFileSync(receiptModalPath, "utf-8");
assert(
  receiptContent.includes("flex-col sm:flex-row"),
  "ReceiptModal toolbar must stack cleanly on narrow mobile screens"
);
console.log("✓ ReceiptModal mobile toolbar wrapping check passed!");

console.log("🎉 All Dashboard Mobile tests passed!");
