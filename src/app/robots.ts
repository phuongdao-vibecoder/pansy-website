import type { MetadataRoute } from "next";
import { allowIndexing, siteUrl } from "@/lib/sanity/env";

/** Mirrors the site-wide indexing switch (NEXT_PUBLIC_ALLOW_INDEXING); API routes are never crawled. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: allowIndexing ? { userAgent: "*", allow: "/", disallow: "/api/" } : { userAgent: "*", disallow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
