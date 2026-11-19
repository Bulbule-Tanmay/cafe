export interface CustomerRecord {
  id: string;
  restaurant_id: string;
  name: string | null;
  phone: string;
  visits: number;
  total_spent: number;
  last_visit: string;
  created_at: string;
}
