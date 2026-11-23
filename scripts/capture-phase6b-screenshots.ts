import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function capture() {
  const outputDir = path.resolve(process.cwd(), "screenshots", "phase6b");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const widths = [360, 1280];

  console.log("=== Capturing Cryemic Phase 6B Screenshots ===");

  // 1. Takeaway Menu Page (/cafe-mocha/takeaway)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/cafe-mocha/takeaway", { waitUntil: "networkidle" });
    const screenshotPath = path.join(outputDir, `takeaway-menu-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured takeaway menu at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 2. Cart Drawer with Takeaway Mode & Phone Input
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/cafe-mocha/takeaway", { waitUntil: "networkidle" });
    // Click "Add" on first menu item
    const addBtn = page.locator("button:has-text('Add')").first();
    if (await addBtn.isVisible()) {
      await addBtn.click();
      await page.waitForTimeout(400);
    }
    // Click view cart / floating bar if present
    const cartBtn = page.locator("button:has-text('View Order'), button:has-text('View Cart')").first();
    if (await cartBtn.isVisible()) {
      await cartBtn.click();
      await page.waitForTimeout(400);
    }
    const screenshotPath = path.join(outputDir, `cart-takeaway-${width}.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`Captured cart takeaway drawer at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 3. Diner Order Tracker with 4-Digit Pickup Code & Stepper (/preview/takeaway - Tracker)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/preview/takeaway", { waitUntil: "networkidle" });
    const screenshotPath = path.join(outputDir, `order-tracker-pickup-code-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured order tracker with pickup code at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 4. Live Orders Board with Takeaway Pills, Badges & Actions (/preview/takeaway - KDS)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 950 } });
    await page.goto("http://localhost:3000/preview/takeaway", { waitUntil: "networkidle" });
    const kdsBtn = page.locator("button:has-text('Kitchen / Staff KDS')").first();
    if (await kdsBtn.isVisible()) {
      await kdsBtn.click();
      await page.waitForTimeout(400);
    }
    const screenshotPath = path.join(outputDir, `live-orders-board-takeaway-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured live orders board with takeaway controls at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 5. Diner "My Orders" (/my-orders)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/my-orders", { waitUntil: "networkidle" });
    const screenshotPath = path.join(outputDir, `my-orders-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured /my-orders at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 6. Diner "My Rewards" (/my-rewards)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/my-rewards", { waitUntil: "networkidle" });
    const screenshotPath = path.join(outputDir, `my-rewards-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured /my-rewards at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  await browser.close();
  console.log("All Phase 6B screenshots captured successfully!");
}

capture().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
