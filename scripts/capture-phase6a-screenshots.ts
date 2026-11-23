import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function capture() {
  const outputDir = path.resolve(process.cwd(), "screenshots", "phase6a");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const widths = [360, 1280];

  // 1. Explore Home Feed (/explore)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/explore", { waitUntil: "networkidle" });
    const screenshotPath = path.join(outputDir, `explore-feed-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured /explore at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 2. Explore Location Modal (/explore with modal open)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/explore", { waitUntil: "networkidle" });
    const changeBtn = page.locator("button:has-text('Change')").first();
    if (await changeBtn.isVisible()) {
      await changeBtn.click();
      await page.waitForTimeout(300);
    }
    const screenshotPath = path.join(outputDir, `explore-location-modal-${width}.png`);
    await page.screenshot({ path: screenshotPath });
    console.log(`Captured location modal at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  // 3. City Explore Page (/explore/pune)
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto("http://localhost:3000/explore/pune", { waitUntil: "networkidle" });
    const screenshotPath = path.join(outputDir, `explore-city-pune-${width}.png`);
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Captured /explore/pune at ${width}px -> ${screenshotPath}`);
    await page.close();
  }

  await browser.close();
  console.log("All Phase 6A screenshots captured successfully!");
}

capture().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
