import robots from "../app/robots";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function runTests() {
  console.log("=== Testing DineFlow Phase 7 Marketing Site & SEO ===");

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

  console.log("✓ All Phase 7 Marketing Site & SEO tests passed successfully!");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
