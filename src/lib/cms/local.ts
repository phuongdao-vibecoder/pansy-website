/**
 * Local fallback: the same content as before, read from src/content, in the CMS shapes.
 * Used when Sanity is not configured (no NEXT_PUBLIC_SANITY_PROJECT_ID), e.g. before the
 * migration or in a fresh checkout. The migration script (scripts/sanity/migrate.ts) copies
 * exactly this content into Sanity.
 */
import { faq as localFaq } from "@/content/contact";
import { img, type ImageKey } from "@/content/images";
import { recipeDetail } from "@/content/menu";
import { crossSellImage, nutrition, productDetails } from "@/content/productDetails";
import { productLines } from "@/content/products";
import { recipeCategories, recipes as localRecipes } from "@/content/recipes";
import { contactInfo, navProductOrder, products as localProducts, socialLinks } from "@/content/site";
import type { CmsImage, FaqItem, Product, Recipe, RecipeCategory, RecipeSummary, RichText, SiteSettings } from "./types";

export function localImage(key: ImageKey, alt = ""): CmsImage {
  const i = img(key);
  return { src: i.src, width: i.width, height: i.height, alt };
}

/** Plain text → Portable Text paragraphs (blank line = new paragraph; single line breaks kept). */
export function blocksFromText(text: string, keyPrefix = "b"): RichText {
  return text.split(/\n{2,}/).map((para, i) => ({
    _type: "block",
    _key: `${keyPrefix}${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `${keyPrefix}${i}s`, text: para, marks: [] }],
  }));
}

/** The date shown on every recipe card in Figma ("23-8-2022"). */
export const LOCAL_RECIPE_DATE = "2022-08-23T00:00:00+07:00";

export const localSettings: SiteSettings = {
  seo: {
    title: "Dưa Lưới Pansy — Chuẩn Giòn, Chuẩn Ngọt, Chuẩn Pansy",
    description: "Pansy là thương hiệu dưa lưới cao cấp được trồng và chăm sóc tại Soleil Farm, đạt chuẩn GlobalG.A.P.",
  },
  social: socialLinks.map((s) => ({ label: s.label, href: s.href })),
  contact: { ...contactInfo },
};

export function getLocalProducts(): Product[] {
  return localProducts.map((p) => {
    const line = productLines.find((l) => l.slug === p.slug)!;
    const detail = productDetails[p.slug];
    return {
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      isNew: Boolean(p.isNew),
      color: p.color,
      navOrder: navProductOrder.indexOf(p.slug) + 1,
      description: line.description,
      slogan: detail.slogan,
      infoTitle: detail.infoTitle,
      infoParagraphs: detail.infoParagraphs,
      specs: detail.specs,
      nutrition,
      comparison: line.compare,
      cardImage: localImage(`shared/product-card-${p.slug}` as ImageKey, p.name),
      heroImage: localImage(detail.heroImage, p.name),
      gallery: [localImage(line.photos[0]), localImage(line.photos[1])],
      crossSellImage: localImage(crossSellImage[p.slug], p.name),
      featuredRecipeSlugs: [],
      seo: {},
    };
  });
}

export function getLocalRecipeCategories(): RecipeCategory[] {
  return Object.entries(recipeCategories).map(([slug, title]) => ({ slug, title }));
}

function localSummary(r: (typeof localRecipes)[number]): RecipeSummary {
  return {
    slug: r.slug,
    title: r.title,
    category: { slug: r.category, title: recipeCategories[r.category] },
    tagline: r.tagline,
    summary: r.summary,
    facts: r.facts,
    coverImage: localImage(r.image, r.title),
    publishedAt: LOCAL_RECIPE_DATE,
    // Figma's large card on Thực đơn shows "Kem dưa lưới".
    featured: r.slug === "kem-dua-luoi",
  };
}

export function getLocalRecipes(): RecipeSummary[] {
  return localRecipes.map(localSummary);
}

/**
 * Only "Kem Dưa Lưới" has a designed body (decision 2026-11-27): the other recipes get an
 * empty body, which the page hides, instead of a copy of the sample body.
 */
export function getLocalRecipe(slug: string): Omit<Recipe, "related"> | null {
  const r = localRecipes.find((x) => x.slug === slug);
  if (!r) return null;
  const base = { ...localSummary(r), seo: {} };
  if (r.slug !== "kem-dua-luoi") {
    return { ...base, stats: {}, ingredients: [], steps: [], tags: [] };
  }
  const stat = (label: string) => Number(recipeDetail.stats.find((s) => s.label === label)?.value) || undefined;
  return {
    ...base,
    heroImage: localImage(recipeDetail.heroImage, r.title),
    stats: { ingredients: stat("Nguyên liệu"), minutes: stat("Phút"), servings: stat("Người ăn") },
    ingredientsTitle: recipeDetail.ingredientsTitle,
    ingredients: recipeDetail.ingredients,
    methodTitle: recipeDetail.methodTitle,
    steps: recipeDetail.steps.map((s) => ({ title: s.title, text: s.text, image: localImage(s.image, s.title) })),
    tags: recipeDetail.tags,
  };
}

export function getLocalFaq(): FaqItem[] {
  return localFaq.items.map((item, i) => ({ question: item.question, answer: blocksFromText(item.answer, `faq${i}-`) }));
}
