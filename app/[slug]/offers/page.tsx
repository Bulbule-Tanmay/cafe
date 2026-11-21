import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { OffersOptInView } from "@/features/marketing/components/offers-opt-in-view";
import { getActiveRestaurantOffers } from "@/features/marketing/queries";
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("name")
    .eq("slug", slug)
    .maybeSingle();

  if (!restaurant) {
    return { title: "Restaurant Offers | Cryemic" };
  }

  return {
    title: `VIP Offers & Discounts — ${restaurant.name} | Cryemic`,
    description: `Get exclusive discounts, secret menus, and weekend offers directly from ${restaurant.name}.`,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function OffersPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, name, slug, logo_url, tagline, address, phone")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    return notFound();
  }

  const activeCoupons = await getActiveRestaurantOffers(restaurant.id);

  return (
    <OffersOptInView
      restaurant={{
        id: restaurant.id,
        name: restaurant.name,
        slug: restaurant.slug,
        logo_url: restaurant.logo_url,
        tagline: restaurant.tagline,
      }}
      activeCoupons={activeCoupons.map((c) => ({
        id: c.id,
        code: c.code,
        title: c.title,
        description: c.description,
        type: c.type,
        value: Number(c.value),
      }))}
    />
  );
}
