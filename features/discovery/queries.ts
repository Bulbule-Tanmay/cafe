import { createAdminClient } from "@/lib/supabase/admin";
import {
  type DiscoveryFilterParams,
  type DiscoveryResult,
  type NearbyCafe,
} from "./types";
import {
  haversineDistanceKm,
  FEATURED_CITIES,
  getCityBySlug,
  normalizeCitySlug,
  type FeaturedCity,
} from "@/lib/geo";

// Entitled subscription plan statuses permitted in public discovery
const ENTITLED_STATUSES = ["active", "trialing", "past_due"] as const;

interface RawRpcCafeRow {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  cuisine: string[] | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
  distance_km: number | null;
  is_open: boolean;
  accepts_takeaway: boolean;
  takeaway_prep_min: number | null;
  active_offer_tag: string | null;
  total_count: number | string | null;
}

/**
 * Searches and ranks nearby cafes for discovery
 */
export async function getNearbyCafes(
  params: DiscoveryFilterParams = {}
): Promise<DiscoveryResult> {
  const supabase = createAdminClient();
  const radiusKm = params.radiusKm ?? 15;
  const limit = params.limit ?? 24;
  const cursor = params.cursor ?? 0;
  const hasCoordinates =
    typeof params.lat === "number" && typeof params.lng === "number";

  // Try RPC first
  try {
    const { data, error } = await supabase.rpc("nearby_restaurants", {
      p_lat: hasCoordinates ? params.lat : null,
      p_lng: hasCoordinates ? params.lng : null,
      p_radius_km: radiusKm,
      p_limit: limit,
      p_cursor: cursor,
      p_city: params.city ? params.city.trim() : null,
      p_search: params.search ? params.search.trim() : null,
      p_veg_only: Boolean(params.vegOnly),
      p_cuisine: params.cuisine ? params.cuisine.trim() : null,
    });

    if (!error && Array.isArray(data)) {
      const rows = data as RawRpcCafeRow[];
      const totalCount =
        rows.length > 0 ? Number(rows[0].total_count ?? rows.length) : 0;

      const cafes: NearbyCafe[] = rows.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        logo_url: r.logo_url,
        cover_url: r.cover_url,
        cuisine: r.cuisine || [],
        address: r.address,
        city: r.city,
        state: r.state,
        pincode: r.pincode,
        lat: r.lat !== null ? Number(r.lat) : null,
        lng: r.lng !== null ? Number(r.lng) : null,
        distance_km: r.distance_km !== null ? Number(r.distance_km) : null,
        is_open: Boolean(r.is_open),
        accepts_takeaway: r.accepts_takeaway ?? true,
        takeaway_prep_min: Number(r.takeaway_prep_min ?? 15),
        active_offer_tag: r.active_offer_tag,
      }));

      return {
        cafes,
        totalCount,
        selectedCity: params.city || "Pune",
        locationSource: hasCoordinates ? "gps" : params.city ? "manual" : "default",
        userCoordinates: hasCoordinates ? { lat: params.lat!, lng: params.lng! } : null,
      };
    }
  } catch (rpcErr) {
    console.warn("RPC nearby_restaurants unavailable, falling back to direct table query:", rpcErr);
  }

  // Resilient fallback: Direct table query
  try {
    let query = supabase
      .from("restaurants")
      .select(
        "id, name, slug, logo_url, cover_url, cuisine, address, city, state, pincode, lat, lng, is_listed, plan_status, order_acceptance_mode, accepts_takeaway, takeaway_prep_min"
      )
      .eq("is_listed", true)
      .in("plan_status", ENTITLED_STATUSES);

    if (params.city) {
      query = query.ilike("city", params.city.trim());
    }
    if (params.search) {
      query = query.ilike("name", `%${params.search.trim()}%`);
    }

    const { data: rows, error } = await query;
    if (error || !rows) {
      return {
        cafes: [],
        totalCount: 0,
        selectedCity: params.city || "Pune",
        locationSource: "default",
      };
    }

    // Process and sort in-memory
    let processed: NearbyCafe[] = rows.map((r) => {
      let dist: number | null = null;
      if (hasCoordinates && r.lat !== null && r.lng !== null) {
        dist = haversineDistanceKm(
          params.lat!,
          params.lng!,
          Number(r.lat),
          Number(r.lng)
        );
      }
      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        logo_url: r.logo_url,
        cover_url: r.cover_url,
        cuisine: r.cuisine || [],
        address: r.address,
        city: r.city,
        state: r.state,
        pincode: r.pincode,
        lat: r.lat !== null ? Number(r.lat) : null,
        lng: r.lng !== null ? Number(r.lng) : null,
        distance_km: dist,
        is_open: true,
        accepts_takeaway: r.accepts_takeaway ?? true,
        takeaway_prep_min: Number(r.takeaway_prep_min ?? 15),
        active_offer_tag: null,
      };
    });

    // Distance filtering
    if (hasCoordinates) {
      processed = processed.filter(
        (c) => c.distance_km === null || c.distance_km <= radiusKm
      );
    }

    // Cuisine filtering
    if (params.cuisine) {
      const lowerCuisine = params.cuisine.toLowerCase();
      processed = processed.filter((c) =>
        c.cuisine.some((tag) => tag.toLowerCase() === lowerCuisine)
      );
    }

    // Veg filtering
    if (params.vegOnly) {
      processed = processed.filter((c) =>
        c.cuisine.some(
          (tag) =>
            tag.toLowerCase() === "veg" ||
            tag.toLowerCase() === "pure veg" ||
            tag.toLowerCase() === "vegetarian"
        )
      );
    }

    // Sorting
    if (params.sort === "prep_time") {
      processed.sort((a, b) => a.takeaway_prep_min - b.takeaway_prep_min);
    } else if (params.sort === "name") {
      processed.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      // nearest first
      processed.sort((a, b) => {
        if (a.distance_km !== null && b.distance_km !== null) {
          return a.distance_km - b.distance_km;
        }
        if (a.distance_km !== null) return -1;
        if (b.distance_km !== null) return 1;
        return a.name.localeCompare(b.name);
      });
    }

    const totalCount = processed.length;
    const paginated = processed.slice(cursor, cursor + limit);

    return {
      cafes: paginated,
      totalCount,
      selectedCity: params.city || "Pune",
      locationSource: hasCoordinates ? "gps" : params.city ? "manual" : "default",
      userCoordinates: hasCoordinates ? { lat: params.lat!, lng: params.lng! } : null,
    };
  } catch (err) {
    console.error("Discovery query error:", err);
    return {
      cafes: [],
      totalCount: 0,
      selectedCity: params.city || "Pune",
      locationSource: "default",
    };
  }
}

