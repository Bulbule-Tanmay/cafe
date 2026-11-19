import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://dineflow.in";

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
