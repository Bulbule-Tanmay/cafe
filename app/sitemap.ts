import { MetadataRoute } from "next";
import { APP_CONFIG } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = APP_CONFIG.baseUrl;
  const now = new Date();

  // Strictly indexable public canonical platform routes
  // (No auth, admin, private dashboard, or customer table order routes)
  // (Only /cafe-mocha is indexed among tenant menus to avoid duplicate/thin tenant content)
  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/cafe-mocha`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/glossary`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/refund`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  // Feature hub and deep dives
  const featureRoutes: MetadataRoute.Sitemap = [
    "/features",
    "/features/web-push",
    "/features/qr-ordering",
    "/features/gst-billing",
    "/features/upi-qr",
    "/features/kds",
    "/features/inventory",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // Comparison hub and guides
  const comparisonRoutes: MetadataRoute.Sitemap = [
    "/compare",
    "/compare/web-push-vs-whatsapp-marketing",
    "/compare/cryemic-vs-aggregators",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // Persona hub and vertical guides
  const personaRoutes: MetadataRoute.Sitemap = [
    "/for",
    "/for/cafes",
    "/for/bakeries",
    "/for/restaurants",
    "/for/cloud-kitchens",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Local city guides (high unique value, non-doorway)
  const cityRoutes: MetadataRoute.Sitemap = [
    "/cities/bengaluru",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // Link-worthy interactive tools
  const toolRoutes: MetadataRoute.Sitemap = [
    "/tools",
    "/tools/whatsapp-vs-push-calculator",
    "/tools/gst-calculator",
    "/tools/upi-qr-generator",
    "/tools/table-tent-generator",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  // Blog hub & 10 starter posts
  const blogRoutes: MetadataRoute.Sitemap = [
    "/blog",
    "/blog/cost-of-whatsapp-marketing-for-indian-cafes",
    "/blog/how-to-get-web-push-subscribers-restaurant-qr",
    "/blog/restaurant-gst-bill-cgst-sgst-calculation-rules",
    "/blog/qr-menu-pdf-vs-interactive-qr-ordering",
    "/blog/quiet-hour-offers-rainy-day-cafe-marketing",
    "/blog/dpdp-act-2023-compliance-checklist-restaurant-data",
    "/blog/dynamic-upi-qr-code-vs-static-counter-standee",
    "/blog/kitchen-display-system-vs-thermal-kot-printers",
    "/blog/restaurant-customer-retention-metrics-benchmarks",
    "/blog/avoiding-whatsapp-business-account-bans-restaurants",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [
    ...coreRoutes,
    ...featureRoutes,
    ...comparisonRoutes,
    ...personaRoutes,
    ...cityRoutes,
    ...toolRoutes,
    ...blogRoutes,
  ];
}
