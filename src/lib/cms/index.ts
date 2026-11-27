import "server-only";
import { products as designProducts, type ProductSlug } from "@/content/site";
import { isSanityConfigured } from "@/lib/sanity/env";
import { sanityFetch } from "@/lib/sanity/fetch";
import { toCmsImage, type SanityImageResult } from "@/lib/sanity/image";
import * as Q from "@/lib/sanity/queries";
import {
  getLocalFaq,
  getLocalProducts,
  getLocalRecipe,
  getLocalRecipeCategories,
  getLocalRecipes,
  localSettings,
} from "./local";
import type {
  Article,
  ArticleSummary,
  Author,
  CmsImage,
  FaqItem,
  Guide,
  GuideCategory,
  GuideSummary,
  Product,
  Recipe,
  RecipeCategory,
  RecipeSummary,
  Row,
  Seo,
  SiteSettings,
} from "./types";

/**
 * Content API for pages and components. Each function reads Sanity when it is configured
 * (cached, tagged by document type, refreshed by the webhook) and the local content otherwise.
 * With Sanity configured, Sanity is the only source: unpublishing a document removes it.
 */

type Img = SanityImageResult;
type SeoRow = { seoTitle?: string; seoDescription?: string; ogImage?: Img; noIndex?: boolean } | null;

const PRODUCT_SLUGS = designProducts.map((p) => p.slug) as string[];
const EMPTY_IMAGE: CmsImage = { src: "/images/shared/pattern-dots-2.webp", width: 1, height: 1, alt: "" };

const image = (i: Img, alt = "") => toCmsImage(i, alt);
const requiredImage = (i: Img, alt = "") => toCmsImage(i, alt) ?? { ...EMPTY_IMAGE, alt };
const rows = (r: Row[] | null | undefined) => (r ?? []).filter((x) => x?.label && x?.value);
const list = <T,>(x: T[] | null | undefined) => (x ?? []).filter(Boolean) as T[];

function seo(s: SeoRow): Seo {
  return {
    title: s?.seoTitle || undefined,
    description: s?.seoDescription || undefined,
    ogImage: image(s?.ogImage ?? null),
    noIndex: Boolean(s?.noIndex),
  };
}

/* ---------- Site settings ---------- */

type SettingsRow = {
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: Img;
  facebookUrl?: string;
  tiktokUrl?: string;
  email?: string;
  phone?: string;
  hours?: string;
} | null;

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSanityConfigured) return localSettings;
  const s = await sanityFetch<SettingsRow>(Q.siteSettingsQuery, {}, ["siteSettings"]);
  if (!s) return localSettings;
  const social: SiteSettings["social"] = [];
  if (s.facebookUrl) social.push({ label: "Facebook", href: s.facebookUrl });
  if (s.tiktokUrl) social.push({ label: "TikTok", href: s.tiktokUrl });
  return {
    seo: {
      title: s.seoTitle || localSettings.seo.title,
      description: s.seoDescription || localSettings.seo.description,
      ogImage: image(s.ogImage ?? null),
    },
    social,
    contact: { email: s.email ?? "", phone: s.phone ?? "", hours: s.hours ?? "" },
  };
}

/* ---------- Products ---------- */

type ProductRow = {
  slug: string;
  title: string;
  tagline: string;
  isNew?: boolean;
  navOrder?: number;
  description?: string;
  sloganLine1?: string;
  sloganLine2?: string;
  infoTitleLine1?: string;
  infoTitleLine2?: string;
  infoParagraphs?: string[];
  specs?: Row[];
  nutrition?: Row[];
  comparison?: Row[];
  cardImage?: Img;
  heroImage?: Img;
  gallery?: Img[];
  crossSellImage?: Img;
  featuredRecipeSlugs?: string[];
  seo?: SeoRow;
};

function mapProduct(p: ProductRow): Product | null {
  const design = designProducts.find((d) => d.slug === p.slug);
  if (!design) return null; // only the three designed products have a page
  return {
    slug: design.slug,
    name: p.title,
    tagline: p.tagline,
    isNew: Boolean(p.isNew),
    color: design.color,
    navOrder: p.navOrder ?? 99,
    description: p.description ?? "",
    slogan: [p.sloganLine1 ?? "", p.sloganLine2 ?? ""],
    infoTitle: [p.infoTitleLine1 ?? "", p.infoTitleLine2 ?? ""],
    infoParagraphs: list(p.infoParagraphs),
    specs: rows(p.specs),
    nutrition: rows(p.nutrition),
    comparison: rows(p.comparison),
    cardImage: requiredImage(p.cardImage ?? null, p.title),
    heroImage: requiredImage(p.heroImage ?? null, p.title),
    gallery: [requiredImage(p.gallery?.[0] ?? null), requiredImage(p.gallery?.[1] ?? null)],
    crossSellImage: requiredImage(p.crossSellImage ?? null, p.title),
    featuredRecipeSlugs: list(p.featuredRecipeSlugs),
    seo: seo(p.seo ?? null),
  };
}

