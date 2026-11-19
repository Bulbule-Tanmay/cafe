import { createAdminClient } from "@/lib/supabase/admin";
import { DiningTable } from "./types";
import { unstable_cache } from "next/cache";

async function fetchRestaurantTables(restaurantId: string): Promise<DiningTable[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("dining_tables")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .is("deleted_at", null)
    .order("label", { ascending: true });

  if (error || !data) {
    console.error("Error fetching tables:", error);
    return [];
  }

  return data as DiningTable[];
}

/**
 * Fetches all non-deleted dining tables for a restaurant.
 * Cached with tags scoped per restaurant ID.
 */
export async function getRestaurantTables(restaurantId: string): Promise<DiningTable[]> {
  try {
    return await unstable_cache(
      () => fetchRestaurantTables(restaurantId),
      [`tables-${restaurantId}`],
      {
        tags: [`tables-${restaurantId}`],
        revalidate: 3600,
      }
    )();
  } catch {
    return await fetchRestaurantTables(restaurantId);
  }
}
