/**
 * GROQ queries. Field names match the Studio schemas in studio/schemaTypes.
 * Images keep their asset reference, crop and hotspot, plus the original size for next/image.
 */
const IMG = `{asset, crop, hotspot, alt, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}`;
const SEO = `seo{seoTitle, seoDescription, ogImage${IMG}, noIndex}`;
/** Rich text: keep every block, add sizes to inline images. */
const BODY = `body[]{..., _type == "bodyImage" => {"width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}}`;

const ROWS = (field: string) => `"${field}": ${field}[]{label, value}`;

export const productsQuery = `*[_type == "product" && defined(slug.current)] | order(listOrder asc) {
  "slug": slug.current, title, tagline, isNew, listOrder, navOrder, description,
  sloganLine1, sloganLine2, infoTitleLine1, infoTitleLine2, infoParagraphs,
  ${ROWS("specs")}, ${ROWS("nutrition")}, ${ROWS("comparison")},
  cardImage${IMG}, heroImage${IMG}, gallery[]${IMG}, crossSellImage${IMG},
  "featuredRecipeSlugs": featuredRecipes[]->slug.current,
  ${SEO}
}`;

const RECIPE_CARD = `"slug": slug.current, title, "category": category->{"slug": slug.current, title}, tagline, summary,
  "facts": keyFacts[]{label, value}, coverImage${IMG}, publishedAt, "featured": coalesce(featured, false)`;

export const recipesQuery = `*[_type == "recipe" && defined(slug.current)] | order(publishedAt desc, _createdAt asc) {${RECIPE_CARD}}`;

export const recipeQuery = `*[_type == "recipe" && slug.current == $slug][0] {
  ${RECIPE_CARD},
  heroImage${IMG}, videoUrl, ingredientCount, totalMinutes, servings,
  ingredientsTitle, ingredients, methodTitle, "steps": steps[]{title, text, image${IMG}}, tags,
  "related": relatedRecipes[]->{${RECIPE_CARD}},
  ${SEO}
}`;

export const recipeCategoriesQuery = `*[_type == "recipeCategory" && defined(slug.current)] | order(order asc) {"slug": slug.current, title}`;

const ARTICLE_CARD = `"slug": slug.current, title, excerpt, coverImage${IMG}, publishedAt, category, "featured": coalesce(featured, false)`;
const AUTHOR = `author->{name, role, avatar${IMG}}`;
const PRODUCT_LINKS = `"relatedProducts": relatedProducts[]->{"slug": slug.current, "name": title}`;

export const articlesQuery = `*[_type == "article" && defined(slug.current)] | order(publishedAt desc) {${ARTICLE_CARD}}`;

export const articleQuery = `*[_type == "article" && slug.current == $slug][0] {
  ${ARTICLE_CARD}, ${BODY}, ${AUTHOR}, tags, ${PRODUCT_LINKS}, ${SEO}
}`;

const GUIDE_CARD = `"slug": slug.current, title, summary, coverImage${IMG}, "category": category->{"slug": slug.current, title},
  readingTime, publishedAt, updatedAt`;

export const guidesQuery = `*[_type == "guide" && defined(slug.current)] | order(publishedAt desc) {${GUIDE_CARD}}`;

export const guideQuery = `*[_type == "guide" && slug.current == $slug][0] {
  ${GUIDE_CARD}, ${BODY}, ${AUTHOR}, tags, ${PRODUCT_LINKS},
  "relatedRecipes": relatedRecipes[]->{${RECIPE_CARD}},
  "relatedGuides": relatedGuides[]->{${GUIDE_CARD}},
  ${SEO}
}`;

export const guideCategoriesQuery = `*[_type == "guideCategory" && defined(slug.current)] | order(order asc) {"slug": slug.current, title}`;

export const faqQuery = `*[_type == "faq"] | order(order asc) {question, answer}`;

export const siteSettingsQuery = `*[_id == "siteSettings"][0] {
  seoTitle, seoDescription, ogImage${IMG}, facebookUrl, tiktokUrl, email, phone, hours
}`;

/** Slugs only, for generateStaticParams and the sitemap. */
export const slugsQuery = `*[_type == $type && defined(slug.current)] {"slug": slug.current, "updatedAt": _updatedAt}`;
