import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Product (the three Pansy melon lines). Only text and photos are editable here: page colour,
 * illustrations and their label positions stay in the website code, keyed by slug. That is why
 * the slug is limited to the three designed products and new products cannot be created.
 */
export const PRODUCT_SLUGS = ["sunorange", "sunyellow", "sunhoney"] as const;

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "details", title: "Specs" },
    { name: "images", title: "Images" },
    { name: "relations", title: "Recipes" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Name", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      group: "content",
      readOnly: ({ document }) => Boolean(document?._createdAt && (document.slug as { current?: string } | undefined)?.current),
      description: "Cố định: sunorange, sunyellow hoặc sunhoney (giao diện trang gắn với slug).",
      validation: (r) =>
        r.required().custom((value) =>
          value?.current && (PRODUCT_SLUGS as readonly string[]).includes(value.current) ? true : "Slug phải là sunorange, sunyellow hoặc sunhoney.",
        ),
    }),
    defineField({ name: "tagline", type: "string", group: "content", description: "Dòng dưới tên trên thẻ sản phẩm.", validation: (r) => r.required() }),
    defineField({ name: "isNew", title: "Show “MỚI” badge", type: "boolean", group: "content", initialValue: false }),
    defineField({ name: "listOrder", title: "Order in product lists", type: "number", group: "content", validation: (r) => r.required().integer().min(1) }),
    defineField({ name: "navOrder", title: "Order in the menu", type: "number", group: "content", validation: (r) => r.required().integer().min(1) }),
    defineField({ name: "description", type: "text", rows: 6, group: "content", description: "Đoạn giới thiệu trên trang Sản phẩm.", validation: (r) => r.required() }),
    defineField({ name: "sloganLine1", title: "Slogan, line 1", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "sloganLine2", title: "Slogan, line 2", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "infoTitleLine1", title: "Detail title, line 1", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "infoTitleLine2", title: "Detail title, line 2", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "infoParagraphs",
      title: "Detail paragraphs",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "text", rows: 4 })],
      validation: (r) => r.required().min(1),
    }),
    defineField({ name: "specs", title: "Thông số sản phẩm", type: "array", group: "details", of: [defineArrayMember({ type: "labelValue" })], validation: (r) => r.required().min(1) }),
    defineField({ name: "nutrition", title: "Hàm lượng dinh dưỡng", type: "array", group: "details", of: [defineArrayMember({ type: "labelValue" })] }),
    defineField({ name: "comparison", title: "Comparison table", type: "array", group: "details", of: [defineArrayMember({ type: "labelValue" })], validation: (r) => r.required().min(1) }),
    defineField({ name: "cardImage", title: "Card image", type: "imageWithAlt", group: "images", validation: (r) => r.required() }),
    defineField({ name: "heroImage", title: "Hero photo (detail page)", type: "imageWithAlt", group: "images", validation: (r) => r.required() }),
    defineField({
      name: "gallery",
      title: "Two photos (Sản phẩm page)",
      type: "array",
      group: "images",
      // Decorative photos: alt text is optional here (empty on the site today), unlike other images.
      of: [
        defineArrayMember({
          name: "galleryImage",
          title: "Image",
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
              description: "Để trống nếu ảnh chỉ để trang trí.",
            }),
          ],
        }),
      ],
      validation: (r) => r.required().length(2),
    }),
    defineField({ name: "crossSellImage", title: "“Other products” card image", type: "imageWithAlt", group: "images", validation: (r) => r.required() }),
    defineField({
      name: "featuredRecipes",
      title: "Recipes shown on this product page",
      type: "array",
      group: "relations",
      description: "Để trống: hiện tất cả công thức.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "recipe" }] })],
    }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "List order", name: "listOrder", by: [{ field: "listOrder", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "tagline", media: "cardImage" } },
});
