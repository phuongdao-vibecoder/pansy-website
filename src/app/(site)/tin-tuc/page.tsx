import type { Metadata } from "next";
import { PageBanner } from "@/components/sections/PageBanner";
import { EditorialCollection } from "@/components/sections/editorial/EditorialCollection";
import { DisplayText } from "@/components/ui/DisplayText";
import { newsPage } from "@/content/editorial";
import { routes } from "@/content/site";
import { getArticles } from "@/lib/cms";
import { articleCard } from "@/lib/cms/cards";
import { cmsMetadata } from "@/lib/cms/metadata";

export const metadata: Metadata = cmsMetadata({ title: "Tin tức", description: newsPage.intro, path: routes.news });

/**
 * Tin tức (News list). No Figma page: built from the Thực đơn banner and card list
 * (decision 2026-11-27, see HANDOFF). Articles come from Sanity.
 */
export default async function NewsPage() {
  const articles = await getArticles();
  return (
    <main data-page-bg="light" className="overflow-x-clip">
      <PageBanner
        image="about/hero"
        breadcrumb={[{ label: newsPage.breadcrumb }]}
        flowers={false}
        marquee="mobile-bottom"
        overlayClassName="bg-[linear-gradient(315deg,rgb(0_0_0/0)_34%,rgb(0_0_0/0.6)_100%)] lg:bg-[linear-gradient(57deg,rgb(0_0_0/0.45)_24%,rgb(0_0_0/0)_83%)]"
        className="h-[532px] lg:h-[600px]"
        contentClassName="pt-[120px] lg:pt-[181px] [&>nav]:mb-2 lg:[&>nav]:mb-5"
      >
        <h1 className="font-display text-[40px]/[52px] text-white lg:text-[80px]/[100px]">
          <DisplayText>{newsPage.title}</DisplayText>
        </h1>
      </PageBanner>
      <EditorialCollection
        heading={{ eyebrow: newsPage.eyebrow, title: newsPage.title }}
        intro={newsPage.intro}
        items={articles.map(articleCard)}
        emptyText={newsPage.empty}
      />
    </main>
  );
}
