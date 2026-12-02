"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

/**
 * Error screen for app/error.tsx and app/global-error.tsx: shown when a page cannot be rendered,
 * e.g. Sanity is unreachable while a page refreshes. Same layout as the 404 page.
 * Not in Figma: the wording is a decision (PROJECT_PLAN Phase 15 notes).
 * In production the error carries only a digest (no details), which matches the server logs.
 */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="container-site flex min-h-dvh flex-col items-center justify-center gap-6 text-center">
      {/* Page metadata may be missing when rendering failed; React moves this into <head>. */}
      <title>Đã có lỗi xảy ra | Dưa Lưới Pansy</title>
      <h1 className="text-h4 font-extrabold">Đã có lỗi xảy ra</h1>
      <p className="text-body">Trang chưa tải được. Bạn thử lại sau ít phút nhé!</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" variant="green" onClick={() => retry()}>
          Thử lại
        </Button>
        <Button href="/" variant="outline">
          Về trang chủ
        </Button>
      </div>
    </main>
  );
}
