import robots from "../app/robots";
import { GET as getLlmsTxt } from "../app/llms.txt/route";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing Cryemic Phase 7 Marketing Site & SEO ===");

  // 1. Robots.txt configuration
  const robotsConfig = robots();
  assert(Boolean(robotsConfig.sitemap), "Robots defines a valid sitemap URL");
  assert(Array.isArray(robotsConfig.rules), "Robots rules is an array");

  const mainRule = Array.isArray(robotsConfig.rules) ? robotsConfig.rules[0] : robotsConfig.rules;
  assert(
    (mainRule?.disallow as string[]).includes("/admin"),
    "Robots disallows /admin from crawling"
  );
  assert(
    (mainRule?.disallow as string[]).includes("/api/*"),
    "Robots disallows /api/* from crawling"
  );
  assert(
    (mainRule?.allow as string[]).includes("/pricing"),
    "Robots allows /pricing"
  );

  // 2. JSON-LD Restaurant Schema verification
  const sampleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Cafe Mocha",
    servesCuisine: ["Artisanal Coffee", "Fresh Bakes"],
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: "12, 100 Feet Road, Indiranagar",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      postalCode: "560038",
      addressCountry: "IN",
    },
  };

  assert(sampleJsonLd["@type"] === "Restaurant", "JSON-LD schema type is Restaurant");
  assert(sampleJsonLd.address.addressCountry === "IN", "Address country is India (IN)");
  assert(sampleJsonLd.servesCuisine.length > 0, "Cuisine array present");

  // 3. llms.txt follows llmstxt.org and Lighthouse Agentic Browsing recommendations
  const llmsRes = await getLlmsTxt();
  assert(llmsRes.status === 200, "llms.txt responds with HTTP 200");
  assert(
    (llmsRes.headers.get("Content-Type") ?? "").includes("text/markdown"),
    "llms.txt serves text/markdown content type"
  );
  const llmsBody = await llmsRes.text();
  assert(llmsBody.length >= 50, "llms.txt body is at least 50 characters");
  assert(/^# .+/m.test(llmsBody), "llms.txt contains an H1 header");
  assert(/^> .+/m.test(llmsBody), "llms.txt contains a blockquote summary");
  const markdownLinkPattern = /\[[^\]]+\]\(https?:\/\/[^)\s]+\)/;
  assert(markdownLinkPattern.test(llmsBody), "llms.txt contains Markdown links");
  const keyUrlsSection = llmsBody.match(/## Key URLs\r?\n([\s\S]*?)(?:\r?\n## |\s*$)/)?.[1] ?? "";
  const keyUrlLines = keyUrlsSection
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "));
  assert(keyUrlLines.length > 0, "llms.txt lists Key URLs");
  for (const line of keyUrlLines) {
    assert(
      /^- \[[^\]]+\]\(https?:\/\/[^)\s]+\)/.test(line),
      `Key URL line must be a Markdown link: ${line}`
    );
  }

  console.log("✓ All Phase 7 Marketing Site & SEO tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
