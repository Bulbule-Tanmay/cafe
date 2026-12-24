import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { getRestaurantMenu } from "@/features/menu/queries";
import { formatINR } from "@/lib/money";
import { APP_CONFIG, getMenuUrl } from "@/lib/config";
import { safeJsonLd } from "@/lib/html";
import { FoodMark } from "@/components/ui/food-mark";
import { Badge } from "@/components/ui/badge";
import {
  UtensilsCrossed,
  MapPin,
  Phone,
  ArrowRight,
  ShieldCheck,
  QrCode,
} from "lucide-react";

/**
 * Cached per-request fetcher sharing data between generateMetadata and page render.
 */
const getCachedPublicRestaurant = cache(async (slug: string) => {
  const supabase = createAdminClient();
  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select(`
      id,
      name,
      slug,
      phone,
      address,
      city,
      state,
      pincode,
      gstin,
      cuisine,
      opening_hours,
      receipt_header,
      accepts_takeaway,
      takeaway_prep_min
    `)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !restaurant) {
    return null;
  }
  return restaurant;
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await getCachedPublicRestaurant(slug);

  if (!restaurant) {
    return {
      title: `Menu Not Found — ${APP_CONFIG.name}`,
    };
  }

  const cuisines = (restaurant.cuisine || []).join(", ");
  const location = [restaurant.address, restaurant.city].filter(Boolean).join(", ");
  const isDemoMocha = slug.toLowerCase() === "cafe-mocha";

  return {
    title: `${restaurant.name} — Full Menu & Prices | ${APP_CONFIG.name}`,
    description: `${restaurant.name} in ${location || "India"}. ${
      cuisines ? `Featuring ${cuisines}. ` : ""
    }View our authentic food, drinks, and bakery menu with transparent prices.`,
    alternates: {
      canonical: `/${slug}`,
    },
    manifest: `/${slug}/manifest.webmanifest`,
    robots: isDemoMocha
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
          },
        }
      : {
          index: false,
          follow: false,
        },
    openGraph: {
      title: `${restaurant.name} — Menu & Location`,
      description: `Browse the digital menu for ${restaurant.name} online with prices.`,
      url: getMenuUrl(slug),
      siteName: APP_CONFIG.name,
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${restaurant.name} — Full Menu & Prices`,
      description: `Browse authentic dishes, drinks, and bakery items from ${restaurant.name}.`,
    },
  };
}

export default async function PublicRestaurantMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 1. Fetch restaurant (cached with generateMetadata)
  const restaurant = await getCachedPublicRestaurant(slug);

  if (!restaurant) {
    return notFound();
  }

  // 2. Fetch full menu
  const menuData = await getRestaurantMenu(restaurant.id);

  // Group items by category
  const categoriesWithItems = menuData.categories
    .map((cat) => ({
      ...cat,
      items: menuData.items.filter((item) => item.category_id === cat.id && item.is_available),
    }))
    .filter((cat) => cat.items.length > 0);

  // JSON-LD Structured Data for Google search
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: restaurant.name,
    telephone: restaurant.phone || undefined,
    servesCuisine: restaurant.cuisine || ["Café", "Coffee"],
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      streetAddress: restaurant.address || undefined,
      addressLocality: restaurant.city || undefined,
      addressRegion: restaurant.state || undefined,
      postalCode: restaurant.pincode || undefined,
      addressCountry: "IN",
    },
    hasMenu: {
      "@type": "Menu",
      name: `${restaurant.name} Menu`,
      hasMenuSection: categoriesWithItems.map((cat) => ({
        "@type": "MenuSection",
        name: cat.name,
        hasMenuItem: cat.items.map((item) => ({
          "@type": "MenuItem",
          name: item.name,
          description: item.description || undefined,
          offers: {
            "@type": "Offer",
            price: item.price,
            priceCurrency: "INR",
          },
        })),
      })),
    },
  };

  const fullAddress = [restaurant.address, restaurant.city, restaurant.state, restaurant.pincode]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen bg-[#eef7e7] text-[#0f1a0c] flex flex-col items-center">
      {/* JSON-LD Script (Safe serialization preventing XSS) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="w-full max-w-3xl bg-white min-h-screen border-x border-[#d7e3d0] p-6 md:p-10 space-y-8 shadow-xs">
        {/* Restaurant Header */}
        <header className="space-y-4 pb-6 border-b border-[#d7e3d0]">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#167a00] flex items-center justify-center text-white shadow-xs">
              <UtensilsCrossed className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-black text-[#0f1a0c] tracking-tight">
                {restaurant.name}
              </h1>
              {restaurant.cuisine && restaurant.cuisine.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {restaurant.cuisine.map((c: string) => (
                    <span
                      key={c}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#eef7e7] text-[#3b4836] border border-[#d7e3d0]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#3b4836] pt-2">
            {fullAddress && (
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#167a00] shrink-0" />
                <span>{fullAddress}</span>
              </span>
            )}
            {restaurant.phone && (
              <span className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#167a00] shrink-0" />
                <span>{restaurant.phone}</span>
              </span>
            )}
            {restaurant.gstin && (
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>GSTIN: {restaurant.gstin}</span>
              </span>
            )}
          </div>
        </header>

        {/* Takeaway & Dine-In Callouts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Takeaway Pickup Callout */}
          {restaurant.accepts_takeaway !== false && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border-2 border-amber-400/80 flex flex-col justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs font-bold text-lg">
                  🥡
                </div>
                <div className="text-xs">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="font-bold text-amber-950 text-sm">Order Takeaway</p>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-200 text-amber-900">
                      ⚡ ~{restaurant.takeaway_prep_min || 15}m
                    </span>
                  </div>
                  <p className="text-amber-900/80 mt-1 leading-relaxed">
                    Order online, skip the line, and pay at the counter when you pick up.
                  </p>
                </div>
              </div>

              <Link href={`/${slug}/takeaway`} className="w-full">
                <span className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition shadow-xs whitespace-nowrap">
                  <span>Order for Pickup</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>
          )}

          {/* Dine-In Callout */}
          <div className="p-4 rounded-2xl bg-[#eef7e7] border border-[#d7e3d0] flex flex-col justify-between gap-3 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#d7e3d0] flex items-center justify-center text-[#167a00] shrink-0 shadow-xs">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-[#0f1a0c] text-sm">Dine-in with us?</p>
                <p className="text-[#3b4836] mt-1 leading-relaxed">
                  Scan the QR code on your table to browse and order from your phone.
                </p>
              </div>
            </div>

            <Link href={`/${slug}/table-1`} className="w-full">
              <span className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#167a00] text-white text-xs font-bold hover:bg-[#0f5c00] transition shadow-xs whitespace-nowrap">
                <span>View Table QR Menu</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        {/* Categorized Menu */}
        <main className="space-y-10">
          {categoriesWithItems.length === 0 ? (
            <div className="text-center py-16 text-[#3b4836] text-xs">
              Our menu is currently being updated. Please visit us again shortly.
            </div>
          ) : (
            categoriesWithItems.map((category) => (
              <section key={category.id} className="space-y-4">
                <div className="border-b border-[#d7e3d0] pb-2 flex items-baseline justify-between">
                  <h2 className="font-display text-xl font-bold text-[#0f1a0c]">
                    {category.name}
                  </h2>
                  <span className="text-xs font-semibold text-[#3b4836]">
                    {category.items.length} dishes
                  </span>
                </div>

                <div className="divide-y divide-[#d7e3d0]">
                  {category.items.map((item) => (
                    <article
                      key={item.id}
                      className="py-3.5 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <FoodMark isVeg={item.is_veg} size="sm" />
                          <h3 className="font-bold text-sm text-[#0f1a0c] leading-tight">
                            {item.name}
                          </h3>
                          {item.is_bestseller && (
                            <Badge variant="warning" className="text-[9px] py-0 px-1 font-bold">
                              ★ Bestseller
                            </Badge>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-xs text-[#3b4836] leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-extrabold text-[#0f1a0c] font-display tabular-nums">
                          {formatINR(item.price)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#d7e3d0] pt-8 text-center space-y-2 text-xs text-[#3b4836]">
          <p>
            Menu prices are in Indian Rupees (₹). Subject to applicable statutory GST.
          </p>
          <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#0f1a0c]">
            <span>Powered by</span>
            <Link href="/" className="text-[#167a00] hover:underline">
              {APP_CONFIG.name} POS
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
