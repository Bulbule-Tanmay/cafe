import { createClient } from "@/lib/supabase/server";
import { RestaurantSettingsRecord } from "./types";

/**
 * Fetches complete settings for a restaurant.
 */
export async function getRestaurantSettings(
  restaurantSlug: string
): Promise<RestaurantSettingsRecord | null> {
  const supabase = await createClient();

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
  };
}