/**
 * Loads cafes for a specific city slug (e.g. /explore/pune)
 */
export async function getCityCafes(citySlug: string): Promise<{
  city: FeaturedCity;
  cafes: NearbyCafe[];
  totalCount: number;
}> {
  const cityInfo = getCityBySlug(citySlug) || {
    slug: normalizeCitySlug(citySlug),
    name: citySlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    state: "India",
    lat: 18.5204,
    lng: 73.8567,
  };

  const discovery = await getNearbyCafes({
    city: cityInfo.name,
    lat: cityInfo.lat,
    lng: cityInfo.lng,
    radiusKm: 30, // Broader city radius
    limit: 50,
  });

  return {
    city: cityInfo,
    cafes: discovery.cafes,
    totalCount: discovery.totalCount,
  };
}

/**
 * Returns popular cities with their active cafe count for explorer headers/pickers
 */
export async function getPopularCitiesWithCounts(): Promise<
  Array<FeaturedCity & { cafeCount: number }>
> {
  const supabase = createAdminClient();

  try {
    const { data: cafes } = await supabase
      .from("restaurants")
      .select("city")
      .eq("is_listed", true)
      .in("plan_status", ENTITLED_STATUSES);

    const countsByCityName: Record<string, number> = {};
    if (cafes) {
      for (const c of cafes) {
        if (c.city) {
          const key = c.city.trim().toLowerCase();
          countsByCityName[key] = (countsByCityName[key] || 0) + 1;
        }
      }
    }

    return FEATURED_CITIES.map((city) => {
      const normalized = city.name.toLowerCase();
      return {
        ...city,
        cafeCount: countsByCityName[normalized] || 0,
      };
    });
  } catch {
    return FEATURED_CITIES.map((city) => ({ ...city, cafeCount: 0 }));
  }
}
