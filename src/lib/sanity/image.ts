import { createImageUrlBuilder } from "@sanity/image-url";
import type { CmsImage } from "@/lib/cms/types";
import { dataset, projectId } from "./env";

const builder = createImageUrlBuilder({ projectId: projectId || "unset", dataset });

/**
 * Image as returned by the GROQ projection `imageFields` (see queries.ts): the asset reference,
 * crop/hotspot, alt text and the original dimensions from the asset metadata.
 */
export type SanityImageResult = {
  asset?: { _ref?: string; _id?: string };
  crop?: unknown;
  hotspot?: unknown;
  alt?: string;
  width?: number;
  height?: number;
} | null;

/**
 * Turns a Sanity image into a CmsImage. The URL keeps the editor's crop, uses WebP/AVIF when the
 * browser supports it, and is capped at 2400 px; next/image then picks sizes from it.
 */
export function toCmsImage(image: SanityImageResult, fallbackAlt = ""): CmsImage | undefined {
  if (!image?.asset || !image.width || !image.height) return undefined;
  const src = builder.image(image as never).auto("format").fit("max").width(Math.min(image.width, 2400)).url();
  return { src, width: image.width, height: image.height, alt: image.alt ?? fallbackAlt };
}
