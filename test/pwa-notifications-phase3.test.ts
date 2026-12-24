import * as fs from "fs";
import * as path from "path";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`PWA & Notification Phase 3 Test Failure: ${msg}`);
  }
}

async function runPhase3Tests() {
  console.log("=== Testing Cryemic Phase 3: Real PWA & Push Notification Sheet ===");

  // -------------------------------------------------------------------------
  // 1. Verify Unified Cryemic Diner App Manifest (app/manifest.ts)
  // -------------------------------------------------------------------------
  console.log("1. Testing Web App Manifest...");
  const manifestPath = path.resolve(__dirname, "../app/manifest.ts");
  assert(fs.existsSync(manifestPath), "app/manifest.ts must exist");

  const manifestSource = fs.readFileSync(manifestPath, "utf-8");
  assert(manifestSource.includes('start_url: "/explore"'), "Manifest must have start_url set to '/explore'");
  assert(manifestSource.includes('scope: "/"'), "Manifest must have scope set to '/'");
  assert(manifestSource.includes('display: "standalone"'), "Manifest must have display set to 'standalone'");
  assert(manifestSource.includes('theme_color: "#167a00"'), "Manifest theme_color must be '#167a00'");
  assert(manifestSource.includes('background_color: "#eef7e7"'), "Manifest background_color must be '#eef7e7'");
  assert(manifestSource.includes("maskable"), "Manifest must provide maskable icons");
  assert(manifestSource.includes("/icons/icon-192.png"), "Manifest must reference icon-192.png");
  assert(manifestSource.includes("/icons/icon-512.png"), "Manifest must reference icon-512.png");
  console.log("  ✓ Web App Manifest specifies standalone Diner PWA with start_url /explore");

  // -------------------------------------------------------------------------
  // 2. Verify Offline Fallback Page (public/offline.html)
  // -------------------------------------------------------------------------
  console.log("2. Testing Offline Fallback Page...");
  const offlinePath = path.resolve(__dirname, "../public/offline.html");
  assert(fs.existsSync(offlinePath), "public/offline.html must exist");

  const offlineHtml = fs.readFileSync(offlinePath, "utf-8");
  assert(
    offlineHtml.includes("You're Offline") || offlineHtml.includes("offline"),
    "offline.html must indicate offline status"
  );
  assert(offlineHtml.includes("Retry Connection"), "offline.html must have a retry button");
  assert(offlineHtml.includes("#eef7e7"), "offline.html must match background token #eef7e7");
  assert(offlineHtml.includes("#167a00"), "offline.html must match brand primary token #167a00");
  assert(offlineHtml.includes("window.location.reload()"), "offline.html retry button must trigger page reload");
  console.log("  ✓ Offline fallback page exists and matches Cryemic design tokens");

  // -------------------------------------------------------------------------
  // 3. Verify Service Worker Safe Fetch Strategy (public/sw.js)
  // -------------------------------------------------------------------------
  console.log("3. Testing Service Worker Safe Fetch Strategy...");
  const swPath = path.resolve(__dirname, "../public/sw.js");
  assert(fs.existsSync(swPath), "public/sw.js must exist");

  const swSource = fs.readFileSync(swPath, "utf-8");
  assert(swSource.includes("cryemic-static-v3"), "Service Worker must use versioned cache 'cryemic-static-v3'");
  assert(swSource.includes("OFFLINE_URL"), "Service Worker must define OFFLINE_URL");
  assert(swSource.includes("self.skipWaiting()"), "Service Worker install must call self.skipWaiting()");
  assert(swSource.includes("clients.claim()"), "Service Worker activate must claim clients");

  // Check mutation bypass
  assert(
    swSource.includes('request.method !== "GET"'),
    "Service Worker must bypass cache for all non-GET requests"
  );

  // Check Next-Action (Server Action) bypass
  assert(
    swSource.includes('request.headers.get("Next-Action")') || swSource.includes('headers.has("next-action")'),
    "Service Worker must bypass cache for Next-Action (Server Actions)"
  );

  // Check React Server Component (_rsc) bypass
  assert(
    swSource.includes("_rsc") || swSource.includes('headers.has("rsc")'),
    "Service Worker must bypass cache for RSC payloads"
  );

  // Check API endpoint bypass
  assert(
    swSource.includes('url.pathname.startsWith("/api/")'),
    "Service Worker must bypass cache for /api/* endpoints"
  );

  // Check Supabase and Razorpay domain bypass
  assert(
    swSource.includes("supabase.co") || swSource.includes("supabase"),
    "Service Worker must bypass cache for Supabase domains"
  );
  assert(
    swSource.includes("razorpay.com") || swSource.includes("razorpay"),
    "Service Worker must bypass cache for Razorpay domains"
  );

  // Check Network-first navigation with offline fallback
  assert(
    swSource.includes('request.mode === "navigate"'),
    "Service Worker must intercept navigate requests"
  );
  assert(
    swSource.includes("cache.match(OFFLINE_URL)"),
    "Service Worker navigate fallback must return cached offline.html"
  );
  assert(
    swSource.includes("Promise.allSettled("),
    "Service Worker precaching must use Promise.allSettled so one 404 never blocks SW install"
  );
  console.log("  ✓ Service Worker safely bypasses mutations, Server Actions, RSC, APIs, and serves offline fallback");

  // -------------------------------------------------------------------------
  // 4. Verify Order Ready Push Notification Dispatch in features/orders/actions.ts
  // -------------------------------------------------------------------------
  console.log("4. Testing Order Ready Push Notification Dispatch...");
  const orderActionsPath = path.resolve(__dirname, "../features/orders/actions.ts");
  const orderActionsSource = fs.readFileSync(orderActionsPath, "utf-8");

  assert(
    orderActionsSource.includes('status === "ready"'),
    "updateOrderStatusAction must check for transition to 'ready' status"
  );
  assert(
    orderActionsSource.includes("push_subscriptions"),
    "updateOrderStatusAction must query linked customer push_subscriptions"
  );
  assert(
    orderActionsSource.includes("sendPushToSubscription"),
    "updateOrderStatusAction must call sendPushToSubscription"
  );
  assert(
    orderActionsSource.includes("Your order is ready! ☕") || orderActionsSource.toLowerCase().includes("ready"),
    "Push alert must specify Order Ready message"
  );
  assert(
    orderActionsSource.includes("/order/${orderTokenForPush}") ||
      orderActionsSource.includes("/order/${currentOrder.public_token}"),
    "Order Ready push notification must link to /order/[token], not /bill/[token]"
  );
  const tokenFnStart = orderActionsSource.indexOf("export async function getOrderByPublicTokenAction");
  const tokenFnSlice = orderActionsSource.slice(tokenFnStart, tokenFnStart + 900);
  assert(
    tokenFnSlice.includes("restaurant_id"),
    "getOrderByPublicTokenAction must select restaurant_id so /order/[token] does not 404"
  );
  console.log("  ✓ Order ready status transition dispatches lock-screen Web Push chime");

  // -------------------------------------------------------------------------
  // 5. Verify Big Notification & Install Sheet (PushOptInBanner)
  // -------------------------------------------------------------------------
  console.log("5. Testing PushOptInBanner UI & Logic...");
  const bannerPath = path.resolve(__dirname, "../features/marketing/components/push-opt-in-banner.tsx");
  const bannerSource = fs.readFileSync(bannerPath, "utf-8");

  assert(
    bannerSource.includes("display-mode: standalone"),
    "PushOptInBanner must detect standalone PWA mode"
  );
  assert(
    bannerSource.includes("beforeinstallprompt"),
    "PushOptInBanner must capture Chromium beforeinstallprompt"
  );
  assert(
    bannerSource.includes("Add to Home Screen"),
    "PushOptInBanner must provide iOS Safari Add to Home Screen guide"
  );
  assert(
    bannerSource.includes("push_prompt_dismissed_until_"),
    "PushOptInBanner must track dismissal cooldown in localStorage"
  );
  assert(
    bannerSource.includes("7 * 24 * 60 * 60 * 1000"),
    "PushOptInBanner dismissal cooldown must be 7 days"
  );
  assert(
    bannerSource.includes("isOpen") && bannerSource.includes("onClose"),
    "PushOptInBanner must support controlled isOpen and onClose props"
  );

  // Check cold menu non-interruption
  const orderingViewPath = path.resolve(__dirname, "../features/orders/components/customer-ordering-view.tsx");
  const orderingViewSource = fs.readFileSync(orderingViewPath, "utf-8");
  assert(
    orderingViewSource.includes('trigger="immediate"') &&
      orderingViewSource.includes('variant="sheet"'),
    "customer-ordering-view.tsx must show the prominent sheet modal immediately on ordering"
  );

  const orderStatusViewPath = path.resolve(__dirname, "../features/orders/components/customer-order-status-view.tsx");
  const orderStatusViewSource = fs.readFileSync(orderStatusViewPath, "utf-8");
  assert(
    orderStatusViewSource.includes('trigger="post_order"') &&
      orderStatusViewSource.includes('variant="sheet"'),
    "customer-order-status-view.tsx must use trigger='post_order' with variant='sheet'"
  );
  console.log("  ✓ Opt-in banner displays prominent sheet modal immediately on menu & post-order with 7-day cooldown");

  // -------------------------------------------------------------------------
  // 6. Verify PWA Explore (/explore) & Settings (/settings) Routes
  // -------------------------------------------------------------------------
  console.log("6. Testing /explore and /settings routes...");
  const explorePagePath = path.resolve(__dirname, "../app/explore/page.tsx");
  const exploreClientPath = path.resolve(__dirname, "../app/explore/explore-client.tsx");
  const settingsPagePath = path.resolve(__dirname, "../app/settings/page.tsx");

  assert(fs.existsSync(explorePagePath), "app/explore/page.tsx must exist");
  assert(fs.existsSync(exploreClientPath), "app/explore/explore-client.tsx must exist");
  assert(fs.existsSync(settingsPagePath), "app/settings/page.tsx must exist");

  const exploreSource = fs.readFileSync(explorePagePath, "utf-8");
  assert(exploreSource.includes("public_cafe_discovery"), "Explore page must query public_cafe_discovery view");

  const settingsSource = fs.readFileSync(settingsPagePath, "utf-8");
  assert(settingsSource.includes("cryemic-static-v3"), "Settings page must display cache version cryemic-static-v3");
  assert(settingsSource.includes("reg.update()"), "Settings page must allow checking for PWA updates");
  assert(settingsSource.includes("caches.delete"), "Settings page must allow clearing cache");
  console.log("  ✓ /explore and /settings provide complete PWA landing and client management");

  console.log("\n>>> ALL PHASE 3 PWA & PUSH NOTIFICATION TESTS PASSED SUCCESSFULLY! <<<\n");
}

runPhase3Tests().catch((err) => {
  console.error(err);
  process.exit(1);
});
