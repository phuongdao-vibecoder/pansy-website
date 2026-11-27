import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { TagList } from "@/components/sections/recipe/RecipeArticle";
import { Button } from "@/components/ui/Button";
import { RichText } from "@/components/ui/RichText";
import { routes } from "@/content/site";
import type { Author, LinkedProduct, RichText as RichTextValue } from "@/lib/cms/types";
import { ContentCard, type ContentCardData } from "./ContentCard";

/**
 * Body of a News or Guide page, in the recipe page's 744 px reading column and type scale
 * (Figma "Công thức" 406:38427): meta line → lead → rich text → product links → back link →
 * tags. Not in Figma for these pages (decision 2026-11-27).
 */
export function EditorialArticle({
  lead,
  meta,
  author,
  body,
  tags,
  products,
  back,
}: {
  lead?: string;
  meta: string[];
  author?: Author;
  body: RichTextValue;
  tags: string[];
  products: LinkedProduct[];
  back: { href: string; label: string };
}) {
  const metaLine = [...(author ? [author.role ? `${author.name}, ${author.role}` : author.name] : []), ...meta];
  return (
    <article className="container-narrow relative mt-[70px] flex flex-col gap-16 lg:mt-[150px]">
      <Reveal className="flex flex-col gap-6">
        {metaLine.length > 0 && <p className="text-subtitle font-bold text-eyebrow">{metaLine.join(" · ")}</p>}
        {lead && <p className="text-body-lg font-bold">{lead}</p>}
        <RichText value={body} />
      </Reveal>

      {products.length > 0 && (
        <div className="flex flex-col gap-4">
          <p className="text-subtitle font-bold text-eyebrow">SẢN PHẨM NHẮC ĐẾN</p>
          <ul className="flex flex-wrap gap-3">
            {products.map((p) => (
              <li key={p.slug}>
                <Button href={routes.product(p.slug)} variant="orange" size="sm">
                  {p.name}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-14">
        <div className="border-t border-ink pt-[18px]">
          <Link href={back.href} className="-my-1 inline-flex items-center gap-2 py-1 text-body font-bold hover:underline">
            {/* eslint-disable-next-line @next/next/no-img-element -- Figma vector */}
            <img loading="lazy" src="/svg/generated/recipe/arrow-back.svg" alt="" width={18} height={18} className="rotate-180" />
            {back.label}
          </Link>
        </div>
        {tags.length > 0 && <TagList tags={tags} />}
      </div>
    </article>
  );
}

/** "More articles" block: the related-recipes layout with up to three cards. */
export function RelatedContent({ eyebrow, title, items, all }: { eyebrow: string; title: string; items: ContentCardData[]; all: { href: string; label: string } }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="related-content-title" className="section-gap">
      <Reveal className="container-site flex flex-col items-center gap-12">
        <div className="flex flex-col gap-6 text-center">
          <p className="text-subtitle font-bold text-eyebrow">{eyebrow}</p>
          <h2 id="related-content-title" className="text-h4 font-extrabold lg:text-h2">
            {title}
          </h2>
        </div>
        <ul className="grid w-full gap-12 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
          {items.map((c) => (
            <li key={c.href}>
              <ContentCard card={c} />
            </li>
          ))}
        </ul>
        <Button href={all.href} variant="green" size="md">
          {all.label}
        </Button>
      </Reveal>
    </section>
  );
}
