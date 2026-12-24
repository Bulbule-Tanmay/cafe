import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

async function runTests() {
  console.log("=== Testing Samsung Web Push Opt-In Fixes ===");

  // 1. Unit test shared helper (features/marketing/push-client.ts)
  const {
    detectPushBrowser,
    isPushSupported,
    getChromeIntentUrl,
    withTimeout,
    logPushFailure,
  } = await import("../features/marketing/push-client");

  // Browser detection
  assert.deepEqual(
    detectPushBrowser(
      "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36"
    ),
    { browser: "samsung_internet", isSamsungInternet: true, isInApp: false, isIOS: false, isAndroid: true }
  );

  assert.deepEqual(
    detectPushBrowser(
      "Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36"
    ),
    { browser: "chrome", isSamsungInternet: false, isInApp: false, isIOS: false, isAndroid: true }
  );

  for (const inAppUa of [
    "Mozilla/5.0 (Linux; Android 13; SM-S911B; wv) AppleWebKit/537.36 Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 Mobile Safari/537.36 Instagram 315.0.0.29.109",
    "Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 Mobile Safari/537.36 [FBAN/FBIOS;FBAV/440.0]",
    "Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 Mobile Safari/537.36 WhatsApp/2.24.1",
  ]) {
    const detected = detectPushBrowser(inAppUa);
    assert.equal(detected.isInApp, true, `Expected in-app detection for UA: ${inAppUa}`);
    assert.equal(detected.browser, "in_app");
  }

  const iosInfo = detectPushBrowser(
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Version/17.4 Mobile/15E148 Safari/604.1"
  );
  assert.equal(iosInfo.isIOS, true);
  assert.equal(iosInfo.isAndroid, false);
  assert.equal(iosInfo.isSamsungInternet, false);
  console.log("  ✓ detectPushBrowser identifies Samsung Internet, Chrome, in-app, and iOS");

  // Push support checks
  assert.equal(
    isPushSupported({
      hasNotification: true,
      hasServiceWorker: true,
      hasPushManager: true,
      isInApp: false,
    }),
    true
  );
  assert.equal(
    isPushSupported({
      hasNotification: true,
      hasServiceWorker: true,
      hasPushManager: false,
      isInApp: false,
    }),
    false
  );
  assert.equal(
    isPushSupported({
      hasNotification: true,
      hasServiceWorker: true,
      hasPushManager: true,
      isInApp: true,
    }),
    false
  );
  console.log("  ✓ isPushSupported requires Notification, serviceWorker, PushManager, and non-in-app browser");

  // Chrome intent URL builder
  assert.equal(
    getChromeIntentUrl("https://cryemic.in/cafe-one/order/abc?x=1"),
    "intent://cryemic.in/cafe-one/order/abc?x=1#Intent;scheme=https;package=com.android.chrome;end"
  );
  assert.equal(getChromeIntentUrl("javascript:alert(1)"), null);
  console.log("  ✓ getChromeIntentUrl builds safe Android Chrome intent URL");

  // Timeout helper
  const fast = await withTimeout(Promise.resolve("ok"), 200, "fast");
  assert.equal(fast, "ok");

  await assert.rejects(
    () => withTimeout(new Promise(() => {}), 50, "Service worker ready"),
    /timed out/i
  );
  console.log("  ✓ withTimeout resolves fast promises and rejects hung promises");

  // Structured failure logger
  const warnings: unknown[][] = [];
  const origWarn = console.warn;
  console.warn = (...args: unknown[]) => warnings.push(args);
  try {
    logPushFailure(
      {
        reason: "dismissed",
        browser: "samsung_internet",
        permission: "default",
      },
      new Error("popup suppressed")
    );
  } finally {
    console.warn = origWarn;
  }
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][0], "[push] failure");
  const payload = warnings[0][1] as Record<string, unknown>;
  assert.equal(payload.browser, "samsung_internet");
  assert.equal(payload.permission, "default");
  assert.equal(payload.reason, "dismissed");
  assert.equal(payload.error, "popup suppressed");
  console.log("  ✓ logPushFailure logs browser, permission, reason, and error");

  // 2. Source contract checks for push-opt-in-banner.tsx, offers-opt-in-view.tsx, app/settings/page.tsx
  const root = process.cwd();
  const bannerSrc = fs.readFileSync(
    path.join(root, "features/marketing/components/push-opt-in-banner.tsx"),
    "utf8"
  );
  const offersSrc = fs.readFileSync(
    path.join(root, "features/marketing/components/offers-opt-in-view.tsx"),
    "utf8"
  );
  const pushClientSrc = fs.readFileSync(
    path.join(root, "features/marketing/push-client.ts"),
    "utf8"
  );
  assert.ok(
    pushClientSrc.includes("PUSH_SETUP_TIMEOUT_MS = 10_000"),
    "push-client.ts must define PUSH_SETUP_TIMEOUT_MS = 10_000"
  );

  const settingsSrc = fs.readFileSync(path.join(root, "app/settings/page.tsx"), "utf8");

  // Direct requestPermission() call with nothing awaited before it in handleSubscribe
  for (const [name, src] of [
    ["push-opt-in-banner.tsx", bannerSrc],
    ["offers-opt-in-view.tsx", offersSrc],
  ] as const) {
    const fnIdx = src.indexOf("const handleSubscribe = () =>");
    assert.ok(fnIdx !== -1, `${name}: handleSubscribe must be synchronous (not async) so nothing can be awaited before requestPermission()`);
    const permIdx = src.indexOf("Notification.requestPermission()", fnIdx);
    assert.ok(permIdx !== -1, `${name}: must call Notification.requestPermission() inside handleSubscribe`);
    const between = src.slice(fnIdx, permIdx);
    assert.ok(!between.includes("await "), `${name}: nothing may be awaited before Notification.requestPermission()`);

    // Must cover all 4 failure messages/actions
    assert.ok(src.includes("Open in Chrome"), `${name}: must offer 'Open in Chrome'`);
    assert.ok(src.includes("Copy link"), `${name}: must offer 'Copy link'`);
    assert.ok(src.includes("Android") && src.includes("Settings"), `${name}: must show Android Settings unblock steps`);
    assert.ok(src.includes("address bar"), `${name}: must tell user to check the address bar when dismissed/not shown`);
    assert.ok(src.includes("Try again"), `${name}: must offer 'Try again'`);
    assert.ok(src.includes("withTimeout"), `${name}: must wrap setup steps with 10s timeout`);
    assert.ok(src.includes("PUSH_SETUP_TIMEOUT_MS"), `${name}: must use PUSH_SETUP_TIMEOUT_MS`);
    assert.ok(src.includes("logPushFailure"), `${name}: must log failures with logPushFailure`);
  }

  // Must never offer install on Samsung Internet
  assert.ok(
    bannerSrc.includes("!isSamsungInternet"),
    "push-opt-in-banner.tsx must hide install prompt on Samsung Internet"
  );
  assert.ok(
    settingsSrc.includes("!isSamsungInternet"),
    "app/settings/page.tsx must hide install prompt on Samsung Internet"
  );

  // Must not auto-close the sheet inside handleSubscribe
  const bannerSubscribeEnd = bannerSrc.indexOf("const handleToggleMarketingConsent");
  const bannerSubscribeBody = bannerSrc.slice(
    bannerSrc.indexOf("const handleSubscribe"),
    bannerSubscribeEnd
  );
  assert.ok(
    !bannerSubscribeBody.includes("onClose?.()") &&
      !bannerSubscribeBody.includes("setInternalVisible(false)"),
    "push-opt-in-banner.tsx must never close the sheet inside handleSubscribe"
  );

  console.log("  ✓ Source contracts verified for banner, offers view, and settings page");
  console.log("\n>>> ALL SAMSUNG WEB PUSH OPT-IN TESTS PASSED <<<\n");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
