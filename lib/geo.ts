/**
 * Geographic utilities, OSM Nominatim Geocoding, and distance calculations
 * Complies with OpenStreetMap Nominatim Usage Policy:
 * - Rate limit: max 1 request/sec
 * - Custom descriptive User-Agent: Cryemic/2.0 (contact: support@cryemic.in)
 * - In-memory query caching
 */

export interface GeoLocation {
  lat: number;
  lng: number;
}

export interface ReportedGeoLocation extends GeoLocation {
  accuracy_m?: number | null;
}

export type LocationStatus = "verified" | "outside" | "uncertain" | "not_checked";

export interface LocationEvaluation {
  status: Exclude<LocationStatus, "not_checked">;
  distanceMeters: number | null;
  reason: "within_radius" | "outside_radius" | "borderline" | "low_accuracy" | "location_unavailable";
}

export const GEOFENCE_DEFAULT_RADIUS_M = 120;
export const GEOFENCE_MIN_RADIUS_M = 30;
export const GEOFENCE_MAX_RADIUS_M = 500;
export const GEOFENCE_MAX_ACCURACY_M = 150;
export const GEOFENCE_OUTSIDE_MULTIPLIER = 1.5;

function assertValidCoord(point: GeoLocation, label: string): void {
  if (
    !point ||
    typeof point.lat !== "number" ||
    typeof point.lng !== "number" ||
    !Number.isFinite(point.lat) ||
    !Number.isFinite(point.lng) ||
    point.lat < -90 ||
    point.lat > 90 ||
    point.lng < -180 ||
    point.lng > 180
  ) {
    throw new RangeError(`Invalid ${label} coordinates.`);
  }
}

/**
 * Calculates Great-Circle distance in meters between two lat/lng pairs via Haversine formula.
 * Throws RangeError on invalid/impossible coordinates.
 */
export function haversineMeters(a: GeoLocation, b: GeoLocation): number {
  assertValidCoord(a, "origin");
  assertValidCoord(b, "destination");

  const R = 6371000; // Earth mean radius in meters
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(Math.min(1, h)), Math.sqrt(Math.max(0, 1 - h)));
  return Math.round(R * c);
}

/**
 * Evaluates a diner's reported location against a restaurant geofence.
 * - verified: (distance - accuracy) <= radius (or distance <= radius when accuracy omitted)
 * - outside: (distance - accuracy) > radius * 1.5
 * - uncertain: location unavailable/denied, accuracy > 150 m, or borderline
 * Throws RangeError on impossible coordinates or negative/non-finite accuracy.
 */
export function evaluateLocation(input: {
  restaurant: { lat: number; lng: number; geofence_radius_m: number };
  reported: ReportedGeoLocation | null | undefined;
}): LocationEvaluation {
  const { restaurant, reported } = input;
  assertValidCoord(restaurant, "restaurant");

  const radius = restaurant.geofence_radius_m;
  if (typeof radius !== "number" || !Number.isFinite(radius) || radius < GEOFENCE_MIN_RADIUS_M || radius > GEOFENCE_MAX_RADIUS_M) {
    throw new RangeError("Invalid geofence radius.");
  }

  if (!reported) {
    return {
      status: "uncertain",
      distanceMeters: null,
      reason: "location_unavailable",
    };
  }

  assertValidCoord(reported, "reported");

  const accuracy = reported.accuracy_m;
  if (accuracy !== undefined && accuracy !== null) {
    if (typeof accuracy !== "number" || !Number.isFinite(accuracy) || accuracy < 0) {
      throw new RangeError("Invalid reported accuracy.");
    }
  }

  const distance = haversineMeters(restaurant, reported);

  if (accuracy !== undefined && accuracy !== null && accuracy > GEOFENCE_MAX_ACCURACY_M) {
    return {
      status: "uncertain",
      distanceMeters: distance,
      reason: "low_accuracy",
    };
  }

  const effectiveDistance =
    accuracy !== undefined && accuracy !== null ? Math.max(0, distance - accuracy) : distance;

  if (effectiveDistance <= radius) {
    return {
      status: "verified",
      distanceMeters: distance,
      reason: "within_radius",
    };
  }

  if (effectiveDistance > radius * GEOFENCE_OUTSIDE_MULTIPLIER) {
    return {
      status: "outside",
      distanceMeters: distance,
      reason: "outside_radius",
    };
  }

  return {
    status: "uncertain",
    distanceMeters: distance,
    reason: "borderline",
  };
}

export type DineInGeofenceOutcome =
  | { action: "allow"; locationStatus: "verified" | "not_checked"; distanceMeters: number | null }
  | { action: "hold"; locationStatus: "uncertain"; distanceMeters: number | null }
  | { action: "reject"; locationStatus: "outside" | "not_checked"; distanceMeters: number | null; error: string };

