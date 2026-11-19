import { createClient } from "@/lib/supabase/server";
import { CustomerRecord } from "./types";

/**
 * Fetches customers for a restaurant, ordered by most recent visit.
 * Role check: Owner or Manager
 */
export async function getRestaurantCustomers(
  restaurantSlug: string,
  search?: string
): Promise<CustomerRecord[]> {
  const supabase = await createClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id")
    .eq("slug", restaurantSlug)
    .single();

  if (!restaurant) {
    return [];
  }

  let query = supabase
    .from("customers")
    .select("*")
    .eq("restaurant_id", restaurant.id)
    .order("last_visit", { ascending: false })
    .limit(500);

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(`name.ilike.${term},phone.ilike.${term}`);
  }

  const { data, error } = await query;
  if (error || !data) {
    return [];
  }

  return data.map((c) => ({
    id: c.id,
    restaurant_id: c.restaurant_id,
    name: c.name,
    phone: c.phone,
    visits: c.visits ?? 1,
    total_spent: Number(c.total_spent ?? 0),
    last_visit: c.last_visit,
    created_at: c.created_at,
  }));
}
