/**
 * One-time migration of the existing website content into Sanity.
 *
 *   npm run sanity:migrate              # dry run: prints what would be created, writes nothing
 *   npm run sanity:migrate -- --write   # creates the documents and uploads the images
 *
 * Needs, in .env.local (never committed): NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET
 * and SANITY_API_WRITE_TOKEN (an Editor token; delete it in sanity.io/manage afterwards).
 *
 * Safety:
 * - It copies exactly what the site shows today: the content is read through the same local
 *   adapter the website uses (src/lib/cms/local.ts), so the Vietnamese text is unchanged.
 * - Documents get fixed IDs and are created with createIfNotExists: a document that already
 *   exists in Sanity (e.g. edited by the team) is never overwritten. Running it twice is safe.
 * - Recipes without a designed body are created with an empty body (decision 2026-11-27).
 */
import { createReadStream, existsSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type SanityClient } from "@sanity/client";
import { faq } from "../../src/content/contact";
import { contactInfo, navProductOrder, socialLinks } from "../../src/content/site";
import {
  blocksFromText,
  getLocalProducts,
  getLocalRecipe,
  getLocalRecipeCategories,
  getLocalRecipes,
  localSettings,
} from "../../src/lib/cms/local";
import type { CmsImage, Row } from "../../src/lib/cms/types";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const WRITE = process.argv.includes("--write");
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;

if (!projectId) throw new Error("Set NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local");
if (WRITE && !token) throw new Error("Set SANITY_API_WRITE_TOKEN (Editor token) in .env.local to write");

const client: SanityClient = createClient({ projectId, dataset, apiVersion: "2026-11-01", token, useCdn: false });

let keyCounter = 0;
const key = () => `k${(keyCounter++).toString(36).padStart(4, "0")}`;

/* ---------- Images ---------- */

/** File path → asset id (exported for the local query test). */
export const uploaded = new Map<string, string>();

async function imageRef(image: CmsImage, alt: string) {
  const file = join("public", image.src);
  if (!existsSync(file)) throw new Error(`Image file not found: ${file}`);
  let ref = uploaded.get(file);
  if (!ref) {
    if (WRITE) {
      // Sanity de-duplicates identical files, so re-running does not create copies.
      const asset = await client.assets.upload("image", createReadStream(file), { filename: basename(file) });
      ref = asset._id;
    } else {
      // Placeholder in the same format as a real asset id ("image-<id>-<w>x<h>-<ext>").
      ref = `image-dryrun${uploaded.size.toString().padStart(4, "0")}-${image.width}x${image.height}-webp`;
    }
    uploaded.set(file, ref);
  }
  return { _type: "imageWithAlt", asset: { _type: "reference", _ref: ref }, alt };
}

const rows = (r: Row[]) => r.map((x) => ({ _type: "labelValue", _key: key(), label: x.label, value: x.value }));

/* ---------- Documents ---------- */

type Doc = { _id: string; _type: string; [field: string]: unknown };

