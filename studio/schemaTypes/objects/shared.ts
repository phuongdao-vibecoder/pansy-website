import { defineArrayMember, defineField, defineType } from "sanity";

/** SEO fields shared by every public content type. All optional: each has a fallback. */
export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      description: "Tiêu đề trên Google và tab trình duyệt. Để trống: dùng tiêu đề bài.",
      validation: (r) => r.max(60).warning("Nên dưới 60 ký tự."),
    }),
    defineField({
      name: "seoDescription",
      title: "SEO description",
      type: "text",
      rows: 3,
      description: "Mô tả trên Google. Để trống: dùng phần tóm tắt.",
      validation: (r) => r.max(160).warning("Nên dưới 160 ký tự."),
    }),
    defineField({
      name: "ogImage",
      title: "Social sharing image (Open Graph)",
      type: "image",
      description: "Ảnh khi chia sẻ lên Facebook/Zalo (1200 × 630). Để trống: dùng ảnh bìa.",
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
    }),
  ],
});

/** Image with hotspot and required alt text. */
export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Mô tả ngắn nội dung ảnh (cho người khiếm thị và Google).",
      validation: (r) => r.required(),
    }),
  ],
});

/** One "label: value" row (spec tables, key facts). */
export const labelValue = defineType({
  name: "labelValue",
  title: "Row",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "value", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "value" } },
});

const linkAnnotation = defineArrayMember({
  name: "link",
  type: "object",
  title: "Link",
  fields: [
    defineField({
      name: "href",
      type: "url",
      validation: (r) => r.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto", "tel"] }),
    }),
  ],
});

/** Rich text for article and guide bodies. */
export const blockContent = defineType({
  name: "blockContent",
  title: "Body",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullet", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [linkAnnotation],
      },
    }),
    defineArrayMember({
      name: "bodyImage",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({ name: "alt", title: "Alt text", type: "string", validation: (r) => r.required() }),
        defineField({ name: "caption", title: "Caption", type: "string" }),
      ],
    }),
    defineArrayMember({
      name: "callout",
      type: "object",
      title: "Callout (tip / warning)",
      fields: [
        defineField({
          name: "tone",
          type: "string",
          options: { list: [{ title: "Mẹo", value: "tip" }, { title: "Lưu ý", value: "warning" }], layout: "radio" },
          initialValue: "tip",
        }),
        defineField({ name: "text", type: "text", rows: 3, validation: (r) => r.required() }),
      ],
      preview: { select: { title: "text", subtitle: "tone" } },
    }),
  ],
});

/** Plain paragraphs with bold, italic and links (FAQ answers). Line breaks inside a paragraph are kept. */
export const simpleText = defineType({
  name: "simpleText",
  title: "Text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [{ title: "Normal", value: "normal" }],
      lists: [],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [linkAnnotation],
      },
    }),
  ],
});

export const objectTypes = [seo, imageWithAlt, labelValue, blockContent, simpleText];
