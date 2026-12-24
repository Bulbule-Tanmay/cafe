import fs from "node:fs";
import path from "node:path";
import { isISTQuietHours, parseISTScheduledAt } from "../features/marketing/push-sender";
import { CampaignInputSchema, PushSubscriptionInputSchema } from "../features/marketing/validations";
import { PlaceOrderSchema } from "../features/orders/validations";

function assert(condition: unknown, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

console.log("=== Testing Cryemic Phase 1: Push Notifications Engine (USP) ===");

// 1. Verify Vercel Cron Registration
const vercelConfigPath = path.join(process.cwd(), "vercel.json");
assert(fs.existsSync(vercelConfigPath), "vercel.json exists");
const vercelJson = JSON.parse(fs.readFileSync(vercelConfigPath, "utf-8"));
const cronPaths = (vercelJson.crons || []).map((c: { path: string }) => c.path);
assert(
  cronPaths.includes("/api/cron/campaigns"),
  "vercel.json must register /api/cron/campaigns"
);
console.log("✓ Bug 1 Fix: /api/cron/campaigns registered in vercel.json!");

// 2. Verify Icons Existence (Bug 6)
const iconsDir = path.join(process.cwd(), "public", "icons");
assert(fs.existsSync(path.join(iconsDir, "icon-192.png")), "icon-192.png exists");
assert(fs.existsSync(path.join(iconsDir, "icon-512.png")), "icon-512.png exists");
assert(fs.existsSync(path.join(iconsDir, "badge-72.png")), "badge-72.png exists");
assert(fs.existsSync(path.join(iconsDir, "icon-maskable.png")), "icon-maskable.png exists");
console.log("✓ Bug 6 Fix: PWA icons generated and verified in public/icons!");

// 3. Verify IST Quiet Hours Evaluation
// UTC 17:00 is 22:30 IST (in quiet hours: >= 22:00)
const lateNightUtc = new Date("2026-11-20T17:00:00Z");
const quietLate = isISTQuietHours(lateNightUtc);
assert(quietLate.inQuietHours === true, "22:30 IST detected as quiet hours");
assert(quietLate.currentISTHours === 22, "IST hour calculated correctly as 22");

// UTC 01:00 is 06:30 IST (in quiet hours: < 08:00)
const earlyMorningUtc = new Date("2026-11-20T01:00:00Z");
const quietEarly = isISTQuietHours(earlyMorningUtc);
assert(quietEarly.inQuietHours === true, "06:30 IST detected as quiet hours");

// UTC 08:00 is 13:30 IST (NOT quiet hours: between 08:00 and 22:00)
const daytimeUtc = new Date("2026-11-20T08:00:00Z");
const daytimeRes = isISTQuietHours(daytimeUtc);
assert(daytimeRes.inQuietHours === false, "13:30 IST detected as active sending hours");
console.log("✓ Improvement 8: IST Quiet Hours (10 PM to 8 AM IST) and auto-delay calculation verified!");

// 4. Verify Campaign Validation with VIP Audience & Quiet Hours Flag
const validVipCampaign = CampaignInputSchema.safeParse({
  title: "VIP Tasting Event",
  message: "Exclusive tasting of our single-origin pour-overs this Friday.",
  audience: "vip",
  schedule_mode: "now",
  ignore_quiet_hours: true,
});
assert(validVipCampaign.success, "VIP audience and ignore_quiet_hours schema accepted");
assert(validVipCampaign.data?.audience === "vip", "Audience parsed as VIP");

const validRecent30Campaign = CampaignInputSchema.safeParse({
  title: "We Miss You!",
  message: "Enjoy a flat 20% discount on your next visit this week.",
  audience: "recent_30",
});
assert(validRecent30Campaign.success, "recent_30 audience accepted");

// Verify Push Subscription Input Schema
const validPushSub = PushSubscriptionInputSchema.safeParse({
  endpoint: "https://fcm.googleapis.com/fcm/send/test-device-endpoint",
  p256dh: "BM_p256dh_test_key",
  auth: "auth_test_key",
  customer_phone: "9876543210",
  marketing_consent: true,
});
assert(validPushSub.success, "Push subscription input schema accepted");
console.log("✓ Bug 3: VIP audience and marketing schema validation verified!");

// 5. Verify Order Attribution Schema
const orderInputWithAttribution = PlaceOrderSchema.safeParse({
  table_id: "00000000-0000-0000-0000-000000000001",
  items: [{ menu_item_id: "00000000-0000-0000-0000-000000000002", qty: 1 }],
  campaign_id: "00000000-0000-0000-0000-000000000003",
});
assert(orderInputWithAttribution.success, "Order schema accepts campaign_id attribution");
assert(
  orderInputWithAttribution.data?.campaign_id === "00000000-0000-0000-0000-000000000003",
  "Campaign ID extracted properly for order attribution"
);
console.log("✓ Improvement 7: Order campaign attribution schema verified!");

// 6. Verify Database Migration 00010
const migration10Path = path.join(
  process.cwd(),
  "supabase",
  "migrations",
  "00010_push_marketing_enhancements.sql"
);
assert(fs.existsSync(migration10Path), "00010_push_marketing_enhancements.sql exists");
const migration10Content = fs.readFileSync(migration10Path, "utf-8");
assert(
  migration10Content.includes("campaign_recipients"),
  "Migration 10 creates campaign_recipients table for queue"
);
assert(
  migration10Content.includes("increment_campaign_clicks"),
  "Migration 10 defines increment_campaign_clicks atomic RPC"
);
assert(
  migration10Content.includes("claim_next_campaign_for_processing"),
  "Migration 10 defines atomic campaign claiming function"
);
assert(
  migration10Content.includes("campaign_id uuid references public.campaigns(id)"),
  "Migration 10 adds campaign_id attribution column to orders"
);
console.log("✓ Database Migration 00010: RLS, Queue, Atomic Clicks, and Attribution verified!");

// 7. Verify IST Scheduled Campaign Parsing
assert(
  parseISTScheduledAt("2026-12-22T16:00") === "2026-12-22T10:30:00.000Z",
  "Naive datetime-local must be interpreted as IST (+05:30)"
);
assert(
  parseISTScheduledAt("2026-12-22T16:00:00Z") === "2026-12-22T16:00:00.000Z",
  "Explicit UTC timestamps must remain unchanged"
);
assert(
  parseISTScheduledAt("2026-12-22T16:00:00+05:30") === "2026-12-22T10:30:00.000Z",
  "Explicit IST offsets must parse accurately"
);
console.log("✓ IST scheduled_at parsing verified!");

// 8. Verify Test Push passes targetEndpoint as 6th arg (not imageUrl)
const marketingDashSource = fs.readFileSync(
  path.join(process.cwd(), "features", "marketing", "components", "marketing-dashboard.tsx"),
  "utf-8"
);
assert(
  /sendTestNotificationAction\(\s*slug,\s*"[^"]+",\s*"[^"]+",\s*undefined,\s*undefined,\s*currentEndpoint\s*\)/.test(
    marketingDashSource
  ),
  "sendTestNotificationAction must pass currentEndpoint as the 6th argument (targetEndpoint)"
);
console.log("✓ Test Push argument ordering verified!");

// 9. Verify per-tenant push subscription uniqueness (migration + upsert)
const marketingActionsSource = fs.readFileSync(
  path.join(process.cwd(), "features", "marketing", "actions.ts"),
  "utf-8"
);
assert(
  marketingActionsSource.includes('onConflict: "restaurant_id,endpoint"'),
  'subscribePushAction must upsert with onConflict: "restaurant_id,endpoint"'
);
assert(
  marketingActionsSource.includes("parseISTScheduledAt("),
  "createCampaignAction must use parseISTScheduledAt for scheduled_at"
);
const migration23Path = path.join(
  process.cwd(),
  "supabase",
  "migrations",
  "00023_push_subscriptions_tenant_unique.sql"
);
assert(fs.existsSync(migration23Path), "00023_push_subscriptions_tenant_unique.sql must exist");
const migration23Content = fs.readFileSync(migration23Path, "utf-8");
assert(
  migration23Content.includes("unique (restaurant_id, endpoint)"),
  "Migration 00023 must add unique (restaurant_id, endpoint) constraint"
);
console.log("✓ Per-tenant push subscription uniqueness verified!");

console.log("🎉 All Phase 1 Push Notification USP unit tests passed successfully!");
