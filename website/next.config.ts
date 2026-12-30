import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Not `cacheComponents`: its background refresh hangs on Cloudflare Workers (opennextjs-cloudflare PR 1318).
  experimental: { useCache: true },
  async redirects() {
    return [
      { source: "/", destination: "/en", permanent: false },
      { source: "/:lang/questions/women-in-islam", destination: "/:lang/women-in-islam", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
