import { defineArrayMember, defineField, defineType } from "sanity";

export const recipeCategory = defineType({
  name: "recipeCategory",
  title: "Recipe category",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "order", type: "number", validation: (r) => r.required().integer() }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

/**
 * Recipe. The card fields (title, category, cover, summary, key facts, date) are required;
 * the recipe body (stats, ingredients, steps) is optional so the team can fill it in later.
 * The website hides every empty body section.
 */
export const recipe = defineType({
  name: "recipe",
  title: "Recipe",
  type: "document",
  groups: [
    { name: "card", title: "Card", default: true },
    { name: "body", title: "Recipe body" },
    { name: "relations", title: "Links" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "card", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "card", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "category", type: "reference", to: [{ type: "recipeCategory" }], group: "card", validation: (r) => r.required() }),
    defineField({ name: "coverImage", title: "Cover image", type: "imageWithAlt", group: "card", validation: (r) => r.required() }),
    defineField({ name: "publishedAt", title: "Date shown on the card", type: "datetime", group: "card", validation: (r) => r.required() }),
    defineField({ name: "tagline", type: "string", group: "card", description: "Dòng chữ cam nhỏ trong băng chuyền công thức, ví dụ “Đánh thức ngày mới”." }),
    defineField({ name: "summary", type: "text", rows: 4, group: "card", validation: (r) => r.required() }),
    defineField({
      name: "keyFacts",
      title: "Key facts",
      type: "array",
      group: "card",
      description: "Ví dụ “Nguyên liệu chính”, “Thời gian thực hiện”.",
      of: [defineArrayMember({ type: "labelValue" })],
      validation: (r) => r.required().min(1).max(3),
    }),
    defineField({ name: "featured", title: "Large card on Thực đơn", type: "boolean", group: "card", initialValue: false }),

    defineField({ name: "heroImage", title: "Video cover image", type: "imageWithAlt", group: "body" }),
    defineField({ name: "videoUrl", title: "Video URL", type: "url", group: "body", description: "Nếu có, ảnh bìa video sẽ mở video này." }),
    defineField({ name: "ingredientCount", title: "Stat: ingredients", type: "number", group: "body", validation: (r) => r.integer().min(0) }),
    defineField({ name: "totalMinutes", title: "Stat: minutes", type: "number", group: "body", validation: (r) => r.integer().min(0) }),
    defineField({ name: "servings", title: "Stat: servings", type: "number", group: "body", validation: (r) => r.integer().min(0) }),
    defineField({ name: "ingredientsTitle", title: "Ingredients heading", type: "string", group: "body", initialValue: "Nguyên liệu chuẩn bị" }),
    defineField({ name: "ingredients", type: "array", group: "body", of: [defineArrayMember({ type: "string" })] }),
    defineField({ name: "methodTitle", title: "Method heading", type: "string", group: "body" }),
    defineField({
      name: "steps",
      type: "array",
      group: "body",
      of: [
        defineArrayMember({
          name: "recipeStep",
          type: "object",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "text", type: "text", rows: 4, validation: (r) => r.required() }),
            defineField({ name: "image", type: "imageWithAlt" }),
          ],
          preview: { select: { title: "title", subtitle: "text", media: "image" } },
        }),
      ],
    }),
    defineField({ name: "tags", type: "array", group: "body", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),

    defineField({ name: "products", title: "Pansy products used", type: "array", group: "relations", of: [defineArrayMember({ type: "reference", to: [{ type: "product" }] })] }),
    defineField({
      name: "relatedRecipes",
      title: "Related recipes",
      type: "array",
      group: "relations",
      description: "Để trống: tự chọn công thức cùng danh mục.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "recipe" }] })],
      validation: (r) => r.max(2),
    }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Newest", name: "publishedAtDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "category.title", media: "coverImage" } },
});