/**
 * Resolves the server-side dine-in ordering decision from restaurant flags and reported location.
 */
export function resolveDineInGeofenceOutcome(input: {
  qr_ordering_paused?: boolean | null;
  geofence_enabled?: boolean | null;
  geofence_radius_m?: number | null;
  lat?: number | null;
  lng?: number | null;
  reported?: ReportedGeoLocation | null;
}): DineInGeofenceOutcome {
  if (input.qr_ordering_paused) {
    return {
      action: "reject",
      locationStatus: "not_checked",
      distanceMeters: null,
      error: "QR ordering is temporarily paused at this café. Please order at the counter.",
    };
  }

  if (!input.geofence_enabled) {
    return {
      action: "allow",
      locationStatus: "not_checked",
      distanceMeters: null,
    };
  }

  if (
    input.lat === null ||
    input.lat === undefined ||
    input.lng === null ||
    input.lng === undefined ||
    !Number.isFinite(Number(input.lat)) ||
    !Number.isFinite(Number(input.lng))
  ) {
    // Restaurant coordinates missing despite flag; avoid locking out diners silently
    return {
      action: "allow",
      locationStatus: "not_checked",
      distanceMeters: null,
    };
  }

  const evaluation = evaluateLocation({
    restaurant: {
      lat: Number(input.lat),
      lng: Number(input.lng),
      geofence_radius_m: Number(input.geofence_radius_m ?? GEOFENCE_DEFAULT_RADIUS_M),
    },
    reported: input.reported ?? null,
  });

  if (evaluation.status === "verified") {
    return {
      action: "allow",
      locationStatus: "verified",
      distanceMeters: evaluation.distanceMeters,
    };
  }

  if (evaluation.status === "outside") {
    return {
      action: "reject",
      locationStatus: "outside",
      distanceMeters: evaluation.distanceMeters,
      error: "You seem to be away from the café. Please place dine-in orders from your table.",
    };
  }

  return {
    action: "hold",
    locationStatus: "uncertain",
    distanceMeters: evaluation.distanceMeters,
  };
}

export interface GeocodedAddress {
  lat: number;
  lng: number;
  displayName: string;
}

export interface FeaturedCity {
  slug: string;
  name: string;
  state: string;
  lat: number;
  lng: number;
}

export const FEATURED_CITIES: FeaturedCity[] = [
  { slug: "pune", name: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { slug: "mumbai", name: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777 },
  { slug: "bengaluru", name: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946 },
  { slug: "delhi-ncr", name: "Delhi NCR", state: "Delhi", lat: 28.6139, lng: 77.209 },
  { slug: "hyderabad", name: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.4867 },
  { slug: "chennai", name: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707 },
  { slug: "kolkata", name: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639 },
  { slug: "ahmedabad", name: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714 },
  { slug: "jaipur", name: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873 },
  { slug: "goa", name: "Goa", state: "Goa", lat: 15.2993, lng: 74.124 },
];

/**
 * Calculates Great-Circle distance in km between two lat/lng pairs via Haversine formula
 */
export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  if (
    typeof lat1 !== "number" ||
    typeof lon1 !== "number" ||
    typeof lat2 !== "number" ||
    typeof lon2 !== "number"
  ) {
    return 0;
  }

  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 100) / 100;
}

/**
 * Human-readable distance formatter
 * e.g. 0.45 km -> "450 m", 1.83 km -> "1.8 km"
 */
