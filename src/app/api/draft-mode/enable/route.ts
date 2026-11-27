import { validatePreviewUrl } from "@sanity/preview-url-secret";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { isSanityConfigured } from "@/lib/sanity/env";
import { getPreviewClient } from "@/lib/sanity/client";

/**
 * Turns on Draft Mode for Sanity Studio's Presentation (preview) tool.
 * Studio opens /api/draft-mode/enable?sanity-preview-secret=…&sanity-preview-pathname=/…;
 * the one-time secret is checked against Sanity with the read token, so nobody else can enable
 * draft previews. The redirect target comes from the validated secret, not from the URL.
 */
export async function GET(request: Request) {
  if (!isSanityConfigured || !process.env.SANITY_API_READ_TOKEN) {
    return new Response("Draft preview is not configured.", { status: 500 });
  }
  const { isValid, redirectTo = "/" } = await validatePreviewUrl(getPreviewClient(), request.url);
  if (!isValid) return new Response("Invalid preview secret.", { status: 401 });

  (await draftMode()).enable();
  // Only same-site paths.
  redirect(redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : "/");
}
