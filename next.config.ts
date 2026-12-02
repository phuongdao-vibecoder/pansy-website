import type { NextConfig } from "next";

// Only this project's Sanity images may go through the image optimizer (not any Sanity project).
const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
const sanityDataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Sources in public/images are WebP (see scripts/optimize-images.mjs);
    // next/image re-encodes them per browser, AVIF first.
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
    // Only optimize our own images; no query strings.
    localPatterns: [{ pathname: "/images/**", search: "" }],
    // Sanity CMS images (cdn.sanity.io/images/<projectId>/<dataset>/…), limited to this project
    // and dataset; none without a project ID (local fallback). Their URLs carry crop and format
    // parameters, so query strings are allowed here.
    remotePatterns: sanityProjectId
      ? [{ protocol: "https", hostname: "cdn.sanity.io", pathname: `/images/${sanityProjectId}/${sanityDataset}/**` }]
      : [],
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
