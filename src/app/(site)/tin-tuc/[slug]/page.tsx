import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBanner } from "@/components/sections/PageBanner";
import { EditorialArticle, RelatedContent } from "@/components/sections/editorial/EditorialArticle";
import { DisplayText } from "@/components/ui/DisplayText";
import { newsPage } from "@/content/editorial";
import { routes } from "@/content/site";
import { getArticle, getArticles, getSlugs } from "@/lib/cms";
import { articleCard } from "@/lib/cms/cards";
import { cmsMetadata } from "@/lib/cms/metadata";
import { formatCardDate } from "@/lib/format";

/** Published articles are prerendered; articles published later render on their first visit. */
export async function generateStaticParams() {
  const slugs = await getSlugs("article");
  // Cache Components needs at least one entry; the placeholder renders the 404 page.
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/tin-tuc/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Tin tức" };
  return cmsMetadata({ title: a.title, description: a.excerpt, seo: a.seo, image: a.coverImage, path: routes.article(a.slug), type: "article", publishedTime: a.publishedAt });
}

/**
 * News article. No Figma page: recipe-page banner + 744 px reading column + related cards
 * (decision 2026-11-27, see HANDOFF). `params` is read inside <Suspense> (Cache Components).
 */
export default function ArticlePage({ params }: PageProps<"/tin-tuc/[slug]">) {
  return (
    <Suspense fallback={<main data-page-bg="light" className="min-h-dvh" aria-busy="true" />}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: { params: PageProps<"/tin-tuc/[slug]">["params"] }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const others = (await getArticles()).filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <main data-page-bg="light" className="overflow-x-clip">
      <PageBanner
        image={article.coverImage}
        breadcrumb={[{ label: newsPage.breadcrumb, href: routes.news }, ...(article.category ? [{ label: article.category.toUpperCase() }] : [])]}
        flowers={false}
        marquee="none"
        overlayClassName="bg-[linear-gradient(315deg,rgb(0_0_0/0)_34%,rgb(0_0_0/0.6)_100%)] lg:bg-[linear-gradient(57deg,rgb(0_0_0/0.45)_24%,rgb(0_0_0/0)_83%)]"
        className="h-[500px] lg:h-[600px]"
        contentClassName="pt-[120px] lg:pt-[236px] [&>nav]:mb-2 lg:[&>nav]:mb-5"
      >
        <h1 className="max-w-[900px] font-display text-[32px]/[42px] text-white lg:text-[56px]/[68px]">
          <DisplayText>{article.title}</DisplayText>
        </h1>
      </PageBanner>
      <EditorialArticle
        lead={article.excerpt}
        meta={[formatCardDate(article.publishedAt)].filter(Boolean)}
        author={article.author}
        body={article.body}
        tags={article.tags}
        products={article.relatedProducts}
        back={{ href: routes.news, label: "Quay về Tin tức" }}
      />
      <RelatedContent eyebrow={newsPage.breadcrumb} title={newsPage.relatedTitle} items={others.map(articleCard)} all={{ href: routes.news, label: "Xem tất cả" }} />
    </main>
  );
}