/** Products in list order (Sản phẩm page, product cards). */
export async function getProducts(): Promise<Product[]> {
  if (!isSanityConfigured) return getLocalProducts();
  const result = await sanityFetch<ProductRow[]>(Q.productsQuery, {}, ["product", "recipe"]);
  return result.map(mapProduct).filter((p): p is Product => p !== null);
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!PRODUCT_SLUGS.includes(slug)) return null;
  return (await getProducts()).find((p) => p.slug === slug) ?? null;
}

/** Name + link for the header and footer product menus, in menu order. */
export async function getProductNav(): Promise<{ slug: ProductSlug; name: string; color: Product["color"] }[]> {
  const products = await getProducts();
  return [...products].sort((a, b) => a.navOrder - b.navOrder).map((p) => ({ slug: p.slug, name: p.name, color: p.color }));
}

/* ---------- Recipes ---------- */

type RecipeCardRow = {
  slug: string;
  title: string;
  category?: RecipeCategory | null;
  tagline?: string;
  summary?: string;
  facts?: Row[];
  coverImage?: Img;
  publishedAt?: string;
  featured?: boolean;
};

function mapRecipeCard(r: RecipeCardRow): RecipeSummary {
  return {
    slug: r.slug,
    title: r.title,
    category: r.category ?? { slug: "", title: "" },
    tagline: r.tagline || undefined,
    summary: r.summary ?? "",
    facts: rows(r.facts),
    coverImage: requiredImage(r.coverImage ?? null, r.title),
    publishedAt: r.publishedAt ?? "",
    featured: Boolean(r.featured),
  };
}

export async function getRecipes(): Promise<RecipeSummary[]> {
  if (!isSanityConfigured) return getLocalRecipes();
  const result = await sanityFetch<RecipeCardRow[]>(Q.recipesQuery, {}, ["recipe", "recipeCategory"]);
  return result.map(mapRecipeCard);
}

export async function getRecipeCategories(): Promise<RecipeCategory[]> {
  if (!isSanityConfigured) return getLocalRecipeCategories();
  return sanityFetch<RecipeCategory[]>(Q.recipeCategoriesQuery, {}, ["recipeCategory"]);
}

type RecipeRow = RecipeCardRow & {
  heroImage?: Img;
  videoUrl?: string;
  ingredientCount?: number;
  totalMinutes?: number;
  servings?: number;
  ingredientsTitle?: string;
  ingredients?: string[];
  methodTitle?: string;
  steps?: { title?: string; text?: string; image?: Img }[];
  tags?: string[];
  related?: RecipeCardRow[];
  seo?: SeoRow;
};

/** Up to two related recipes: chosen ones first, then the same category, then the newest. */
function pickRelated(current: RecipeSummary, chosen: RecipeSummary[], all: RecipeSummary[]): RecipeSummary[] {
  const out: RecipeSummary[] = [];
  const add = (r: RecipeSummary) => {
    if (out.length < 2 && r.slug !== current.slug && !out.some((x) => x.slug === r.slug)) out.push(r);
  };
  chosen.forEach(add);
  all.filter((r) => r.category.slug === current.category.slug).forEach(add);
  all.forEach(add);
  return out;
}

export async function getRecipe(slug: string): Promise<Recipe | null> {
  const all = await getRecipes();
  if (!isSanityConfigured) {
    const r = getLocalRecipe(slug);
    return r ? { ...r, related: pickRelated(r, [], all) } : null;
  }
  const r = await sanityFetch<RecipeRow | null>(Q.recipeQuery, { slug }, ["recipe", "recipeCategory"]);
  if (!r) return null;
  const card = mapRecipeCard(r);
  return {
    ...card,
    heroImage: image(r.heroImage ?? null, r.title),
    videoUrl: r.videoUrl || undefined,
    stats: { ingredients: r.ingredientCount ?? undefined, minutes: r.totalMinutes ?? undefined, servings: r.servings ?? undefined },
    ingredientsTitle: r.ingredientsTitle || undefined,
    ingredients: list(r.ingredients),
    methodTitle: r.methodTitle || undefined,
    steps: list(r.steps)
      .filter((s) => s.title && s.text)
      .map((s) => ({ title: s.title!, text: s.text!, image: image(s.image ?? null, s.title) })),
    tags: list(r.tags),
    related: pickRelated(card, list(r.related).map(mapRecipeCard), all),
    seo: seo(r.seo ?? null),
  };
}

/** Recipes for a product page carousel: the product's chosen recipes, or all of them. */
export async function getRecipesForProduct(product: Product): Promise<RecipeSummary[]> {
  const all = await getRecipes();
  if (!product.featuredRecipeSlugs.length) return all;
  const chosen = product.featuredRecipeSlugs.map((s) => all.find((r) => r.slug === s)).filter(Boolean) as RecipeSummary[];
  return chosen.length ? chosen : all;
}

/* ---------- News ---------- */

type ArticleCardRow = {
  slug: string;
  title: string;
  excerpt?: string;
  coverImage?: Img;
  publishedAt?: string;
  category?: string;
  featured?: boolean;
};
type AuthorRow = { name?: string; role?: string; avatar?: Img } | null;
type ProductLinkRow = { slug?: string; name?: string };

