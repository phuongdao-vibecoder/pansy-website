import { article, author, faq, guide, guideCategory, siteSettings } from "./documents/editorial";
import { product } from "./documents/product";
import { recipe, recipeCategory } from "./documents/recipe";
import { objectTypes } from "./objects/shared";

export const schemaTypes = [
  ...objectTypes,
  product,
  recipe,
  recipeCategory,
  article,
  guide,
  guideCategory,
  author,
  faq,
  siteSettings,
];

/** Types that cannot be created or deleted from Studio (fixed by the website design). */
export const LOCKED_TYPES = ["product", "siteSettings"];

/**
 * Types kept in the schema (and data) but hidden from the Studio: not in the menu and not in
 * "Create new". Cẩm nang is out of the CMS scope for now (decision 2026-12-02).
 */
export const HIDDEN_TYPES = ["guide", "guideCategory"];
