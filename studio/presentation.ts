import { defineLocations, type PresentationPluginOptions } from "sanity/presentation";

/**
 * Where each document appears on the website, so the Presentation (preview) tool can open the
 * right page. Routes must match the Next.js app (src/content/site.ts `routes`).
 */
const bySlug = (prefix: string, listTitle: string, listHref: string) =>
  defineLocations({
    select: { title: "title", slug: "slug.current" },
    resolve: (doc) => ({
      locations: [
        ...(doc?.slug ? [{ title: doc.title || "Untitled", href: `${prefix}/${doc.slug}` }] : []),
        { title: listTitle, href: listHref },
      ],
    }),
  });

export const resolve: PresentationPluginOptions["resolve"] = {
  locations: {
    product: bySlug("/san-pham", "Sản phẩm", "/san-pham"),
    recipe: bySlug("/thuc-don", "Thực đơn", "/thuc-don"),
    article: bySlug("/tin-tuc", "Tin tức", "/tin-tuc"),
    guide: bySlug("/cam-nang", "Cẩm nang", "/cam-nang"),
    faq: defineLocations({ locations: [{ title: "Liên hệ", href: "/lien-he" }] }),
    siteSettings: defineLocations({ locations: [{ title: "Trang chủ", href: "/" }] }),
  },
};
