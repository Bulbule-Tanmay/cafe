export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Modifier {
  id: string;
  group_id: string;
  name: string;
  extra_price: number;
  created_at: string;
}

export interface ModifierGroup {
  id: string;
  restaurant_id: string;
  name: string;
  required: boolean;
  min_select: number;
  max_select: number;
  created_at: string;
  modifiers?: Modifier[];
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_veg: boolean;
  is_available: boolean;
  is_bestseller: boolean;
  prep_time_min: number | null;
  sort_order: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  category_name?: string;
  modifier_groups?: ModifierGroup[];
}

export interface CategoryWithItems extends Category {
  items: MenuItem[];
}

export interface MenuData {
  categories: Category[];
  items: MenuItem[];
  modifierGroups: ModifierGroup[];
}
