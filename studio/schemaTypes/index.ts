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
