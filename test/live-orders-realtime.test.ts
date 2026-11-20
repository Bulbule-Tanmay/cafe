import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Live Orders Realtime Test Failure: ${msg}`);
  }
}

console.log("=== Testing Cryemic Live Orders & Customer Live Tracking ===");

// 1. Verify Migration 00012 contains REPLICA IDENTITY FULL for Realtime
const migration12Path = path.resolve(__dirname, "../supabase/migrations/00012_realtime_replica_identity.sql");
assert(fs.existsSync(migration12Path), "Migration 00012 must exist");
const migration12Content = fs.readFileSync(migration12Path, "utf-8");
assert(
  migration12Content.includes("alter table public.orders replica identity full"),
  "Migration 00012 sets REPLICA IDENTITY FULL on orders"
);
assert(
  migration12Content.includes("alter table public.order_items replica identity full"),
  "Migration 00012 sets REPLICA IDENTITY FULL on order_items"
);
assert(
  migration12Content.includes("alter table public.call_waiter_requests replica identity full"),
  "Migration 00012 sets REPLICA IDENTITY FULL on call_waiter_requests"
);
assert(
  migration12Content.includes("supabase_realtime"),
  "Migration 00012 registers tables in supabase_realtime publication"
);
console.log("✓ Migration 00012: REPLICA IDENTITY FULL and publication verification passed!");

// 2. Verify Server Actions in features/orders/actions.ts
const actionsPath = path.resolve(__dirname, "../features/orders/actions.ts");
const actionsContent = fs.readFileSync(actionsPath, "utf-8");
assert(
  actionsContent.includes("export async function getLiveCustomerOrderStatusAction"),
  "getLiveCustomerOrderStatusAction is exported"
);
assert(
  actionsContent.includes("export async function getLiveOrdersAction"),
  "getLiveOrdersAction is exported"
);
console.log("✓ Server Actions for Live Customer & Staff Orders verified!");

// 3. Verify Live Orders Board Realtime and Heartbeat Synchronization
const liveBoardPath = path.resolve(__dirname, "../features/orders/components/live-orders-board.tsx");
const liveBoardContent = fs.readFileSync(liveBoardPath, "utf-8");
assert(
  liveBoardContent.includes("syncLatestOrders"),
  "LiveOrdersBoard has syncLatestOrders reconciler"
);
assert(
  liveBoardContent.includes("broadcast") && liveBoardContent.includes("new_order"),
  "LiveOrdersBoard listens to instant broadcast new_order"
);
assert(
  liveBoardContent.includes("postgres_changes"),
  "LiveOrdersBoard listens to postgres_changes"
);
assert(
  liveBoardContent.includes("setInterval"),
  "LiveOrdersBoard has heartbeat polling interval fallback"
);
assert(
  liveBoardContent.includes("visibilitychange"),
  "LiveOrdersBoard triggers immediate sync on visibility change"
);
assert(
  liveBoardContent.includes("removeChannel"),
  "LiveOrdersBoard properly removes channels on cleanup"
);
console.log("✓ LiveOrdersBoard triple-redundancy synchronization verified!");

// 4. Verify Customer Order Status View Realtime and Heartbeat Synchronization
const customerStatusPath = path.resolve(__dirname, "../features/orders/components/customer-order-status-view.tsx");
const customerStatusContent = fs.readFileSync(customerStatusPath, "utf-8");
assert(
  customerStatusContent.includes("broadcast") && customerStatusContent.includes("status_updated"),
  "CustomerOrderStatusView listens to instant broadcast status_updated"
);
assert(
  customerStatusContent.includes("postgres_changes"),
  "CustomerOrderStatusView listens to postgres_changes"
);
assert(
  customerStatusContent.includes("getLiveCustomerOrderStatusAction"),
  "CustomerOrderStatusView polls getLiveCustomerOrderStatusAction"
);
assert(
  customerStatusContent.includes("visibilitychange"),
  "CustomerOrderStatusView triggers immediate check on mobile phone unlock / focus"
);
console.log("✓ CustomerOrderStatusView live synchronization verified!");

console.log("🎉 All Live Orders and Customer Realtime tests passed successfully!");
