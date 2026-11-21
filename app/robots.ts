import { MetadataRoute } from "next";
import { APP_CONFIG } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = APP_CONFIG.baseUrl;

  const publicDisallow = [
    "/admin",
    "/admin/*",
    "/api/*",
    "/login",
    "/signup",
    "/*/dashboard",
    "/*/dashboard/*",
    "/*/*", // table ordering pages e.g. /cafe-mocha/table-1
    "/*/offers",
    "/*/bill/*",
  ];

  const publicAllow = [
    "/",
    "/pricing",
    "/contact",
    "/about",
    "/privacy",
    "/terms",
    "/refund",
    "/glossary",
    "/cafe-mocha", // Demo restaurant menu
    "/features",
    "/features/*",
    "/compare",
    "/compare/*",
    "/for",
    "/for/*",
    "/blog",
    "/blog/*",
    "/tools",
    "/tools/*",
    "/llms.txt",
    "/llms-full.txt",
  ];

  const aiBots = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "ClaudeBot",
    "Claude-SearchBot",
    "Google-Extended",
    "Applebot-Extended",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: publicAllow,
        disallow: publicDisallow,
      },
      ...aiBots.map((bot) => ({
        userAgent: bot,
        allow: publicAllow,
        disallow: publicDisallow,
      })),
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}