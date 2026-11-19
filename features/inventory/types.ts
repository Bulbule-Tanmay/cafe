export type StockMovementType = "purchase" | "wastage" | "adjustment" | "sale";

export interface InventoryItem {
  id: string;
  restaurant_id: string;
  name: string;
  unit: string;
  current_qty: number;
  low_stock_threshold: number;
  cost_per_unit: number;
  created_at: string;
  is_low_stock?: boolean;
}

export interface StockMovement {
  id: string;
  restaurant_id: string;
  inventory_item_id: string;
  item_name?: string;
  unit?: string;
  type: StockMovementType;
  qty_change: number;
  note: string | null;
  created_at: string;
}

export interface RecipeMapping {
  menu_item_id: string;
  inventory_item_id: string;
  qty_used: number;
  item_name?: string;
  unit?: string;
}