export const ARTICLE_CATEGORY_LABELS: Record<string, string> = {
  "tin-pansy": "Tin Pansy",
  "su-kien": "Sự kiện",
  "bao-chi": "Báo chí",
};

const mapArticleCard = (a: ArticleCardRow): ArticleSummary => ({
  slug: a.slug,
  title: a.title,
  excerpt: a.excerpt ?? "",
  coverImage: requiredImage(a.coverImage ?? null, a.title),
  publishedAt: a.publishedAt ?? "",
  category: a.category ? ARTICLE_CATEGORY_LABELS[a.category] ?? a.category : undefined,
  featured: Boolean(a.featured),
});

const mapAuthor = (a: AuthorRow): Author | undefined =>
  a?.name ? { name: a.name, role: a.role || undefined, avatar: image(a.avatar ?? null, a.name) } : undefined;

const mapProductLinks = (p: ProductLinkRow[] | null | undefined) =>
  list(p)
    .filter((x) => x.slug && PRODUCT_SLUGS.includes(x.slug))
    .map((x) => ({ slug: x.slug as ProductSlug, name: x.name ?? "" }));

export async function getArticles(): Promise<ArticleSummary[]> {
  if (!isSanityConfigured) return [];
  const result = await sanityFetch<ArticleCardRow[]>(Q.articlesQuery, {}, ["article"]);
  return result.map(mapArticleCard);
}

type ArticleRow = ArticleCardRow & { body?: Article["body"]; author?: AuthorRow; tags?: string[]; relatedProducts?: ProductLinkRow[]; seo?: SeoRow };

export async function getArticle(slug: string): Promise<Article | null> {
  if (!isSanityConfigured) return null;
  const a = await sanityFetch<ArticleRow | null>(Q.articleQuery, { slug }, ["article", "author", "product"]);
  if (!a) return null;
  return {
    ...mapArticleCard(a),
    body: list(a.body),
    author: mapAuthor(a.author ?? null),
    tags: list(a.tags),
    relatedProducts: mapProductLinks(a.relatedProducts),
    seo: seo(a.seo ?? null),
  };
}

/* ---------- Guides ---------- */

type GuideCardRow = {
  slug: string;
  title: string;
  summary?: string;
  coverImage?: Img;
  category?: GuideCategory | null;
  readingTime?: number;
  publishedAt?: string;
  updatedAt?: string;
};

const mapGuideCard = (g: GuideCardRow): GuideSummary => ({
  slug: g.slug,
  title: g.title,
  summary: g.summary ?? "",
  coverImage: requiredImage(g.coverImage ?? null, g.title),
  category: g.category ?? { slug: "", title: "" },
  readingTime: g.readingTime ?? undefined,
  publishedAt: g.publishedAt ?? "",
  updatedAt: g.updatedAt || undefined,
});

export async function getGuides(): Promise<GuideSummary[]> {
  if (!isSanityConfigured) return [];
  const result = await sanityFetch<GuideCardRow[]>(Q.guidesQuery, {}, ["guide", "guideCategory"]);
  return result.map(mapGuideCard);
}

export async function getGuideCategories(): Promise<GuideCategory[]> {
  if (!isSanityConfigured) return [];
  return sanityFetch<GuideCategory[]>(Q.guideCategoriesQuery, {}, ["guideCategory"]);
}

type GuideRow = GuideCardRow & {
  body?: Guide["body"];
  author?: AuthorRow;
  tags?: string[];
  relatedProducts?: ProductLinkRow[];
  relatedRecipes?: RecipeCardRow[];
  relatedGuides?: GuideCardRow[];
  seo?: SeoRow;
};

export async function getGuide(slug: string): Promise<Guide | null> {
  if (!isSanityConfigured) return null;
  const g = await sanityFetch<GuideRow | null>(Q.guideQuery, { slug }, ["guide", "guideCategory", "author", "product", "recipe"]);
  if (!g) return null;
  return {
    ...mapGuideCard(g),
    body: list(g.body),
    author: mapAuthor(g.author ?? null),
    tags: list(g.tags),
    relatedProducts: mapProductLinks(g.relatedProducts),
    relatedRecipes: list(g.relatedRecipes).map(mapRecipeCard),
    relatedGuides: list(g.relatedGuides).map(mapGuideCard),
    seo: seo(g.seo ?? null),
  };
}

/* ---------- FAQ ---------- */

export async function getFaq(): Promise<FaqItem[]> {
  if (!isSanityConfigured) return getLocalFaq();
  const result = await sanityFetch<FaqItem[]>(Q.faqQuery, {}, ["faq"]);
  return result.filter((f) => f.question && f.answer?.length);
}

/* ---------- Slugs (static params, sitemap) ---------- */

export type SlugEntry = { slug: string; updatedAt?: string };

export async function getSlugs(type: "recipe" | "article" | "guide"): Promise<SlugEntry[]> {
  if (!isSanityConfigured) return type === "recipe" ? getLocalRecipes().map((r) => ({ slug: r.slug })) : [];
  return sanityFetch<SlugEntry[]>(Q.slugsQuery, { type }, [type]);
}
