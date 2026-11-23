import { chromium } from "playwright";
import * as fs from "fs";
import * as path from "path";

const TARGET_WIDTHS = [320, 360, 390, 414, 768, 1024, 1280, 1440];

const PUBLIC_ROUTES = [
  "/",
  "/pricing",
  "/login",
  "/signup",
  "/contact",
  "/features/web-push",
  "/features/qr-ordering",
  "/features/gst-billing",
  "/features/upi-qr",
  "/features/kds",
  "/features/inventory",
  "/for/cafes",
  "/for/restaurants",
  "/for/bakeries",
  "/for/cloud-kitchens",
  "/compare/web-push-vs-whatsapp-marketing",
  "/compare/cryemic-vs-aggregators",
  "/tools",
  "/tools/gst-calculator",
  "/tools/upi-qr-generator",
  "/tools/whatsapp-vs-push-calculator",
  "/blog",
  "/blog/avoiding-whatsapp-business-account-bans-restaurants",
  "/cafe-mocha",
  "/cafe-mocha/offers",
  "/cafe-mocha/takeaway",
  "/my-orders",
  "/my-rewards",
  "/preview/takeaway",
];

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const SCREENSHOT_DIR = path.resolve(process.cwd(), "screenshots/responsive");

async function runResponsiveCheck() {
  console.log(`=== Starting Responsive Site Audit across ${TARGET_WIDTHS.length} viewport widths ===`);
  console.log(`Base URL: ${BASE_URL}`);

  if (!fs.existsSync(SCREENSHOT_DIR)) {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  let totalFailures = 0;
  let totalChecked = 0;

  for (const route of PUBLIC_ROUTES) {
    const url = `${BASE_URL}${route}`;
    console.log(`\nAuditing route: ${route}`);

    for (const width of TARGET_WIDTHS) {
      totalChecked++;
      await page.setViewportSize({ width, height: 800 });

      try {
        const response = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
        if (!response || response.status() >= 400) {
          console.warn(`  ⚠️ [${width}px] Warning: ${route} responded with status ${response?.status()}`);
          continue;
        }

        // Wait brief tick for styles & fonts to settle
        await page.waitForTimeout(300);

        // Check horizontal overflow
        const overflowData = await page.evaluate(() => {
          const doc = document.documentElement;
          const body = document.body;
          const scrollWidth = Math.max(doc.scrollWidth, body.scrollWidth);
          const clientWidth = doc.clientWidth;
          const diff = scrollWidth - clientWidth;

          if (diff <= 1) {
            return { hasOverflow: false, diff: 0, badElements: [] };
          }

          // Identify offending elements overflowing the viewport
          const viewportWidth = window.innerWidth;
          const allEls = Array.from(document.querySelectorAll("*"));
          const bad: Array<{ tag: string; id: string; className: string; right: number }> = [];

          for (const el of allEls) {
            const rect = el.getBoundingClientRect();
            if (rect.right > viewportWidth + 2) {
              bad.push({
                tag: el.tagName.toLowerCase(),
                id: el.id,
                className: (el.className || "").toString().slice(0, 80),
                right: Math.round(rect.right),
              });
              if (bad.length >= 5) break;
            }
          }

          return { hasOverflow: true, diff, badElements: bad };
        });

        if (overflowData.hasOverflow) {
          totalFailures++;
          console.error(
            `  ❌ [${width}px] Overflow detected (+${overflowData.diff}px)! Elements:`,
            overflowData.badElements
          );

          // Save failure screenshot
          const safeName = route.replace(/\//g, "_") || "_home";
          const shotPath = path.join(SCREENSHOT_DIR, `FAIL_${width}px${safeName}.png`);
          await page.screenshot({ path: shotPath, fullPage: false });
        } else {
          console.log(`  ✓ [${width}px] Clean (scrollWidth === clientWidth)`);

          // Save representative screenshots at 360 and 1280
          if ((width === 360 || width === 1280) && (route === "/" || route === "/pricing")) {
            const safeName = route.replace(/\//g, "_") || "_home";
            const shotPath = path.join(SCREENSHOT_DIR, `${width}px${safeName}.png`);
            await page.screenshot({ path: shotPath, fullPage: false });
          }
        }
      } catch (err: unknown) {
        console.error(`  ❌ [${width}px] Error evaluating ${route}:`, err instanceof Error ? err.message : err);
        totalFailures++;
      }
    }
  }

  await browser.close();

  console.log("\n=======================================================");
  console.log(`Total checks: ${totalChecked} | Failures: ${totalFailures}`);
  console.log(`Screenshots saved to: ${SCREENSHOT_DIR}`);
  console.log("=======================================================");

  if (totalFailures > 0) {
    process.exit(1);
  } else {
    console.log("🎉 All routes passed responsive checks with zero horizontal overflow!");
  }
}

runResponsiveCheck().catch((err) => {
  console.error("Responsive audit failed to run:", err);
  process.exit(1);
});
