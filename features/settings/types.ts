export interface RestaurantSettingsRecord {
  id: string;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  gstin: string | null;
  gst_enabled: boolean;
  gst_rate: number;
  prices_include_gst: boolean;
  upi_id: string | null;
  logo_url: string | null;
  cover_url: string | null;
  cuisine: string[];
  opening_hours: Record<string, string>;
  order_acceptance_mode: "manual" | "auto";
  receipt_header: string | null;
  receipt_footer: string | null;
  max_discount_percent: number;
  plan_status: string;
}
