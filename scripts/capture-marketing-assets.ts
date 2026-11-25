import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function run() {
  const outputDir = path.resolve(process.cwd(), "public", "marketing");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();

  console.log("Capturing marketing screenshot assets from local dev server...");

  // 1. Diner QR Menu (Mobile 390x800)
  {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/cafe-mocha", { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const p = path.join(outputDir, "screen-diner-menu.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-diner-menu.png");
    await page.close();
  }

  // 2. KDS Live Board (Desktop 1200x760)
  {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 760 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/preview/takeaway", { waitUntil: "networkidle" });
    const kdsBtn = page.locator("button:has-text('Kitchen / Staff KDS')").first();
    if (await kdsBtn.isVisible()) {
      await kdsBtn.click();
      await page.waitForTimeout(500);
    }
    const p = path.join(outputDir, "screen-kds-board.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-kds-board.png");
    await page.close();
  }

  // 3. Counter POS & Billing (Desktop 1200x760)
  {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 760 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/preview/billing", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const p = path.join(outputDir, "screen-pos-billing.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-pos-billing.png");
    await page.close();
  }

  // 4. GST Thermal / Digital Receipt (Mobile 400x780)
  {
    const page = await browser.newPage({
      viewport: { width: 400, height: 780 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/preview/receipt", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const p = path.join(outputDir, "screen-gst-receipt.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-gst-receipt.png");
    await page.close();
  }

  // 5. Owner Analytics & Health Dashboard (Desktop 1200x760)
  {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 760 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/preview/admin", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const p = path.join(outputDir, "screen-owner-dashboard.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-owner-dashboard.png");
    await page.close();
  }

  // 6. Push Offers / Tent Card (Mobile 390x844)
  {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/cafe-mocha/offers", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    const p = path.join(outputDir, "screen-push-offers.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-push-offers.png");
    await page.close();
  }

  // 7. Settings / Round-Up Rewards (Desktop 1200x760)
  {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 760 },
      deviceScaleFactor: 2,
    });
    await page.goto("http://localhost:3000/preview/settings", { waitUntil: "networkidle" });
    const tab = page.locator("button:has-text('Round-Up Rewards')").first();
    if (await tab.isVisible()) {
      await tab.click();
      await page.waitForTimeout(400);
    }
    const p = path.join(outputDir, "screen-settings-rewards.png");
    await page.screenshot({ path: p });
    console.log("✓ Captured screen-settings-rewards.png");
    await page.close();
  }

  await browser.close();
  console.log("All marketing screenshot assets generated in public/marketing/!");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
