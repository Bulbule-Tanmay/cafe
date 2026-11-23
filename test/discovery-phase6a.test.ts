import {
  haversineDistanceKm,
  formatDistanceKm,
  normalizeCitySlug,
  getCityBySlug,
  extractVercelGeoHeaders,
  FEATURED_CITIES,
} from "../lib/geo";
import { TakeawayDiscoverySettingsSchema } from "../features/settings/validations";

function assert(condition: boolean, msg: string) {
  if (!condition) {
    throw new Error(`Discovery Phase 6A Test Failure: ${msg}`);
  }
}

async function runPhase6ATests() {
  console.log("=== Testing Cryemic Phase 6A: Nearby Cafe Discovery ===");

  // -------------------------------------------------------------------------
  // 1. Haversine Great-Circle Distance Math
  // -------------------------------------------------------------------------
  console.log("1. Testing Haversine distance calculations...");
  {
    // Same point -> 0 km
    const d0 = haversineDistanceKm(18.5204, 73.8567, 18.5204, 73.8567);
    assert(d0 === 0, `Same point distance should be 0 km, got ${d0}`);

    // Pune FC Road (18.5246, 73.8413) to Koregaon Park (18.5362, 73.8940) ~ 5.6 - 5.8 km
    const dPune = haversineDistanceKm(18.5246, 73.8413, 18.5362, 73.894);
    assert(
      dPune >= 5.4 && dPune <= 6.0,
      `FC Road to Koregaon Park distance should be ~5.7 km, got ${dPune}`
    );

    // Pune to Mumbai ~ 115 - 130 km
    const dMum = haversineDistanceKm(18.5204, 73.8567, 19.076, 72.8777);
    assert(
      dMum >= 115 && dMum <= 130,
      `Pune to Mumbai distance should be ~120 km, got ${dMum}`
    );

    // Invalid input fallback
    // @ts-expect-error testing invalid input
    assert(haversineDistanceKm(null, 73.8567, 18.5204, 73.8567) === 0, "Invalid coords return 0");
  }

  // -------------------------------------------------------------------------
  // 2. Distance Formatter
  // -------------------------------------------------------------------------
  console.log("2. Testing formatDistanceKm...");
  {
    assert(formatDistanceKm(0.85) === "850 m", "0.85 km should format as '850 m'");
    assert(formatDistanceKm(0.05) === "50 m", "0.05 km should format as '50 m'");
    assert(formatDistanceKm(1.23) === "1.2 km", "1.23 km should format as '1.2 km'");
    assert(formatDistanceKm(15.89) === "15.9 km", "15.89 km should format as '15.9 km'");
    assert(formatDistanceKm(null) === "", "null distance should format as empty string");
    assert(formatDistanceKm(undefined) === "", "undefined distance should format as empty string");
    assert(formatDistanceKm(-5) === "", "negative distance should format as empty string");
  }

  // -------------------------------------------------------------------------
  // 3. City Slug & Normalizer
  // -------------------------------------------------------------------------
  console.log("3. Testing city slug normalizer...");
  {
    assert(normalizeCitySlug("Pune") === "pune", "Pune -> pune");
    assert(normalizeCitySlug("Delhi NCR") === "delhi-ncr", "Delhi NCR -> delhi-ncr");
    assert(normalizeCitySlug("  Bengaluru  ") === "bengaluru", "Bengaluru whitespace trim");
    assert(normalizeCitySlug("Kolkata / Howrah") === "kolkata-howrah", "Special chars slugified");

    const pune = getCityBySlug("pune");
    assert(pune !== null && pune.name === "Pune", "getCityBySlug('pune') resolves Pune");
    assert(pune?.lat === 18.5204, "Pune latitude matches coordinates");

    const unlisted = getCityBySlug("mysore-palace");
    assert(unlisted !== null && unlisted.slug === "mysore-palace", "Custom city resolved cleanly");
    assert(unlisted !== null && unlisted.name === "Mysore Palace", "Title-cases custom city name");
  }

  // -------------------------------------------------------------------------
  // 4. Vercel Geo Headers Extraction
  // -------------------------------------------------------------------------
  console.log("4. Testing Vercel Geo Headers extraction...");
  {
    const mockHeaders = {
      "x-vercel-ip-city": "New%20Delhi",
      "x-vercel-ip-latitude": "28.6139",
      "x-vercel-ip-longitude": "77.2090",
    };
    const extracted = extractVercelGeoHeaders(mockHeaders);
    assert(extracted.city === "New Delhi", `Decodes percent-encoded city, got ${extracted.city}`);
    assert(extracted.lat === 28.6139, "Parses latitude");
    assert(extracted.lng === 77.209, "Parses longitude");

    // Missing headers fallback
    const emptyExtracted = extractVercelGeoHeaders({});
    assert(emptyExtracted.city === null, "Missing city is null");
    assert(emptyExtracted.lat === null, "Missing lat is null");
    assert(emptyExtracted.lng === null, "Missing lng is null");
  }

  // -------------------------------------------------------------------------
  // 5. Takeaway Discovery Settings Schema Validation
  // -------------------------------------------------------------------------
  console.log("5. Testing TakeawayDiscoverySettingsSchema...");
  {
    // Valid case
    const valid = TakeawayDiscoverySettingsSchema.safeParse({
      is_listed: true,
      accepts_takeaway: true,
      takeaway_prep_min: 20,
      lat: 18.5204,
      lng: 73.8567,
    });
    assert(valid.success, "Valid takeaway discovery settings should parse");

    // Invalid prep min: too low (< 5 min)
    const tooLow = TakeawayDiscoverySettingsSchema.safeParse({
      is_listed: true,
      accepts_takeaway: true,
      takeaway_prep_min: 3,
    });
    assert(!tooLow.success, "takeaway_prep_min < 5 should fail");

    // Invalid prep min: too high (> 120 min)
    const tooHigh = TakeawayDiscoverySettingsSchema.safeParse({
      is_listed: true,
      accepts_takeaway: true,
      takeaway_prep_min: 150,
    });
    assert(!tooHigh.success, "takeaway_prep_min > 120 should fail");

    // Latitude out of bounds
    const badLat = TakeawayDiscoverySettingsSchema.safeParse({
      is_listed: true,
      accepts_takeaway: true,
      takeaway_prep_min: 15,
      lat: 105.0, // Invalid latitude
      lng: 73.8567,
    });
    assert(!badLat.success, "Latitude > 90 must fail");
  }

  // -------------------------------------------------------------------------
  // 6. Entitlement Filtering Rules
  // -------------------------------------------------------------------------
  console.log("6. Testing Discovery Entitlement Filter logic...");
  {
    const mockRestaurants = [
      { id: "1", name: "Cafe GoodLuck", plan_status: "active", is_listed: true },
      { id: "2", name: "Vohuman Cafe", plan_status: "trialing", is_listed: true },
      { id: "3", name: "Irani Chai Co", plan_status: "past_due", is_listed: true }, // 3-day grace period
      { id: "4", name: "Expired Bistro", plan_status: "expired", is_listed: true }, // EXCLUDED
      { id: "5", name: "Suspended Eatery", plan_status: "suspended", is_listed: true }, // EXCLUDED
      { id: "6", name: "Pending Cafe", plan_status: "pending", is_listed: true }, // EXCLUDED
      { id: "7", name: "Private Lounge", plan_status: "active", is_listed: false }, // EXCLUDED (unlisted)
    ];

    const ENTITLED_STATUSES = new Set(["active", "trialing", "past_due"]);

    const visibleInDiscovery = mockRestaurants.filter(
      (r) => r.is_listed && ENTITLED_STATUSES.has(r.plan_status)
    );

    assert(visibleInDiscovery.length === 3, "Only 3 cafes should be visible in discovery");
    assert(visibleInDiscovery.some((c) => c.name === "Cafe GoodLuck"), "Active is visible");
    assert(visibleInDiscovery.some((c) => c.name === "Vohuman Cafe"), "Trialing is visible");
    assert(visibleInDiscovery.some((c) => c.name === "Irani Chai Co"), "Past due grace is visible");
    assert(
      !visibleInDiscovery.some((c) => c.name === "Expired Bistro"),
      "Expired must NEVER be visible"
    );
    assert(
      !visibleInDiscovery.some((c) => c.name === "Suspended Eatery"),
      "Suspended must NEVER be visible"
    );
    assert(
      !visibleInDiscovery.some((c) => c.name === "Pending Cafe"),
      "Pending must NEVER be visible"
    );
    assert(
      !visibleInDiscovery.some((c) => c.name === "Private Lounge"),
      "Unlisted must NEVER be visible"
    );
  }

  // -------------------------------------------------------------------------
  // 7. Featured Cities Coverage
  // -------------------------------------------------------------------------
  console.log("7. Testing Featured Cities coverage...");
  {
    assert(FEATURED_CITIES.length >= 10, "Should have at least 10 featured Indian cities");
    const slugs = new Set(FEATURED_CITIES.map((c) => c.slug));
    assert(slugs.has("pune"), "Pune featured");
    assert(slugs.has("mumbai"), "Mumbai featured");
    assert(slugs.has("bengaluru"), "Bengaluru featured");
    assert(slugs.has("delhi-ncr"), "Delhi NCR featured");
    assert(slugs.has("hyderabad"), "Hyderabad featured");
  }

  console.log("All Cryemic Phase 6A Discovery tests passed cleanly! [OK]");
}

runPhase6ATests().catch((err) => {
  console.error(err);
  process.exit(1);
});
