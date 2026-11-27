import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import { getPreviewClient, getPublishedClient } from "./client";

/**
 * Cached Sanity query (Next.js Cache Components).
 *
 * - Published content is cached with `cacheLife("max")` and tagged with the document types it
 *   reads (e.g. "recipe", "recipeCategory"). The Sanity webhook (/api/revalidate) calls
 *   revalidateTag for the changed type, so publishing, editing or unpublishing in Studio shows up
 *   on the site without a rebuild.
 * - In Draft Mode, Next.js re-runs this function on every request without caching, and we read
 *   drafts with the preview client (read token).
 */
export async function sanityFetch<T>(query: string, params: Record<string, unknown>, tags: string[]): Promise<T> {
  "use cache";
  cacheLife("max");
  cacheTag("sanity", ...tags);
  const { isEnabled } = await draftMode();
  const client = isEnabled ? getPreviewClient() : getPublishedClient();
  return client.fetch<T>(query, params);
}
