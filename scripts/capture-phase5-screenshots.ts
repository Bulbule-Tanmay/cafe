import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function capture() {
  const outputDir = path.resolve(process.cwd(), "screenshots", "phase5");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const widths = [360, 768, 1280];
  const tabs = ["overview", "cafes", "subscriptions", "health"] as const;

  for (const tab of tabs) {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 950 } });
      await page.goto("http://localhost:3000/preview/admin", { waitUntil: "networkidle" });

      // Click the tab switcher button
      const tabBtn = page.locator(`button:has-text("${tab}")`).first();
      if (await tabBtn.isVisible()) {
        await tabBtn.click();
        await page.waitForTimeout(300);
      }

      const screenshotPath = path.join(outputDir, `admin-${tab}-${width}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`Captured ${tab} at ${width}px -> ${screenshotPath}`);
      await page.close();
    }
  }

  await browser.close();
  console.log("All Phase 5 screenshots captured successfully!");
}

capture().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
