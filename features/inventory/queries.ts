import { createAdminClient } from "@/lib/supabase/admin";
import { InventoryItem, StockMovement, StockMovementType } from "./types";

interface DbInventoryItemRow {
  id: string;
  restaurant_id: string;
  name: string;
  unit: string;
  current_qty: number | string;
  low_stock_threshold: number | string;
  cost_per_unit: number | string;
  created_at: string;
}

interface DbStockMovementRow {
  id: string;
  restaurant_id: string;
  inventory_item_id: string;
  type: StockMovementType;
  qty_change: number | string;
  note: string | null;
  created_at: string;
  inventory_items?: {
    name: string;
    unit: string;
  } | null;
}

/**
 * Fetches all inventory items for a restaurant with low-stock calculation.
 */
export async function getInventoryItems(restaurantId: string): Promise<InventoryItem[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("inventory_items")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("name", { ascending: true });

  if (error || !data) {
    console.error("Error fetching inventory items:", error);
    return [];
  }

  const rows = data as unknown as DbInventoryItemRow[];

  return rows.map((item) => {
    const currentQty = Number(item.current_qty);
    const lowStockThreshold = Number(item.low_stock_threshold);
    return {
      id: item.id,
      restaurant_id: item.restaurant_id,
      name: item.name,
      unit: item.unit,
      current_qty: currentQty,
      low_stock_threshold: lowStockThreshold,
      cost_per_unit: Number(item.cost_per_unit),
      created_at: item.created_at,
      is_low_stock: currentQty <= lowStockThreshold,
    };
  });
}

/**
 * Fetches the recent stock movements log for a restaurant.
 */
export async function getStockMovements(
  restaurantId: string,
  limit: number = 50
): Promise<StockMovement[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("stock_movements")
    .select(`
      *,
      inventory_items (
        name,
        unit
      )
    `)
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error("Error fetching stock movements:", error);
    return [];
  }

  const rows = data as unknown as DbStockMovementRow[];

  return rows.map((m) => ({
    id: m.id,
    restaurant_id: m.restaurant_id,
    inventory_item_id: m.inventory_item_id,
    item_name: m.inventory_items?.name || "Deleted Item",
    unit: m.inventory_items?.unit || "",
    type: m.type,
    qty_change: Number(m.qty_change),
    note: m.note,
    created_at: m.created_at,
  }));
}
