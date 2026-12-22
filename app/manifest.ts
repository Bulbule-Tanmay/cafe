import { MetadataRoute } from "next";

/**
 * Cryemic Diner Progressive Web App Manifest.
 *
 * Page-Level Manifest Architecture Decision:
 * - Root manifest (/manifest.webmanifest) powers the unified Cryemic Diner PWA
 *   (start_url: "/explore", scope: "/").
 * - When users visit individual cafe menus (e.g. /[slug] or /[slug]/[table]),
 *   the install prompt guides diners to install the universal Cryemic Diner App
 *   (/explore) so they can access their rewards, orders, and nearby discovery across all cafes.
 * - Branded per-cafe manifests are retained at app/[slug]/manifest.webmanifest/route.ts
 *   for table tent QR shortcuts.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cryemic",
    short_name: "Cryemic",
    description: "Discover local cafes, order from table QR codes, and receive instant kitchen updates.",
    start_url: "/explore",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#eef7e7",
    theme_color: "#167a00",
    icons: [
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
    ],
  };
}
