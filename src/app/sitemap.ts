import type { MetadataRoute } from "next";
import { products, routes } from "@/content/site";
import { getSlugs } from "@/lib/cms";
import { siteUrl } from "@/lib/sanity/env";

/** Every public page, including the recipes, news and guides published in Sanity. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [recipes, articles, guides] = await Promise.all([getSlugs("recipe"), getSlugs("article"), getSlugs("guide")]);
  const fixed = [routes.home, routes.about, routes.products, routes.menu, routes.news, routes.guides, routes.contact];
  const url = (path: string) => `${siteUrl}${path === "/" ? "" : path}`;
  return [
    ...fixed.map((p) => ({ url: url(p) })),
    ...products.map((p) => ({ url: url(routes.product(p.slug)) })),
    ...recipes.map((r) => ({ url: url(routes.recipe(r.slug)), lastModified: r.updatedAt })),
    ...articles.map((a) => ({ url: url(routes.article(a.slug)), lastModified: a.updatedAt })),
    ...guides.map((g) => ({ url: url(routes.guide(g.slug)), lastModified: g.updatedAt })),
  ];
}
