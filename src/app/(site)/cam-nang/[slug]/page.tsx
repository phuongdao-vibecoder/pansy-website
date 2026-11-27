import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBanner } from "@/components/sections/PageBanner";
import { EditorialArticle, RelatedContent } from "@/components/sections/editorial/EditorialArticle";
import { RelatedRecipes } from "@/components/sections/recipe/RelatedRecipes";
import { DisplayText } from "@/components/ui/DisplayText";
import { guidePage } from "@/content/editorial";
import { routes } from "@/content/site";
import { getGuide, getGuides, getSlugs } from "@/lib/cms";
import { guideCard } from "@/lib/cms/cards";
import { cmsMetadata } from "@/lib/cms/metadata";
import { formatCardDate } from "@/lib/format";

/** Published guides are prerendered; guides published later render on their first visit. */
export async function generateStaticParams() {
  const slugs = await getSlugs("guide");
  // Cache Components needs at least one entry; the placeholder renders the 404 page.
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/cam-nang/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = await getGuide(slug);
  if (!g) return { title: "Cẩm nang" };
  return cmsMetadata({ title: g.title, description: g.summary, seo: g.seo, image: g.coverImage, path: routes.guide(g.slug), type: "article", publishedTime: g.publishedAt });
}

/**
 * Guide page. No Figma page: same layout as a news article, plus related recipes and guides
 * (decision 2026-11-27, see HANDOFF). `params` is read inside <Suspense> (Cache Components).
 */
export default function GuidePage({ params }: PageProps<"/cam-nang/[slug]">) {
  return (
    <Suspense fallback={<main data-page-bg="light" className="min-h-dvh" aria-busy="true" />}>
      <Guide params={params} />
    </Suspense>
  );
}

async function Guide({ params }: { params: PageProps<"/cam-nang/[slug]">["params"] }) {
  const { slug } = await params;
  const guide = await getGuide(slug);
  if (!guide) notFound();
  // Chosen related guides first, then the same topic, then the newest.
  const all = (await getGuides()).filter((g) => g.slug !== guide.slug);
  const related = [
    ...guide.relatedGuides,
    ...all.filter((g) => g.category.slug === guide.category.slug),
    ...all,
  ].filter((g, i, arr) => g.slug !== guide.slug && arr.findIndex((x) => x.slug === g.slug) === i).slice(0, 3);

  const meta = [
    formatCardDate(guide.publishedAt),
    guide.readingTime ? `${guide.readingTime} phút đọc` : "",
    guide.updatedAt ? `Cập nhật ${formatCardDate(guide.updatedAt)}` : "",
  ].filter(Boolean);

  return (
    <main data-page-bg="light" className="overflow-x-clip">
      <PageBanner
        image={guide.coverImage}
        breadcrumb={[{ label: guidePage.breadcrumb, href: routes.guides }, ...(guide.category.title ? [{ label: guide.category.title.toUpperCase() }] : [])]}
        flowers={false}
        marquee="none"
        overlayClassName="bg-[linear-gradient(315deg,rgb(0_0_0/0)_34%,rgb(0_0_0/0.6)_100%)] lg:bg-[linear-gradient(57deg,rgb(0_0_0/0.45)_24%,rgb(0_0_0/0)_83%)]"
        className="h-[500px] lg:h-[600px]"
        contentClassName="pt-[120px] lg:pt-[236px] [&>nav]:mb-2 lg:[&>nav]:mb-5"
      >
        <h1 className="max-w-[900px] font-display text-[32px]/[42px] text-white lg:text-[56px]/[68px]">
          <DisplayText>{guide.title}</DisplayText>
        </h1>
      </PageBanner>
      <EditorialArticle
        lead={guide.summary}
        meta={meta}
        author={guide.author}
        body={guide.body}
        tags={guide.tags}
        products={guide.relatedProducts}
        back={{ href: routes.guides, label: "Quay về Cẩm nang" }}
      />
      <RelatedRecipes items={guide.relatedRecipes.slice(0, 2)} />
      <RelatedContent eyebrow={guidePage.breadcrumb} title={guidePage.relatedTitle} items={related.map(guideCard)} all={{ href: routes.guides, label: "Xem tất cả" }} />
    </main>
  );
}
