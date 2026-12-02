"use client";

import { ErrorView } from "@/components/layout/ErrorView";

/** A page or its layout failed to render (e.g. Sanity unreachable). See ErrorView. */
export default function ErrorPage(props: { error: unknown; retry: () => void }) {
  return <ErrorView {...props} />;
}
