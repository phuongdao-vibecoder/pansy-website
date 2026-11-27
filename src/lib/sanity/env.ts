/**
 * Sanity settings, read from environment variables (see .env.example).
 *
 * Public values (safe in the browser): project ID, dataset, API version, site URL, Studio URL.
 * Secrets (server only, never NEXT_PUBLIC_): SANITY_API_READ_TOKEN, SANITY_REVALIDATE_SECRET.
 *
 * When no project ID is set, the site falls back to the local content in src/content, so the
 * public website keeps working until Sanity is configured and the content is migrated.
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
/** Pinned API date (Sanity versions its API by date). */
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2026-11-01";

export const isSanityConfigured = projectId.length > 0;

/** Public site origin, used for absolute URLs (Open Graph, sitemap). */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://pansy-website.vercel.app").replace(/\/$/, "");

/** Hosted Studio origin (e.g. https://pansy-website.sanity.studio), used by the preview flow. */
export const studioUrl = process.env.NEXT_PUBLIC_SANITY_STUDIO_URL || "";

/** Search engines stay out until Pansy turns this on (NEXT_PUBLIC_ALLOW_INDEXING=true). */
export const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
