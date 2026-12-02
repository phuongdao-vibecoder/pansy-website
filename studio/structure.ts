import type { StructureResolver } from "sanity/structure";

/** Left-hand menu of Studio, in Vietnamese order of use. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Nội dung Pansy")
    .items([
      S.documentTypeListItem("product").title("Sản phẩm"),
      S.divider(),
      S.documentTypeListItem("recipe").title("Công thức"),
      S.documentTypeListItem("recipeCategory").title("Danh mục công thức"),
      S.divider(),
      S.documentTypeListItem("article").title("Tin tức"),
      // Cẩm nang (guide) and Chủ đề cẩm nang (guideCategory) are hidden: out of the CMS scope for
      // now (decision 2026-12-02). Their schemas and data are kept (HIDDEN_TYPES in schemaTypes).
      S.documentTypeListItem("author").title("Tác giả"),
      S.divider(),
      S.documentTypeListItem("faq").title("Câu hỏi thường gặp"),
      S.listItem()
        .title("Cài đặt chung")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
    ]);
