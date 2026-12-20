import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Files named page.dev.tsx are routes only under `next dev`. They never reach the
// static export, its sitemap, or navigation (see /design-reference).
const devOnlyPages = process.env.NODE_ENV === "development" ? ["dev.tsx"] : [];

const nextConfig: NextConfig = {
  output: "export",
  pageExtensions: [...devOnlyPages, "tsx", "ts", "jsx", "js"],
  ...(basePath ? { basePath, assetPrefix: basePath } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
