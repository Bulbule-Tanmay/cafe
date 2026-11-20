import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverMinification: true,
    optimizePackageImports: ["lucide-react"],
  },
  compress: true,
};

export default nextConfig;
