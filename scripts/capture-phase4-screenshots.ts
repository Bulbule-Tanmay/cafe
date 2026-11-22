import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function capture() {
  const outputDir = path.resolve(process.cwd(), "screenshots", "phase4");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const widths = [360, 1280];

  // 1. Capture Billing Preview with Cash Tender and Round-Up active
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/preview/billing", { waitUntil: "networkidle" });

    // Click 100% Cash payment button
    const cashBtn = page.locator('button:has-text("100% Cash")').first();
    if (await cashBtn.isVisible()) {
      await cashBtn.click();
    }

    // Fill in Cash Tendered input with 500 (bill is 400, diff = 100, eligible roundup = 9)
    const tenderInput = page.locator('input[placeholder*="Enter cash handed"]').first();
    if (await tenderInput.isVisible()) {
      await tenderInput.fill("500");
    }

    await page.waitForTimeout(400);

    const screenshotPath = path.join(outputDir, `billing-cash-roundup-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured billing with round-up at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 2. Capture Settings Preview with Round-Up Rewards Tab Active
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/preview/settings", { waitUntil: "networkidle" });

    // Click "Round-Up Rewards" tab
    const rewardsTabBtn = page.locator('button:has-text("Round-Up Rewards")').first();
    if (await rewardsTabBtn.isVisible()) {
      await rewardsTabBtn.click();
      await page.waitForTimeout(400);
    }

    const screenshotPath = path.join(outputDir, `settings-rewards-tab-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured settings rewards tab at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 3. Capture Digital Receipt with Round-Up Credit & Wallet Redemption
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/preview/receipt", { waitUntil: "networkidle" });

    const screenshotPath = path.join(outputDir, `receipt-rewards-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured digital receipt with rewards at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  await browser.close();
  console.log("All Phase 4 screenshots successfully captured!");
}

capture().catch((err) => {
  console.error(err);
  process.exit(1);
});
