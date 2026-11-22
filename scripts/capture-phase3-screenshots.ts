import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function capture() {
  const outputDir = path.resolve(process.cwd(), "screenshots", "phase3");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();

  const routes = ["/explore", "/settings", "/offline.html"];
  const widths = [360, 1280];

  for (const route of routes) {
    const routeName = route.replace(/\//g, "-").replace(/^-/, "").replace(".html", "") || "home";
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      await page.goto(`http://localhost:3000${route}`, { waitUntil: "networkidle" });
      const screenshotPath = path.join(outputDir, `${routeName}-${width}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`Captured ${route} at ${width}px -> ${screenshotPath}`);
      await page.close();
    }
  }

  // Also capture with the Push Notification / Install Sheet open
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await page.goto(`http://localhost:3000/explore`, { waitUntil: "networkidle" });
    // Click the "Enable" button or "Install App" button to pop open the sheet
    const enableBtn = page.locator('button:has-text("Enable")').first();
    if (await enableBtn.isVisible()) {
      await enableBtn.click();
      await page.waitForTimeout(400); // allow bottom sheet animation
      const screenshotPath = path.join(outputDir, `explore-sheet-open-${width}.png`);
      await page.screenshot({ path: screenshotPath });
      console.log(`Captured explore with sheet open at ${width}px -> ${screenshotPath}`);
    }
    await page.close();
  }

  await browser.close();
  console.log("All Phase 3 screenshots successfully captured!");
}

capture().catch((err) => {
  console.error(err);
  process.exit(1);
});
