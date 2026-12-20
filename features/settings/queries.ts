import { createAdminClient } from "@/lib/supabase/admin";
import { RestaurantSettingsRecord } from "./types";
import { unstable_cache } from "next/cache";

async function fetchRestaurantSettings(
  restaurantSlug: string
): Promise<RestaurantSettingsRecord | null> {
  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("*")
    .eq("slug", restaurantSlug)
    .single();

  if (error || !restaurant) {
    return null;
  }

  return {
    id: restaurant.id,
    name: restaurant.name,
    slug: restaurant.slug,
    phone: restaurant.phone,
    address: restaurant.address,
    city: restaurant.city,
    state: restaurant.state,
    pincode: restaurant.pincode,
    gstin: restaurant.gstin,
    gst_enabled: restaurant.gst_enabled ?? true,
    gst_rate: Number(restaurant.gst_rate ?? 5.0),
    prices_include_gst: restaurant.prices_include_gst ?? false,
    upi_id: restaurant.upi_id,
    logo_url: restaurant.logo_url,
    cover_url: restaurant.cover_url,
    cuisine: restaurant.cuisine || [],
    opening_hours: (restaurant.opening_hours as Record<string, string>) || {},
    order_acceptance_mode: restaurant.order_acceptance_mode || "manual",
    receipt_header: restaurant.receipt_header,
    receipt_footer: restaurant.receipt_footer,
    max_discount_percent: Number(restaurant.max_discount_percent ?? 50.0),
    plan_status: restaurant.plan_status,
    roundup_enabled: restaurant.roundup_enabled ?? false,
    roundup_max_inr: Number(restaurant.roundup_max_inr ?? 9),
    roundup_expiry_days: Number(restaurant.roundup_expiry_days ?? 90),
    roundup_daily_limit_per_phone: Number(restaurant.roundup_daily_limit_per_phone ?? 30),
    is_listed: restaurant.is_listed ?? true,
    accepts_takeaway: restaurant.accepts_takeaway ?? true,
    takeaway_prep_min: Number(restaurant.takeaway_prep_min ?? 15),
    lat: restaurant.lat !== null && restaurant.lat !== undefined ? Number(restaurant.lat) : null,
    lng: restaurant.lng !== null && restaurant.lng !== undefined ? Number(restaurant.lng) : null,
    geo_verified_at: restaurant.geo_verified_at || null,
    geofence_radius_m: Number(restaurant.geofence_radius_m ?? 120),
    geofence_enabled: Boolean(restaurant.geofence_enabled ?? false),
    qr_ordering_paused: Boolean(restaurant.qr_ordering_paused ?? false),
  };
}

/**
 * Fetches complete settings for a restaurant.
 * Cached with tags scoped per restaurant slug.
 */
export async function getRestaurantSettings(
  restaurantSlug: string
): Promise<RestaurantSettingsRecord | null> {
  try {
    return await unstable_cache(
      () => fetchRestaurantSettings(restaurantSlug),
      [`settings-${restaurantSlug}`],
      {
        tags: [`settings-${restaurantSlug}`],
        revalidate: 3600,
      }
    )();
  } catch {
    return await fetchRestaurantSettings(restaurantSlug);
  }
}
