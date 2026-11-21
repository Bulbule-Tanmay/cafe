import { MetadataRoute } from "next";
import { APP_CONFIG } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_CONFIG.name} — Restaurant POS & QR Table Ordering`,
    short_name: APP_CONFIG.name,
    description:
      "Modern POS and QR code table ordering platform tailored for Indian cafés and restaurants. 0% commission dynamic UPI QR, statutory GST billing, and lock-screen Web Push marketing.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#B8402A",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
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