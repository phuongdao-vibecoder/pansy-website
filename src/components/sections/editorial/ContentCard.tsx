import Image from "next/image";
import Link from "next/link";
import type { CmsImage } from "@/lib/cms/types";
import { cn } from "@/lib/cn";

/** Card data for News and Guide lists (plain values, so it can be passed to client components). */
export type ContentCardData = {
  href: string;
  image: CmsImage;
  eyebrow?: string;
  title: string;
  text?: string;
  /** Small lines under the text, e.g. the date and reading time. */
  meta: string[];
  featured?: boolean;
  /** Used by the topic filter on Cẩm nang. */
  filterKey?: string;
};

/**
 * Card for News and Guide lists: the Thực đơn recipe card (Figma "Frame 6284") with an excerpt
 * instead of the key facts. `featured`: the large desktop card (Figma "Frame 6772").
 * Not in Figma for these pages; reused as-is (decision 2026-11-27).
 */
export function ContentCard({ card, featured = false }: { card: ContentCardData; featured?: boolean }) {
  const photo = card.image;
  return (
    <article className={cn("group relative flex flex-col gap-6 lg:gap-4", featured && "lg:flex-row lg:items-start lg:gap-6")}>
      <Image
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt=""
        sizes={featured ? "(min-width: 1024px) 648px, 100vw" : "(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"}
        className={cn(
          "aspect-[335/221] w-full rounded-xs object-cover transition-transform duration-300 group-hover:scale-[1.02] lg:rounded-sm",
          featured ? "lg:aspect-[648/432] lg:w-[648px] lg:shrink-0 lg:rounded-md" : "lg:aspect-[360/245]",
        )}
      />
      <div className={cn("flex flex-col gap-2", featured && "lg:gap-3")}>
        {card.eyebrow && <p className="text-subtitle font-bold text-eyebrow uppercase">{card.eyebrow}</p>}
        <h3 className={cn("text-body-lg/[27.3px] font-extrabold", featured ? "lg:text-h4" : "lg:text-h5")}>
          <Link href={card.href} className="after:absolute after:inset-0 hover:underline">
            {card.title}
          </Link>
        </h3>
        {card.text && <p className="line-clamp-3 text-body">{card.text}</p>}
        {card.meta.length > 0 && <p className="text-subtitle">{card.meta.join(" · ")}</p>}
      </div>
    </article>
  );
}
