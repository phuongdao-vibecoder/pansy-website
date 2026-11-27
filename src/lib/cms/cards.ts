import type { ContentCardData } from "@/components/sections/editorial/ContentCard";
import { routes } from "@/content/site";
import { formatCardDate } from "@/lib/format";
import type { ArticleSummary, GuideSummary } from "./types";

export const articleCard = (a: ArticleSummary): ContentCardData => ({
  href: routes.article(a.slug),
  image: a.coverImage,
  eyebrow: a.category,
  title: a.title,
  text: a.excerpt,
  meta: [formatCardDate(a.publishedAt)].filter(Boolean),
  featured: a.featured,
});

export const guideMeta = (g: GuideSummary) =>
  [formatCardDate(g.publishedAt), g.readingTime ? `${g.readingTime} phút đọc` : ""].filter(Boolean);

export const guideCard = (g: GuideSummary): ContentCardData => ({
  href: routes.guide(g.slug),
  image: g.coverImage,
  eyebrow: g.category.title,
  title: g.title,
  text: g.summary,
  meta: guideMeta(g),
  filterKey: g.category.slug,
});
