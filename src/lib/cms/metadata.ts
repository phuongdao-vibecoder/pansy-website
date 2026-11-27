import type { Metadata } from "next";
import type { CmsImage, Seo } from "./types";

/**
 * Page metadata from CMS SEO fields, with fallbacks:
 * SEO title → document title; SEO description → summary/excerpt; sharing image → cover image.
 * Titles go through the "%s | Dưa Lưới Pansy" template of the root layout.
 */
export function cmsMetadata({
  title,
  description,
  seo,
  image,
  path,
  type = "website",
  publishedTime,
}: {
  title: string;
  description?: string;
  seo?: Seo;
  image?: CmsImage;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  const finalTitle = seo?.title || title;
  const finalDescription = seo?.description || description || undefined;
  const og = seo?.ogImage ?? image;
  return {
    title: finalTitle,
    description: finalDescription,
    alternates: { canonical: path },
    openGraph: {
      type,
      title: finalTitle,
      description: finalDescription,
      url: path,
      locale: "vi_VN",
      siteName: "Dưa Lưới Pansy",
      ...(publishedTime && type === "article" ? { publishedTime } : {}),
      ...(og ? { images: [{ url: og.src, width: og.width, height: og.height, alt: og.alt || finalTitle }] } : {}),
    },
    ...(seo?.noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
