"use client";

import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { ContentCard, type ContentCardData } from "./ContentCard";

/**
 * List of News or Guide cards, built like the Thực đơn collection: optional filter buttons
 * (same pills as the recipe filter), a large featured card on desktop, a 3-column grid and
 * "Xem thêm" for more. Not in Figma for these pages (decision 2026-11-27).
 */
const STEP = 9;

export function EditorialCollection({
  heading,
  intro,
  items,
  filters,
  emptyText,
}: {
  heading: { eyebrow: string; title: string };
  intro?: string;
  items: ContentCardData[];
  /** Topic filter (Cẩm nang); omitted for News. */
  filters?: { key: string; label: string }[];
  emptyText: string;
}) {
  const [filter, setFilter] = useState("all");
  const [shown, setShown] = useState(STEP);

  const tabs = filters?.length
    ? [{ key: "all", label: "Tất cả", count: items.length }, ...filters.map((f) => ({ ...f, count: items.filter((i) => i.filterKey === f.key).length }))]
    : [];
  const filtered = filter === "all" ? items : items.filter((i) => i.filterKey === filter);
  const featured = filtered.find((i) => i.featured) ?? filtered[0];
  const rest = filtered.filter((i) => i !== featured);

  return (
    <section aria-labelledby="collection-title" className="mt-[70px] lg:mt-[150px]">
      <Reveal className="container-site flex flex-col items-center gap-12 lg:gap-16">
        <div className="flex max-w-[575px] flex-col gap-5 text-center lg:gap-4">
          <p className="text-subtitle font-bold text-eyebrow">{heading.eyebrow}</p>
          <h2 id="collection-title" className="text-h4 font-extrabold text-brand lg:text-h2">
            {heading.title}
          </h2>
          {intro && <p className="text-body">{intro}</p>}
        </div>

        {tabs.length > 1 && (
          <div
            role="group"
            aria-label="Lọc theo chủ đề"
            className="-mx-[var(--gutter)] flex w-[calc(100%+2*var(--gutter))] gap-3 overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] lg:mx-0 lg:w-auto lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((t) => {
              const active = t.key === filter;
              return (
                <Button
                  key={t.key}
                  variant={active ? "green" : "white"}
                  size="md"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(t.key);
                    setShown(STEP);
                  }}
                  className={cn("max-lg:min-h-[34px] max-lg:px-4 max-lg:text-subtitle lg:px-5", !active && "border border-grey-300 max-lg:text-eyebrow")}
                >
                  {t.label} ({t.count})
                </Button>
              );
            })}
          </div>
        )}

        {!featured ? (
          <p role="status" className="text-center text-body">
            {emptyText}
          </p>
        ) : (
          <div className="flex w-full flex-col items-center gap-12 lg:gap-16">
            <div className="hidden w-full lg:block">
              <ContentCard card={featured} featured />
            </div>
            <ul className="grid w-full gap-12 md:grid-cols-2 md:gap-x-6 lg:grid-cols-3 lg:gap-y-12">
              {/* The featured card is part of the grid below 1024 px. */}
              <li className="lg:hidden">
                <ContentCard card={featured} />
              </li>
              {rest.slice(0, shown).map((c) => (
                <li key={c.href}>
                  <ContentCard card={c} />
                </li>
              ))}
            </ul>
            {rest.length > shown && (
              <Button variant="green" size="md" onClick={() => setShown((n) => n + STEP)}>
                Xem thêm
              </Button>
            )}
          </div>
        )}
      </Reveal>
    </section>
  );
}
