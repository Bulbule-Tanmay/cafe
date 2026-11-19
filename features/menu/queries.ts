import { createAdminClient } from "@/lib/supabase/admin";
import { Category, MenuItem, ModifierGroup, MenuData } from "./types";
import { unstable_cache } from "next/cache";

interface DbMenuItemRow {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number | string;
  image_url: string | null;
  is_veg: boolean;
  is_available: boolean;
  is_bestseller: boolean;
  prep_time_min: number;
  sort_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  menu_item_modifier_groups?: Array<{ group_id: string }>;
}

async function fetchRestaurantMenu(restaurantId: string): Promise<MenuData> {
  const supabase = createAdminClient();

  // 1. Fetch Categories, Modifier Groups, and Menu Items concurrently with Promise.all
  const [
    { data: categories, error: catError },
    { data: modifierGroups, error: modGroupError },
    { data: items, error: itemError },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("restaurant_id", restaurantId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("modifier_groups")
      .select("*, modifiers(*)")
      .eq("restaurant_id", restaurantId),
    supabase
      .from("menu_items")
      .select("*, menu_item_modifier_groups(group_id)")
      .eq("restaurant_id", restaurantId)
      .is("deleted_at", null)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
  ]);

  if (catError) {
    console.error("Error fetching categories:", catError);
  }
  if (modGroupError) {
    console.error("Error fetching modifier groups:", modGroupError);
  }
  if (itemError) {
    console.error("Error fetching menu items:", itemError);
  }

  // Map category names and attached modifier groups to each item
  const catMap = new Map((categories || []).map((c) => [c.id, c.name]));
  const modGroupMap = new Map((modifierGroups || []).map((mg) => [mg.id, mg]));

  const rawItems = (items || []) as unknown as DbMenuItemRow[];
  const mappedItems: MenuItem[] = rawItems.map((item) => {
    const linkedGroupIds: string[] = (item.menu_item_modifier_groups || []).map(
      (rel) => rel.group_id
    );
    const attachedGroups = linkedGroupIds
      .map((gid) => modGroupMap.get(gid))
      .filter(Boolean) as ModifierGroup[];

    return {
      id: item.id,
      restaurant_id: item.restaurant_id,
      category_id: item.category_id,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      image_url: item.image_url,
      is_veg: item.is_veg,
      is_available: item.is_available,
      is_bestseller: item.is_bestseller,
      prep_time_min: item.prep_time_min,
      sort_order: item.sort_order,
      deleted_at: item.deleted_at,
      created_at: item.created_at,
      updated_at: item.updated_at,
      category_name: catMap.get(item.category_id) || "Uncategorized",
      modifier_groups: attachedGroups,
    };
  });

  return {
    categories: (categories as Category[]) || [],
    items: mappedItems,
    modifierGroups: (modifierGroups as ModifierGroup[]) || [],
  };
}

/**
 * Fetches the complete menu structure (categories, active items, modifier groups)
 * for a restaurant. Cached with tags scoped per restaurant ID.
 */
export async function getRestaurantMenu(restaurantId: string): Promise<MenuData> {
  try {
    return await unstable_cache(
      () => fetchRestaurantMenu(restaurantId),
      [`menu-${restaurantId}`],
      {
        tags: [`menu-${restaurantId}`],
        revalidate: 3600,
      }
    )();
  } catch {
    return await fetchRestaurantMenu(restaurantId);
  }
}
