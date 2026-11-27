import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBanner } from "@/components/sections/PageBanner";
import { RecipeArticle } from "@/components/sections/recipe/RecipeArticle";
import { RelatedRecipes } from "@/components/sections/recipe/RelatedRecipes";
import { recipeEngagement } from "@/content/menu";
import { routes } from "@/content/site";
import { getRecipe, getSlugs } from "@/lib/cms";
import { cmsMetadata } from "@/lib/cms/metadata";
import { DisplayText } from "@/components/ui/DisplayText";

/** Published recipes are prerendered; recipes published later render on their first visit. */
export async function generateStaticParams() {
  const slugs = await getSlugs("recipe");
  // Cache Components needs at least one entry; the placeholder renders the 404 page.
  return slugs.length ? slugs.map(({ slug }) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({
  params,
}: PageProps<"/thuc-don/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) return { title: "Công thức" };
  return cmsMetadata({ title: recipe.title, description: recipe.summary, seo: recipe.seo, image: recipe.coverImage, path: routes.recipe(recipe.slug) });
}

/**
 * Công thức (Figma "Công thức - Desktop" 406:38414, mobile 406:38803).
 * Banner with breadcrumb → recipe body → "Khám phá công thức khác" → contact + footer.
 * Content comes from Sanity. Only "Kem Dưa Lưới" has a designed body; recipes with an empty
 * body show their summary instead (decision 2026-11-27).
 * `params` is read inside <Suspense> (Cache Components).
 */
export default function RecipePage({ params }: PageProps<"/thuc-don/[slug]">) {
  return (
    <Suspense fallback={<main data-page-bg="light" className="min-h-dvh" aria-busy="true" />}>
      <Recipe params={params} />
    </Suspense>
  );
}

async function Recipe({ params }: { params: PageProps<"/thuc-don/[slug]">["params"] }) {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) notFound();
  const category = recipe.category.title.toUpperCase();

  return (
    <main data-page-bg="light" className="overflow-x-clip">
      <PageBanner
        image={recipe.coverImage}
        breadcrumb={[{ label: "THỰC ĐƠN", href: routes.menu }, { label: category }]}
        flowers={false}
        marquee="none"
        desktopImagePosition="50% 53%"
        overlayClassName="bg-[linear-gradient(315deg,rgb(0_0_0/0)_34%,rgb(0_0_0/0.6)_100%)] lg:bg-[linear-gradient(57deg,rgb(0_0_0/0.2)_24%,rgb(0_0_0/0)_83%)]"
        className="h-[500px] lg:h-[600px]"
        contentClassName="pt-[120px] lg:pt-[236px] [&>nav]:mb-2 lg:[&>nav]:mb-5"
      >
        <h1 className="font-display text-[40px]/[52px] text-white lg:text-[81px]/[90px]"><DisplayText>{recipe.title}</DisplayText></h1>
      </PageBanner>
      <RecipeArticle recipe={recipe} engagement={recipeEngagement[recipe.slug]} />
      <RelatedRecipes items={recipe.related} />
    </main>
  );
}
