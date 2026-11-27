import { PortableText, type PortableTextComponents } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import type { RichText as RichTextValue } from "@/lib/cms/types";
import { cn } from "@/lib/cn";
import { toCmsImage, type SanityImageResult } from "@/lib/sanity/image";

/**
 * Renders Sanity rich text with the site's existing type scale (same sizes as the recipe body):
 * - "simple": paragraphs only (FAQ answers). Line breaks inside a paragraph are kept.
 * - "article": headings, lists, quotes, images with captions and tip/warning callouts
 *   (news and guide bodies).
 */
function SmartLink({ href, children }: { href?: string; children: React.ReactNode }) {
  if (!href) return <>{children}</>;
  const external = /^https?:\/\//.test(href);
  const className = "font-bold text-eyebrow underline underline-offset-2 hover:text-green-900";
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

const marks: PortableTextComponents["marks"] = {
  strong: ({ children }) => <strong className="font-extrabold">{children}</strong>,
  em: ({ children }) => <em>{children}</em>,
  link: ({ value, children }) => <SmartLink href={(value as { href?: string })?.href}>{children}</SmartLink>,
};

const simple: PortableTextComponents = {
  block: { normal: ({ children }) => <p className="whitespace-pre-line">{children}</p> },
  marks,
};

type BodyImage = SanityImageResult & { caption?: string };
type Callout = { tone?: "tip" | "warning"; text?: string };

const article: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="text-body whitespace-pre-line">{children}</p>,
    h2: ({ children }) => <h2 className="mt-6 text-h5 font-extrabold md:text-h4">{children}</h2>,
    h3: ({ children }) => <h3 className="mt-2 text-body-lg font-extrabold">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-brand pl-5 text-body-lg font-bold text-eyebrow">{children}</blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="flex list-disc flex-col gap-2 pl-6 text-body">{children}</ul>,
    number: ({ children }) => <ol className="flex list-decimal flex-col gap-2 pl-6 text-body">{children}</ol>,
  },
  marks,
  types: {
    bodyImage: ({ value }) => {
      const v = value as BodyImage;
      const image = toCmsImage(v);
      if (!image) return null;
      return (
        <figure className="flex flex-col gap-2">
          <Image src={image.src} width={image.width} height={image.height} alt={image.alt} sizes="(min-width: 768px) 744px, 100vw" className="w-full rounded-sm object-cover" />
          {v?.caption && <figcaption className="text-subtitle text-grey-700">{v.caption}</figcaption>}
        </figure>
      );
    },
    callout: ({ value }) => {
      const v = value as Callout;
      if (!v?.text) return null;
      const warning = v.tone === "warning";
      return (
        <aside className={cn("flex flex-col gap-1 rounded-sm px-5 py-4", warning ? "bg-sunorange-300" : "bg-green-200")}>
          <p className={cn("text-subtitle font-bold uppercase", warning ? "text-sunorange-800" : "text-eyebrow")}>
            {warning ? "Lưu ý" : "Mẹo"}
          </p>
          <p className="text-body whitespace-pre-line">{v.text}</p>
        </aside>
      );
    },
  },
};

export function RichText({ value, variant = "article", className }: { value: RichTextValue; variant?: "simple" | "article"; className?: string }) {
  if (!value?.length) return null;
  return (
    <div className={cn("flex flex-col", variant === "article" ? "gap-5" : "gap-[1lh]", className)}>
      <PortableText value={value} components={variant === "article" ? article : simple} />
    </div>
  );
}
