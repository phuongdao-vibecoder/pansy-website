import type { Metadata } from "next";
import { PageBanner } from "@/components/sections/PageBanner";
import { EditorialCollection } from "@/components/sections/editorial/EditorialCollection";
import { DisplayText } from "@/components/ui/DisplayText";
import { guidePage } from "@/content/editorial";
import { routes } from "@/content/site";
import { getGuideCategories, getGuides } from "@/lib/cms";
import { guideCard } from "@/lib/cms/cards";
import { cmsMetadata } from "@/lib/cms/metadata";

export const metadata: Metadata = cmsMetadata({ title: "Cẩm nang", path: routes.guides });

/**
 * Cẩm nang (Guide list). No Figma page: built from the Thực đơn banner, filter pills and card
 * list (decision 2026-11-27, see HANDOFF). Guides and topics come from Sanity.
 */
export default async function GuidesPage() {
  const [guides, categories] = await Promise.all([getGuides(), getGuideCategories()]);
  return (
    <main data-page-bg="light" className="overflow-x-clip">
      <PageBanner
        image="home/intro-farm-aerial"
        breadcrumb={[{ label: guidePage.breadcrumb }]}
        flowers={false}
        marquee="mobile-bottom"
        overlayClassName="bg-[linear-gradient(315deg,rgb(0_0_0/0)_34%,rgb(0_0_0/0.6)_100%)] lg:bg-[linear-gradient(57deg,rgb(0_0_0/0.45)_24%,rgb(0_0_0/0)_83%)]"
        className="h-[532px] lg:h-[600px]"
        contentClassName="pt-[120px] lg:pt-[181px] [&>nav]:mb-2 lg:[&>nav]:mb-5"
      >
        <h1 className="font-display text-[40px]/[52px] text-white lg:text-[80px]/[100px]">
          <DisplayText>{guidePage.title}</DisplayText>
        </h1>
      </PageBanner>
      <EditorialCollection
        heading={{ eyebrow: guidePage.eyebrow, title: guidePage.title }}
        intro={guidePage.intro}
        items={guides.map(guideCard)}
        filters={categories.map((c) => ({ key: c.slug, label: c.title }))}
        emptyText={guidePage.empty}
      />
    </main>
  );
}
