import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: restaurant } = await supabase
    .from("restaurants")
    .select("name, logo_url")
    .eq("slug", slug)
    .maybeSingle();

  const name = restaurant?.name || "Cryemic Cafe";
  const hasCustomLogo = Boolean(restaurant?.logo_url);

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
    name,
    short_name: name.slice(0, 15),
    description: `Order food and drinks at ${name}`,
    start_url: `/${slug}`,
    display: "standalone",
    background_color: "#eef7e7",
    theme_color: "#167a00",
    icons,
  };

  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
