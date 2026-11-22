import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ExploreClient } from "./explore-client";

export const metadata: Metadata = {
  title: "Cryemic Diner — Explore Artisan Cafes & Direct QR Ordering",
  description:
    "Discover local artisan cafes, order directly from your table with zero markup, and receive instant lock-screen kitchen updates.",
  openGraph: {
    title: "Cryemic Diner — Explore Artisan Cafes & Direct QR Ordering",
    description:
      "0% platform markup, direct table QR ordering, and real-time kitchen updates across artisan cafes.",
  },
};

export interface CafeDiscoveryItem {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_url: string | null;
  cuisine: string[] | null;
  city: string | null;
  area: string | null;
  lat: number | null;
  lng: number | null;
  open_now: boolean;
  accepting_orders: boolean;
  accepts_takeaway: boolean;
  takeaway_prep_min: number;
}

const FALLBACK_CAFES: CafeDiscoveryItem[] = [
  {
    id: "d1eef100-0000-0000-0000-000000000001",
    name: "Cafe Mocha",
    slug: "cafe-mocha",
    logo_url: null,
    cover_url: null,
    cuisine: ["Artisanal Coffee", "Gourmet Sandwiches", "Fresh Bakes", "Breakfast"],
    city: "Bengaluru",
    area: "Indiranagar",
    lat: 12.9716,
    lng: 77.6412,
    open_now: true,
    accepting_orders: true,
    accepts_takeaway: true,
    takeaway_prep_min: 15,
  },
];

export default async function ExplorePage() {
  let cafes: CafeDiscoveryItem[] = FALLBACK_CAFES;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("public_cafe_discovery")
      .select("id, name, slug, logo_url, cover_url, cuisine, city, area, lat, lng, open_now, accepting_orders, accepts_takeaway, takeaway_prep_min")
      .limit(30);

    if (!error && data && data.length > 0) {
      cafes = data as CafeDiscoveryItem[];
    }
  } catch {
    // Graceful fallback to seeded flagship cafes
  }

  return <ExploreClient initialCafes={cafes} />;
}
