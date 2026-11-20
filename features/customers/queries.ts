import { createClient } from "@/lib/supabase/server";
import { CustomerRecord } from "./types";

/**
 * Fetches customers for a restaurant by ID, ordered by most recent visit.
 */
export async function getRestaurantCustomers(
  restaurantId: string,
  search?: string
): Promise<CustomerRecord[]> {
  const supabase = await createClient();

  let query = supabase
    .from("customers")
    .select("*")
    .eq("restaurant_id", restaurantId)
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
