import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { revalidateTag } from "next/cache";

/**
 * Sanity webhook → refresh cached content (no rebuild needed).
 *
 * Sanity calls this on create / update / delete of a *published* document (unpublishing deletes
 * the published version, so it triggers too). The request is signed with SANITY_REVALIDATE_SECRET;
 * unsigned or wrongly signed requests are rejected. Each cached query is tagged with the document
 * types it reads (src/lib/sanity/fetch.ts), so revalidating the changed type refreshes every page
 * that shows it. `expire: 0` makes the next visit load the new content instead of the old one.
 *
 * Webhook settings: see HANDOFF.md ("Sanity CMS" → Webhook).
 */
const CONTENT_TYPES = new Set([
  "product",
  "recipe",
  "recipeCategory",
  "article",
  "guide",
  "guideCategory",
  "author",
  "faq",
  "siteSettings",
]);

export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return Response.json({ message: "Revalidation is not configured." }, { status: 500 });

  const signature = request.headers.get(SIGNATURE_HEADER_NAME);
  const body = await request.text();
  if (!signature || !(await isValidSignature(body, signature, secret))) {
    return Response.json({ message: "Invalid signature." }, { status: 401 });
  }

  let type: unknown;
  try {
    type = (JSON.parse(body) as { _type?: unknown })._type;
  } catch {
    return Response.json({ message: "Invalid JSON body." }, { status: 400 });
  }
  if (typeof type !== "string" || !CONTENT_TYPES.has(type)) {
    return Response.json({ message: "Unknown or missing _type." }, { status: 400 });
  }

  revalidateTag(type, { expire: 0 });
  return Response.json({ revalidated: [type], now: Date.now() });
}
