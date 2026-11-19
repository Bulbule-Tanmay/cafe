import { MetadataRoute } from "next";
import { APP_CONFIG } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = APP_CONFIG.baseUrl;

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/contact", "/privacy", "/terms"],
        disallow: [
          "/admin",
          "/admin/*",
          "/api/*",
          "/*/dashboard",
          "/*/dashboard/*",
          "/*/*", // Disallows customer table ordering pages like /cafe-mocha/table-1
        ],
      },
      {
        userAgent: "*",
        allow: ["/*"], // Allow public restaurant menu pages e.g. /cafe-mocha
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
