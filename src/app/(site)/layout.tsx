import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getProductNav } from "@/lib/cms";
import { ContactSection } from "@/components/sections/ContactSection";

/** Standard page shell: header, page content, footer with the contact form. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const productLinks = await getProductNav();
  return (
    <>
      <SiteHeader productLinks={productLinks} />
      {children}
      <SiteFooter>
        <ContactSection />
      </SiteFooter>
    </>
  );
}
