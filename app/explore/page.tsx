import type { Metadata } from "next";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { getNearbyCafes } from "@/features/discovery/queries";
import { ExploreFeed } from "@/features/discovery/components/explore-feed";
import { extractVercelGeoHeaders } from "@/lib/geo";

import { NearbyCafe } from "@/features/discovery/types";

export const metadata: Metadata = {
  title: "Explore Nearby Cafes for Takeaway | Cryemic",
  description:
    "Discover nearest independent cafes, order takeaway ahead, and skip the line with 0% platform commission on Cryemic.",
  // Personalized GPS / IP nearby feed is explicitly noindex as per Cryemic discovery requirements
  robots: {
    index: false,
    follow: true,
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

export default async function ExplorePage() {
  const reqHeaders = await headers();
  const vercelGeo = extractVercelGeoHeaders(reqHeaders);

  const initialCity = vercelGeo.city || "Pune";
  const initialCoordinates =
    vercelGeo.lat && vercelGeo.lng
      ? { lat: vercelGeo.lat, lng: vercelGeo.lng }
      : undefined;

  let cafes: NearbyCafe[] = [];

  try {
    const discovery = await getNearbyCafes({
      city: initialCity,
      lat: initialCoordinates?.lat,
      lng: initialCoordinates?.lng,
      radiusKm: 15,
      limit: 30,
    });
    cafes = discovery.cafes;
  } catch {
    // Resilient fallback querying public_cafe_discovery view
    try {
      const supabase = createAdminClient();
      const { data } = await supabase
        .from("public_cafe_discovery")
        .select("id, name, slug, logo_url, cover_url, cuisine, city, area, lat, lng, open_now, accepting_orders, accepts_takeaway, takeaway_prep_min")
        .limit(30);
      if (data) {
        cafes = data.map((d: Record<string, unknown>) => ({
          ...d,
          distance_km: null,
          is_open: Boolean(d.open_now),
          active_offer_tag: null,
        })) as unknown as typeof cafes;
      }
    } catch {
      // Seeded fallback
    }
  }

  return (
    <ExploreFeed
      initialCafes={cafes}
      initialCity={initialCity}
      initialCoordinates={initialCoordinates}
      serverVercelCity={vercelGeo.city}
    />
  );
}
