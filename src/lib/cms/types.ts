/**
 * Shapes the site's components receive. They are the same whether the content comes from
 * Sanity or from the local fallback in src/content, so components never know the source.
 */
import type { PortableTextBlock } from "@portabletext/react";
import type { ImageKey } from "@/content/images";
import type { Product as LocalProduct, ProductSlug } from "@/content/site";

/** Image ready for next/image. Local images and Sanity images both end up like this. */
export type CmsImage = { src: string; width: number; height: number; alt: string };

/** Either a local image key (design assets) or a resolved CMS image. */
export type ImageSource = ImageKey | CmsImage;

export type Seo = { title?: string; description?: string; ogImage?: CmsImage; noIndex?: boolean };

export type Row = { label: string; value: string };

export type RichText = PortableTextBlock[];

/* ---------- Products ---------- */

export type ProductColor = LocalProduct["color"];

export type Product = {
  slug: ProductSlug;
  name: string;
  tagline: string;
  isNew: boolean;
  color: ProductColor;
  /** Position in the header/footer product menu (Figma: Orange, Honey, Yellow). */
  navOrder: number;
  description: string;
  slogan: [string, string];
  infoTitle: [string, string];
  infoParagraphs: string[];
  specs: Row[];
  nutrition: Row[];
  comparison: Row[];
  cardImage: CmsImage;
  heroImage: CmsImage;
  gallery: [CmsImage, CmsImage];
  crossSellImage: CmsImage;
  /** Recipes for the carousel on the detail page; empty = show all recipes. */
  featuredRecipeSlugs: string[];
  seo: Seo;
};

/* ---------- Recipes ---------- */

export type RecipeCategory = { slug: string; title: string };

export type RecipeSummary = {
  slug: string;
  title: string;
  category: RecipeCategory;
  tagline?: string;
  summary: string;
  facts: Row[];
  coverImage: CmsImage;
  /** ISO date-time. */
  publishedAt: string;
  featured: boolean;
};

export type RecipeStep = { title: string; text: string; image?: CmsImage };

export type Recipe = RecipeSummary & {
  heroImage?: CmsImage;
  videoUrl?: string;
  stats: { ingredients?: number; minutes?: number; servings?: number };
  ingredientsTitle?: string;
  ingredients: string[];
  methodTitle?: string;
  steps: RecipeStep[];
  tags: string[];
  related: RecipeSummary[];
  seo: Seo;
};

/* ---------- News and guides ---------- */

export type Author = { name: string; role?: string; avatar?: CmsImage };

export type ArticleSummary = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: CmsImage;
  publishedAt: string;
  category?: string;
  featured: boolean;
};

export type LinkedProduct = { slug: ProductSlug; name: string };

export type Article = ArticleSummary & {
  body: RichText;
  author?: Author;
  tags: string[];
  relatedProducts: LinkedProduct[];
  seo: Seo;
};

export type GuideCategory = { slug: string; title: string };

export type GuideSummary = {
  slug: string;
  title: string;
  summary: string;
  coverImage: CmsImage;
  category: GuideCategory;
  readingTime?: number;
  publishedAt: string;
  updatedAt?: string;
};

export type Guide = GuideSummary & {
  body: RichText;
  author?: Author;
  tags: string[];
  relatedProducts: LinkedProduct[];
  relatedRecipes: RecipeSummary[];
  relatedGuides: GuideSummary[];
  seo: Seo;
};

/* ---------- FAQ and settings ---------- */

export type FaqItem = { question: string; answer: RichText };

export type SiteSettings = {
  seo: Seo & { title: string; description: string };
  social: { label: "Facebook" | "TikTok"; href: string }[];
  contact: { email: string; phone: string; hours: string };
};
