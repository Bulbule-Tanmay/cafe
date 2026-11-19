export interface DiningTable {
  id: string;
  restaurant_id: string;
  label: string;
  slug: string;
  seats: number;
  section: string | null;
  is_active: boolean;
  deleted_at: string | null;
  created_at: string;
}

export interface TableWithQR extends DiningTable {
  qrDataUrl?: string;
  orderingUrl: string;
}
