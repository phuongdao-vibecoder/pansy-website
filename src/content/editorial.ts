/**
 * Fixed text of the News and Guide pages. The articles themselves come from Sanity.
 * News: eyebrow, title and intro from the hidden Figma block "Tin tức" (About page, 2673:29876).
 * Guide: no Figma design; title and labels follow the News pattern (decision 2026-11-27, to be
 * confirmed by Marketing).
 */
export const newsPage = {
  breadcrumb: "TIN TỨC",
  title: "Chuyện nhà Pansy",
  eyebrow: "TIN TỨC MỚI NHẤT",
  intro: "Từ một miếng cắn giòn ngọt, Pansy biến những khoảnh khắc bình thường trở nên đáng trân trọng hơn mỗi ngày.",
  empty: "Tin tức đang được Pansy chuẩn bị. Bạn quay lại sau nhé!",
  relatedTitle: "Tin tức khác",
};

export const guidePage = {
  breadcrumb: "CẨM NANG",
  title: "Cẩm nang Pansy",
  eyebrow: "CẨM NANG",
  // No intro: Figma has no text for this page (add one here when Marketing provides it).
  intro: "",
  empty: "Cẩm nang đang được Pansy chuẩn bị. Bạn quay lại sau nhé!",
  relatedTitle: "Cẩm nang liên quan",
};
