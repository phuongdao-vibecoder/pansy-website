import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getFaq, getProductNav } from "@/lib/cms";
import { FaqSection } from "@/components/sections/contact/FaqSection";

/**
 * Contact page shell. The page already has its own form, so the footer slot
 * holds the FAQ card instead (Figma Contact-desktop 406:17957).
 */
export default async function ContactLayout({ children }: LayoutProps<"/">) {
  const [productLinks, faqItems] = await Promise.all([getProductNav(), getFaq()]);
  return (
    <>
      <SiteHeader productLinks={productLinks} />
      {children}
      <SiteFooter>
        <FaqSection items={faqItems} />
      </SiteFooter>
    </>
  );
}
