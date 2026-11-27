import { defineArrayMember, defineField, defineType } from "sanity";

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name" } }),
    defineField({ name: "role", type: "string", description: "Ví dụ “Đội ngũ Pansy”." }),
    defineField({ name: "avatar", type: "imageWithAlt" }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "avatar" } },
});

export const ARTICLE_CATEGORIES = [
  { title: "Tin Pansy", value: "tin-pansy" },
  { title: "Sự kiện", value: "su-kien" },
  { title: "Báo chí", value: "bao-chi" },
];

/** News ("Chuyện nhà Pansy"), shown at /tin-tuc and /tin-tuc/[slug]. */
export const article = defineType({
  name: "article",
  title: "News article",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "relations", title: "Links" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "content", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "excerpt", type: "text", rows: 3, group: "content", validation: (r) => r.required() }),
    defineField({ name: "coverImage", title: "Cover image", type: "imageWithAlt", group: "content", validation: (r) => r.required() }),
    defineField({ name: "body", type: "blockContent", group: "content", validation: (r) => r.required() }),
    defineField({ name: "publishedAt", type: "datetime", group: "content", validation: (r) => r.required() }),
    defineField({ name: "author", type: "reference", to: [{ type: "author" }], group: "content" }),
    defineField({ name: "category", type: "string", group: "content", options: { list: ARTICLE_CATEGORIES } }),
    defineField({ name: "tags", type: "array", group: "content", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "featured", title: "Highlight on the news list", type: "boolean", group: "content", initialValue: false }),
    defineField({ name: "relatedProducts", type: "array", group: "relations", of: [defineArrayMember({ type: "reference", to: [{ type: "product" }] })] }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Newest", name: "publishedAtDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "coverImage" } },
});

export const guideCategory = defineType({
  name: "guideCategory",
  title: "Guide topic",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "order", type: "number", validation: (r) => r.integer() }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
});

/** Handbook ("Cẩm nang"), shown at /cam-nang and /cam-nang/[slug]. */
export const guide = defineType({
  name: "guide",
  title: "Guide",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "relations", title: "Links" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", group: "content", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "category", title: "Topic", type: "reference", to: [{ type: "guideCategory" }], group: "content", validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 3, group: "content", validation: (r) => r.required() }),
    defineField({ name: "coverImage", title: "Cover image", type: "imageWithAlt", group: "content", validation: (r) => r.required() }),
    defineField({ name: "body", type: "blockContent", group: "content", validation: (r) => r.required() }),
    defineField({ name: "readingTime", title: "Reading time (minutes)", type: "number", group: "content", validation: (r) => r.integer().min(1) }),
    defineField({ name: "publishedAt", type: "datetime", group: "content", validation: (r) => r.required() }),
    defineField({ name: "updatedAt", title: "Last updated", type: "datetime", group: "content" }),
    defineField({ name: "author", type: "reference", to: [{ type: "author" }], group: "content" }),
    defineField({ name: "tags", type: "array", group: "content", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "relatedProducts", type: "array", group: "relations", of: [defineArrayMember({ type: "reference", to: [{ type: "product" }] })] }),
    defineField({ name: "relatedRecipes", type: "array", group: "relations", of: [defineArrayMember({ type: "reference", to: [{ type: "recipe" }] })], validation: (r) => r.max(4) }),
    defineField({ name: "relatedGuides", type: "array", group: "relations", of: [defineArrayMember({ type: "reference", to: [{ type: "guide" }] })], validation: (r) => r.max(4) }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Newest", name: "publishedAtDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "category.title", media: "coverImage" } },
});

/** FAQ on the Liên hệ page. */
export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "simpleText", validation: (r) => r.required() }),
    defineField({ name: "order", type: "number", validation: (r) => r.required().integer() }),
    defineField({ name: "relatedProduct", type: "reference", to: [{ type: "product" }] }),
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "question", subtitle: "order" } },
});

/** Site-wide settings (one document, id "siteSettings"). */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "seoTitle", title: "Default SEO title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "seoDescription", title: "Default SEO description", type: "text", rows: 3, validation: (r) => r.required() }),
    defineField({ name: "ogImage", title: "Default sharing image", type: "image" }),
    defineField({ name: "facebookUrl", title: "Facebook URL", type: "url" }),
    defineField({ name: "tiktokUrl", title: "TikTok URL", type: "url" }),
    defineField({ name: "email", type: "string" }),
    defineField({ name: "phone", type: "string" }),
    defineField({ name: "hours", title: "Opening hours", type: "string" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