export function formatDistanceKm(km: number | null | undefined): string {
  if (km === null || km === undefined || isNaN(km) || km < 0) {
    return "";
  }
  if (km < 1) {
    const meters = Math.max(50, Math.round(km * 1000));
    return `${meters} m`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Normalizes city string into a url slug
 */
export function normalizeCitySlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Looks up a featured city by slug or city name
 */
export function getCityBySlug(slugOrName: string): FeaturedCity | null {
  const normalized = normalizeCitySlug(slugOrName);
  const found = FEATURED_CITIES.find(
    (c) => c.slug === normalized || normalizeCitySlug(c.name) === normalized
  );
  if (found) return found;

  // Fallback synthetic city for any valid string
  const cleanName = slugOrName.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    slug: normalized,
    name: cleanName,
    state: "India",
    lat: 18.5204, // Default center
    lng: 73.8567,
  };
}

/**
 * Parses Vercel geo headers from server-side request
 */
export function extractVercelGeoHeaders(headers: {
  get: (name: string) => string | null;
} | Headers | Record<string, string | undefined>): {
  city: string | null;
  lat: number | null;
  lng: number | null;
} {
  let city: string | null = null;
  let lat: number | null = null;
  let lng: number | null = null;

  if (typeof headers.get === "function") {
    city = headers.get("x-vercel-ip-city");
    const latStr = headers.get("x-vercel-ip-latitude");
    const lngStr = headers.get("x-vercel-ip-longitude");
    if (latStr) lat = parseFloat(latStr);
    if (lngStr) lng = parseFloat(lngStr);
  } else {
    const dict = headers as Record<string, string | undefined>;
    city = dict["x-vercel-ip-city"] || null;
    if (dict["x-vercel-ip-latitude"]) lat = parseFloat(dict["x-vercel-ip-latitude"]);
    if (dict["x-vercel-ip-longitude"]) lng = parseFloat(dict["x-vercel-ip-longitude"]);
  }

  // Sanitize Vercel percent-encoded city name if needed
  if (city) {
    try {
      city = decodeURIComponent(city);
    } catch {
      // keep raw
    }
  }

  return {
    city: city || null,
    lat: lat && !isNaN(lat) ? lat : null,
    lng: lng && !isNaN(lng) ? lng : null,
  };
}

// ---------------------------------------------------------------------------
// Rate-Limited OpenStreetMap Nominatim Geocoder
// ---------------------------------------------------------------------------

let lastNominatimTimestamp = 0;
const NOMINATIM_MIN_INTERVAL_MS = 1000; // Strict OSM policy: 1 request/second
const geocodeCache = new Map<string, GeocodedAddress | null>();

/**
 * Delays execution until at least 1000ms has elapsed since the last Nominatim call
 */
async function throttleNominatim(): Promise<void> {
  const now = Date.now();
  const timeSinceLast = now - lastNominatimTimestamp;
  if (timeSinceLast < NOMINATIM_MIN_INTERVAL_MS) {
    const waitTime = NOMINATIM_MIN_INTERVAL_MS - timeSinceLast;
    await new Promise((resolve) => setTimeout(resolve, waitTime));
  }
  lastNominatimTimestamp = Date.now();
}

/**
 * Geocodes an address string using OpenStreetMap Nominatim
 * Respects 1 req/sec policy, User-Agent header, and uses in-memory caching.
 */
export async function geocodeAddressNominatim(query: {
  address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
}): Promise<GeocodedAddress | null> {
  const parts = [query.address, query.city, query.state, query.pincode, "India"]
    .map((p) => p?.trim())
    .filter(Boolean);

  if (parts.length <= 1) {
    return null;
  }

  const queryString = parts.join(", ");
  const cacheKey = queryString.toLowerCase();

  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey) || null;
  }

  try {
    await throttleNominatim();

    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", queryString);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    url.searchParams.set("addressdetails", "1");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "Cryemic/2.0 (contact: support@cryemic.in)",
        Accept: "application/json",
      },
      next: { revalidate: 86400 }, // Cache 24h
    });

    if (!res.ok) {
      console.warn(`Nominatim geocoding returned HTTP ${res.status}`);
      return null;
    }

    const data = await res.json();
    if (Array.isArray(data) && data.length > 0) {
      const top = data[0];
      const parsedLat = parseFloat(top.lat);
      const parsedLng = parseFloat(top.lon);

      if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
        const result: GeocodedAddress = {
          lat: parsedLat,
          lng: parsedLng,
          displayName: top.display_name || queryString,
        };
        geocodeCache.set(cacheKey, result);
        return result;
      }
    }

    // Fallback: search just city + pincode + India if street address was too specific
    if (query.city || query.pincode) {
      const broaderParts = [query.city, query.state, query.pincode, "India"]
        .map((p) => p?.trim())
        .filter(Boolean);
      const broaderQuery = broaderParts.join(", ");
      if (broaderQuery !== queryString) {
        await throttleNominatim();
        url.searchParams.set("q", broaderQuery);
        const broadRes = await fetch(url.toString(), {
          headers: {
            "User-Agent": "Cryemic/2.0 (contact: support@cryemic.in)",
            Accept: "application/json",
          },
        });
        if (broadRes.ok) {
          const broadData = await broadRes.json();
          if (Array.isArray(broadData) && broadData.length > 0) {
            const top = broadData[0];
            const parsedLat = parseFloat(top.lat);
            const parsedLng = parseFloat(top.lon);
            if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
              const result: GeocodedAddress = {
                lat: parsedLat,
                lng: parsedLng,
                displayName: top.display_name || broaderQuery,
              };
              geocodeCache.set(cacheKey, result);
              return result;
            }
          }
        }
      }
    }

    geocodeCache.set(cacheKey, null);
    return null;
  } catch (err) {
    console.error("OSM Nominatim Geocode error:", err);
    return null;
  }
}
