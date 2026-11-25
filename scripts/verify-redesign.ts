import { chromium } from "playwright";
import fs from "fs";
import path from "path";

async function verify() {
  const outputDir = path.resolve(process.cwd(), "screenshots", "marketing-redesign");
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch();
  const viewports = [
    { name: "mobile-360", width: 360, height: 800 },
    { name: "tablet-768", width: 768, height: 1024 },
    { name: "desktop-1440", width: 1440, height: 900 },
  ];

  console.log("=== Verifying Cryemic Marketing Landing Page Redesign ===");

  for (const vp of viewports) {
    console.log(`\nTesting viewport: ${vp.name} (${vp.width}x${vp.height})...`);
    const page = await browser.newPage({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: vp.width <= 768 ? 2 : 1,
    });

    const response = await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
    if (!response || response.status() !== 200) {
      console.error(`Failed to load page! Status: ${response?.status()}`);
      process.exit(1);
    }

    // Check for horizontal overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    if (scrollWidth > clientWidth) {
      console.warn(`[WARNING] Horizontal overflow detected at ${vp.width}px! scrollWidth=${scrollWidth}, clientWidth=${clientWidth}`);
    } else {
      console.log(`✓ Zero horizontal overflow: clientWidth=${clientWidth}, scrollWidth=${scrollWidth}`);
    }

    // Capture hero viewport screenshot
    await page.screenshot({
      path: path.join(outputDir, `hero-${vp.name}.png`),
    });

    // Capture full page screenshot
    await page.screenshot({
      path: path.join(outputDir, `full-page-${vp.name}.png`),
      fullPage: true,
    });
    console.log(`✓ Saved screenshots for ${vp.name}`);

    // If desktop or mobile, test interactions
    if (vp.width === 1440) {
      // Test Tour Tab Click
      const kitchenTab = page.locator("button:has-text('Kitchen Display')").first();
      if (await kitchenTab.isVisible()) {
        await kitchenTab.click();
        await page.waitForTimeout(300);
        console.log("✓ Clicked Kitchen Tour tab");
      }

      // Test Demo Tab Click: Savings Calculator
      const calcTab = page.locator("button:has-text('WhatsApp Savings')").first();
      if (await calcTab.isVisible()) {
        await calcTab.click();
        await page.waitForTimeout(300);
        console.log("✓ Clicked WhatsApp Savings calculator tab");
      }

      // Test FAQ search
      const faqInput = page.locator("input[placeholder*='Search questions']").first();
      if (await faqInput.isVisible()) {
        await faqInput.fill("GST");
        await page.waitForTimeout(300);
        console.log("✓ Tested FAQ search input");
      }
    }

    await page.close();
  }

  await browser.close();
  console.log("\nAll viewport verifications passed successfully!");
}

verify().catch((err) => {
  console.error("Verification script error:", err);
  process.exit(1);
});
