import type { NextConfig } from "next";

const SECURITY = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

/**
 * Photos and films keep the same name when replaced, so they are kept for 30
 * days, and after that shown at once while a new copy is checked behind.
 */
const CACHE = [
  {
    key: "Cache-Control",
    value: "public, max-age=2592000, stale-while-revalidate=31536000",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    const rules = [{ source: "/:path*", headers: SECURITY }];
    // While developing, a changed picture has to show at once.
    if (process.env.NODE_ENV !== "production") return rules;
    return [
      ...rules,
      ...["/brand/:path*", "/local/:path*", "/:file(.+\\.(?:png|vtt))"].map(
        (source) => ({ source, headers: CACHE }),
      ),
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.budajiujitsu.com.br" }],
        destination: "https://budajiujitsu.com.br/:path*",
        permanent: true,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
