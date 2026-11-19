import { createAdminClient } from "@/lib/supabase/admin";
import { Category, MenuItem, ModifierGroup, MenuData } from "./types";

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

/**
 * Fetches the complete menu structure (categories, active items, modifier groups)
 * for a restaurant.
 */
export async function getRestaurantMenu(restaurantId: string): Promise<MenuData> {
  const supabase = createAdminClient();

  // 1. Fetch Categories
  const { data: categories, error: catError } = await supabase
    .from("categories")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (catError) {
    console.error("Error fetching categories:", catError);
  }

  // 2. Fetch Modifier Groups with Modifiers
  const { data: modifierGroups, error: modGroupError } = await supabase
    .from("modifier_groups")
    .select("*, modifiers(*)")
    .eq("restaurant_id", restaurantId);

  if (modGroupError) {
    console.error("Error fetching modifier groups:", modGroupError);
  }

  // 3. Fetch Menu Items (non-deleted)
  const { data: items, error: itemError } = await supabase
    .from("menu_items")
    .select("*, menu_item_modifier_groups(group_id)")
    .eq("restaurant_id", restaurantId)
    .is("deleted_at", null)
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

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