export async function buildDocuments(): Promise<Doc[]> {
  const docs: Doc[] = [];

  docs.push({
    _id: "siteSettings",
    _type: "siteSettings",
    seoTitle: localSettings.seo.title,
    seoDescription: localSettings.seo.description,
    facebookUrl: socialLinks.find((s) => s.label === "Facebook")?.href,
    tiktokUrl: socialLinks.find((s) => s.label === "TikTok")?.href,
    email: contactInfo.email,
    phone: contactInfo.phone,
    hours: contactInfo.hours,
  });

  getLocalRecipeCategories().forEach((c, i) =>
    docs.push({ _id: `recipeCategory-${c.slug}`, _type: "recipeCategory", title: c.title, slug: { _type: "slug", current: c.slug }, order: i + 1 }),
  );

  const products = getLocalProducts();
  for (const [i, p] of products.entries()) {
    docs.push({
      _id: `product-${p.slug}`,
      _type: "product",
      title: p.name,
      slug: { _type: "slug", current: p.slug },
      tagline: p.tagline,
      isNew: p.isNew,
      listOrder: i + 1,
      navOrder: navProductOrder.indexOf(p.slug) + 1,
      description: p.description,
      sloganLine1: p.slogan[0],
      sloganLine2: p.slogan[1],
      infoTitleLine1: p.infoTitle[0],
      infoTitleLine2: p.infoTitle[1],
      infoParagraphs: p.infoParagraphs,
      specs: rows(p.specs),
      nutrition: rows(p.nutrition),
      comparison: rows(p.comparison),
      cardImage: await imageRef(p.cardImage, p.name),
      heroImage: await imageRef(p.heroImage, p.name),
      // Gallery photos are decorative on the site (empty alt), so they stay empty here too
      // ("galleryImage": the one image type whose alt text is optional).
      gallery: [
        { ...(await imageRef(p.gallery[0], p.gallery[0].alt)), _type: "galleryImage", _key: key() },
        { ...(await imageRef(p.gallery[1], p.gallery[1].alt)), _type: "galleryImage", _key: key() },
      ],
      crossSellImage: await imageRef(p.crossSellImage, p.name),
    });
  }

  for (const summary of getLocalRecipes()) {
    const r = getLocalRecipe(summary.slug)!;
    const body: Record<string, unknown> = {};
    // Only "Kem Dưa Lưới" has a body; the others stay empty for the Marketing team.
    if (r.heroImage) body.heroImage = await imageRef(r.heroImage, r.title);
    if (r.stats.ingredients !== undefined) body.ingredientCount = r.stats.ingredients;
    if (r.stats.minutes !== undefined) body.totalMinutes = r.stats.minutes;
    if (r.stats.servings !== undefined) body.servings = r.stats.servings;
    if (r.ingredientsTitle) body.ingredientsTitle = r.ingredientsTitle;
    if (r.ingredients.length) body.ingredients = r.ingredients;
    if (r.methodTitle) body.methodTitle = r.methodTitle;
    if (r.steps.length) {
      body.steps = [];
      for (const s of r.steps) {
        (body.steps as unknown[]).push({
          _type: "recipeStep",
          _key: key(),
          title: s.title,
          text: s.text,
          ...(s.image ? { image: await imageRef(s.image, s.title) } : {}),
        });
      }
    }
    if (r.tags.length) body.tags = r.tags;

    docs.push({
      _id: `recipe-${r.slug}`,
      _type: "recipe",
      title: r.title,
      slug: { _type: "slug", current: r.slug },
      category: { _type: "reference", _ref: `recipeCategory-${r.category.slug}` },
      coverImage: await imageRef(r.coverImage, r.title),
      publishedAt: r.publishedAt,
      ...(r.tagline ? { tagline: r.tagline } : {}),
      summary: r.summary,
      keyFacts: rows(r.facts),
      featured: r.featured,
      ...body,
    });
  }

  faq.items.forEach((item, i) =>
    docs.push({
      _id: `faq-${i + 1}`,
      _type: "faq",
      question: item.question,
      answer: blocksFromText(item.answer, `faq${i + 1}b`),
      order: i + 1,
    }),
  );

  return docs;
}

/* ---------- Run ---------- */

async function main() {
  console.log(`${WRITE ? "WRITE" : "DRY RUN"} → project ${projectId}, dataset "${dataset}"`);
  const docs = await buildDocuments();
  const ids = docs.map((d) => d._id);
  const existing = new Set<string>(
    token || !WRITE ? await client.fetch<string[]>(`*[_id in $ids]._id`, { ids }).catch(() => []) : [],
  );

  for (const d of docs) console.log(`${existing.has(d._id) ? "  skip (exists)" : "  create       "} ${d._type.padEnd(15)} ${d._id}`);
  console.log(`${docs.length} documents (${existing.size} already in Sanity), ${uploaded.size} images.`);

  if (!WRITE) {
    console.log("Nothing written. Run with --write to create the documents.");
    return;
  }
  const tx = client.transaction();
  for (const d of docs) tx.createIfNotExists(d);
  await tx.commit({ visibility: "async" });
  console.log("Done. Existing documents were left unchanged.");
}

// Run only when executed directly (tests may import buildDocuments).
if (import.meta.url === pathToFileURL(resolve(process.argv[1] ?? "")).href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
