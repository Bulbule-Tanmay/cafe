import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const orderToken = searchParams.get("order")?.trim() || null;
  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("id, name, logo_url")
    .eq("slug", slug)
    .maybeSingle();

  const name = restaurant?.name || "Cryemic Cafe";
  const hasCustomLogo = Boolean(restaurant?.logo_url);

  // When installed from an active order tracking page (iOS Home Screen reconnect),
  // launch straight back onto that order while keeping the café manifest id stable.
  let startUrl = `/${slug}`;
  if (restaurant && orderToken && /^[a-zA-Z0-9_-]{8,128}$/.test(orderToken)) {
    const { data: order } = await supabase
      .from("orders")
      .select("id")
      .eq("restaurant_id", restaurant.id)
      .eq("public_token", orderToken)
      .maybeSingle();

    if (order) {
      startUrl = `/${slug}/order/${orderToken}`;
    }
  }

  const icons = [
    ...(hasCustomLogo
      ? [
          {
            src: restaurant!.logo_url!,
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
        ]
      : []),
    {
      src: "/icons/icon-192.png",
      sizes: "192x192",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/icons/icon-512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any",
    },
    {
      src: "/icons/icon-maskable.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "maskable",
    },
  ];

  const manifest = {
    id: `/${slug}`,
    name,
    short_name: name.slice(0, 15),
    description: `Order food and drinks at ${name}`,
    start_url: startUrl,
    scope: `/${slug}`,
    display: "standalone",
    background_color: "#eef7e7",
    theme_color: "#167a00",
    icons,
  };

  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": orderToken
        ? "private, max-age=300"
        : "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
