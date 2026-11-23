export interface NearbyCafe {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  cuisine: string[];
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  lat: number | null;
  lng: number | null;
  distance_km: number | null;
  is_open: boolean;
  accepts_takeaway: boolean;
  takeaway_prep_min: number;
  active_offer_tag: string | null;
}

export type DiscoverySortOption = "nearest" | "prep_time" | "name";

export interface DiscoveryFilterParams {
  lat?: number | null;
  lng?: number | null;
  radiusKm?: number;
  city?: string | null;
  search?: string | null;
  vegOnly?: boolean;
  cuisine?: string | null;
  sort?: DiscoverySortOption;
  limit?: number;
  cursor?: number;
}

export interface DiscoveryResult {
  cafes: NearbyCafe[];
  totalCount: number;
  selectedCity: string;
  locationSource: "gps" | "ip" | "manual" | "default";
  userCoordinates?: { lat: number; lng: number } | null;
}

export interface CityExplorePageProps {
  city: string;
  cafes: NearbyCafe[];
  totalCount: number;
}
