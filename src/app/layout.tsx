import type { Metadata } from "next";
import { Suspense } from "react";
import { DraftModeBanner } from "@/components/layout/DraftModeBanner";
import { getSiteSettings } from "@/lib/cms";
import { allowIndexing, siteUrl } from "@/lib/sanity/env";
import { nunito } from "./fonts";
import "./globals.css";

/** Site-wide defaults from Sanity "Site settings" (local text as fallback). */
export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: seo.title, template: "%s | Dưa Lưới Pansy" },
    description: seo.description,
    openGraph: {
      type: "website",
      locale: "vi_VN",
      siteName: "Dưa Lưới Pansy",
      ...(seo.ogImage ? { images: [{ url: seo.ogImage.src, width: seo.ogImage.width, height: seo.ogImage.height }] } : {}),
    },
    robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${nunito.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Marks JS as available so scroll-reveal styles only apply when they can finish. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body className="min-h-dvh">
        {children}
        <Suspense>
          <DraftModeBanner />
        </Suspense>
      </body>
    </html>
  );
}
