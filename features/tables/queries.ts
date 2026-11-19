import { createAdminClient } from "@/lib/supabase/admin";
import { DiningTable } from "./types";

/**
 * Fetches all non-deleted dining tables for a restaurant.
 */
export async function getRestaurantTables(restaurantId: string): Promise<DiningTable[]> {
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
