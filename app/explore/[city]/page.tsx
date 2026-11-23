import { Metadata } from "next";
import { getCityCafes } from "@/features/discovery/queries";
import { ExploreFeed } from "@/features/discovery/components/explore-feed";
import { FEATURED_CITIES, getCityBySlug } from "@/lib/geo";

export async function generateStaticParams() {
  return FEATURED_CITIES.map((c) => ({
    city: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: citySlug } = await params;
  const cityInfo = getCityBySlug(citySlug);
  const cityName = cityInfo ? cityInfo.name : citySlug;

  return {
    title: `Best Cafes for Takeaway in ${cityName} | Cryemic`,
    description: `Discover top independent cafes in ${cityName} for takeaway pickup. Order ahead, skip waiting in line, and support local cafes with 0% platform commission.`,
    alternates: {
      canonical: `https://cryemic.in/explore/${citySlug}`,
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: `Best Cafes for Takeaway in ${cityName} | Cryemic`,
      description: `Order ahead from top independent cafes in ${cityName}. Fresh brews, artisanal bakery, quick pickup.`,
      url: `https://cryemic.in/explore/${citySlug}`,
      siteName: "Cryemic",
      locale: "en_IN",
      type: "website",
    },
  };
}

export default async function CityExplorePage({
  params,
}: {
  params: Promise<{ city: string }>;
}) {
  const { city: citySlug } = await params;
  const { city, cafes } = await getCityCafes(citySlug);

  // Schema.org Restaurant ItemList Structured Data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Best Takeaway Cafes in ${city.name}`,
    description: `Directory of top local cafes accepting takeaway pickup orders in ${city.name}.`,
    itemListElement: cafes.map((cafe, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Restaurant",
        name: cafe.name,
        image: cafe.cover_url || cafe.logo_url || undefined,
        servesCuisine: cafe.cuisine,
        url: `https://cryemic.in/${cafe.slug}`,
        address: cafe.address
          ? {
              "@type": "PostalAddress",
              streetAddress: cafe.address,
              addressLocality: cafe.city || city.name,
              addressRegion: cafe.state || city.state,
              postalCode: cafe.pincode || undefined,
              addressCountry: "IN",
            }
          : undefined,
        geo:
          cafe.lat && cafe.lng
            ? {
                "@type": "GeoCoordinates",
                latitude: cafe.lat,
                longitude: cafe.lng,
              }
            : undefined,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ExploreFeed
        initialCafes={cafes}
        initialCity={city.name}
        initialCoordinates={{ lat: city.lat, lng: city.lng }}
      />
    </>
  );
}
