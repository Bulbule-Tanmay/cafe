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
  const iconUrl = restaurant?.logo_url || "/icons/icon-192.png";

  const manifest = {
    name,
    short_name: name.slice(0, 15),
    description: `Order food and drinks at ${name}`,
    start_url: `/${slug}`,
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#B8402A",
    icons: [
      {
        src: iconUrl,
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: iconUrl,
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
  };

  return NextResponse.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
