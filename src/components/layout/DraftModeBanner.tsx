import { draftMode } from "next/headers";

/**
 * Shown only while an editor previews drafts (Draft Mode). Visitors never see it.
 * Rendered inside <Suspense> in the root layout because it reads request state.
 */
export async function DraftModeBanner() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[100] flex flex-wrap items-center justify-center gap-3 bg-ink px-4 py-2 text-subtitle font-bold text-white">
      Đang xem bản nháp (chưa xuất bản)
      {/* Plain link: a full navigation clears the Draft Mode cookie and reloads the page. */}
      <a href="/api/draft-mode/disable" className="rounded-full bg-white px-3 py-1 text-ink hover:bg-grey-300">
        Thoát xem bản nháp
      </a>
    </div>
  );
}
