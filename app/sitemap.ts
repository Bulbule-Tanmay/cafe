import { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { APP_CONFIG } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = APP_CONFIG.baseUrl;

  // Core platform pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // Fetch all active restaurants for public menus
  const supabase = createAdminClient();
  const { data: restaurants } = await supabase
    .from("restaurants")
    .select("slug, updated_at")
    .in("plan_status", ["active", "past_due"]);

  const restaurantRoutes: MetadataRoute.Sitemap = (restaurants || []).map((rest) => ({
    url: `${baseUrl}/${rest.slug}`,
    lastModified: rest.updated_at ? new Date(rest.updated_at) : new Date(),
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticRoutes, ...restaurantRoutes];
}
