"use client";

import { ErrorView } from "@/components/layout/ErrorView";
import { nunito } from "./fonts";
import "./globals.css";

/**
 * The root layout itself failed (e.g. site settings could not be read from Sanity).
 * Replaces the root layout, so it brings its own <html>, <body>, font and styles.
 */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="vi" className={`${nunito.variable} antialiased`}>
      <body className="min-h-dvh">
        <ErrorView {...props} />
      </body>
    </html>
  );
}
