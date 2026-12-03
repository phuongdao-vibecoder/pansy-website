# HANDOFF — Pansy Website Demo

> Last updated: **2026-11-27** (Phase 15: **Sanity CMS integration**). Earlier: 2026-11-11, Phases 7–14 (About, Thực đơn + Công thức, Liên hệ, QA, brand, responsive, display font, Nunito demo, final QA). Read this file first, then `CLAUDE.md` and `PROJECT_PLAN.md`.

## 0. TL;DR
- Frontend-only demo of the Pansy melon website, built from Figma `Pansy (Final)` (`g4PojEPpLpLAD76MMVJ3F1`).
- Stack: **Next.js 16.4.5 (App Router, Cache Components) + TypeScript + Tailwind CSS v4** + **Sanity CMS** (content only: products, recipes, news, guides, FAQ, site settings). Pages are prerendered and refreshed by a Sanity webhook; no database, auth or e-commerce.
- **Live:** https://pansy-website.vercel.app (Vercel, from GitHub `phuongdao-vibecoder/pansy-website`). **Studio:** hosted on Sanity (`studio/`), **deployed 2026-12-02** at https://pansy-website.sanity.studio (Sanity 6.26.0, auto-updates on, appId in `studio/sanity.cli.ts`).
- **Done:** setup, assets, global shell (header, footer, contact form), **Home** (approved by the user), **Sản phẩm** and the **product detail template** (SunOrange, SunYellow, SunHoney), **About (`/ve-pansy`)** (approved), **Thực đơn (`/thuc-don`) + Công thức (`/thuc-don/[slug]`)** (approved), **Liên hệ (`/lien-he`)** (approved), **Phase 10 QA** (tablet, accessibility, performance, animations). Every designed page is built and checked.
- **Final QA done (Phase 14, 2026-11-11):** all routes, links, widgets and forms checked; 15 pages × 8 widths clean; tsc, lint, build pass; 4 small fixes. Report: PROJECT_PLAN "Phase 14 notes" and §5a below.
- **Phase 15 (2026-11-27): Sanity CMS integrated** (see the "Sanity CMS" section below). Content migrated; **live on Vercel since 2026-12-02** (`main` = `7423bc9`, content and images from Sanity). Migration write token deleted 2026-12-02. **Next step:** the webhook and the checks in §7.
- Run it: `npm run dev` → http://localhost:3000 (token preview: `/design-system`).

> **Temporary UX/UI demo (2026-11-11): display headings are set in Nunito ExtraBold 800, not October Compressed H+L Heavy.** Done by pointing `--font-display` at Nunito in `src/app/globals.css` (plus a `.font-display { font-weight: 800 }` rule) and removing `october.variable` from `<html>` in `src/app/layout.tsx` and commenting out the October declaration in `src/app/fonts.ts` (2026-11-11, so the font file is not in the build at all). Because Nunito is wider, two desktop heroes were adjusted: home title 56/68 (was 72/90) and product title 84/96 (was 100/110) with the product slogan capped at 527 px; each change is marked "Nunito demo" in the code. Headings show **full Vietnamese with accents** in the demo (your decision 2026-11-11): `STRIP_ACCENTS = false` in `src/components/ui/DisplayText.tsx` (the unaccented rule and `toLatin()` are kept, just switched off). **To restore Heavy:** swap the two `--font-display` lines in `globals.css`, delete the `.font-display` weight rule, add `october.variable` back in `layout.tsx`, uncomment the October block (and its `localFont` import) in `fonts.ts`, set `STRIP_ACCENTS = true` in `DisplayText.tsx`, and undo the three "Nunito demo" size tweaks.

**Display font status (confirmed by Pansy 2026-11-11):**
- **Current display font:** October Compressed H+L Heavy (weight 850), file `src/app/fonts/OctoberCompressedHL-Heavy.woff2`. Implementation and the heading rule (`DisplayText`: unaccented Vietnamese on screen, full Vietnamese for screen readers) stay as they are.
- **Files match:** the supplied TTF and the site WOFF2 are the same font (all tables identical except checksum and the WOFF2 flag).
- **No OnlineWebFonts attribution:** kept out of the footer by Pansy's decision, because the specific licensing terms for this font remain unverified (the CC BY 4.0 notice is not shown to apply to a Typotheque font).
- **Public deployment pending:** no public deploy or distribution with this font until the licence (Typotheque web embedding / commercial use) is confirmed.

## Sanity CMS (Phase 15, 2026-11-27)
**Scope:** content management only (create, edit, publish, unpublish in Sanity Studio; the website shows it). No customer accounts, e-commerce or sales.

### How it works
```
Editor → Sanity Studio (hosted on Sanity, studio/) → Sanity Content Lake
                         │ publish / update / unpublish
                         ▼
          Sanity webhook (signed) → POST /api/revalidate  → revalidateTag(<document type>)
                                                               ▼
Visitor → Next.js page ("use cache", tagged by type) → fresh content on the next visit, no rebuild
Editor preview → Studio "Presentation" → /api/draft-mode/enable (one-time secret) → drafts shown, cache bypassed
```
- **Data layer:** `src/lib/cms/index.ts` (`getProducts`, `getRecipe`, `getArticles`, `getGuide`, `getFaq`, `getSiteSettings`, …). Pages and components only use these, never Sanity directly.
- **Cache:** `src/lib/sanity/fetch.ts` runs every query inside `"use cache"` with `cacheLife("max")` and tags = the document types it reads. The webhook revalidates the changed type with `expire: 0`, so the next visit gets the new content.
- **Fallback:** with no `NEXT_PUBLIC_SANITY_PROJECT_ID`, everything is read from `src/content` (`src/lib/cms/local.ts`), so the site looks exactly as before. **With the project ID set, Sanity is the only source:** migrate the content before adding the variable on Vercel.
- **Design stays in code:** page colours, generated illustrations and their label positions, certification block, retailer logos, TikTok video cards, home/About marketing copy. Products are locked to the 3 designed slugs (Studio cannot create or delete products).
- **Draft preview:** Studio → Presentation tab opens the site in Draft Mode next to the editor (drafts layered over published content, read with the Viewer token on the server). A dark bar "Đang xem bản nháp (chưa xuất bản)" with "Thoát xem bản nháp" shows only to the editor. The preview reloads when the editor saves; there are no click-to-edit overlays (Sanity "visual editing" can be added later).
- **Images:** uploaded to Sanity, served from `cdn.sanity.io` (crop/hotspot kept), optimised by `next/image` (`images.remotePatterns` in `next.config.ts`, limited to `/images/<project ID>/<dataset>/`, so other Sanity projects' images are refused). Every CMS image has required alt text, except the two decorative product gallery photos (`galleryImage`, alt optional and migrated empty, as on the site).
- **Studio branding (2026-12-03):** `studio/branding/` (wired in `studio/sanity.config.ts`): Pansy logo as the workspace icon (`PansyLogo.tsx`, same paths as `public/svg/brand/logo-header.svg`), Soleil Farm logo tile and white top bar with #F37427 active, hover and focus states (`PansyNavbar.tsx`, `studio.css`), Structure item states in the first two columns (selected section #F37427 with white text, selected document #FFF4E0 with an orange left bar, hover and arrow-key highlight #FFBC64, 2 px #252525 keyboard ring), Nunito (`theme.ts`, font files bundled from the website's Nunito). Styles target Sanity's `data-testid="studio-navbar"` and `ListPane`/`DocumentListPane` with `data-pane-index`, `PreviewCard` with `data-selected`/`data-pressed`/`data-hovered` markers; the hosted Studio auto-updates, so recheck the top bar and columns after a Sanity upgrade.
- **SEO:** each product, recipe, article and guide has optional SEO title, description, sharing image and "hide from search"; fallbacks are the title, summary/excerpt and cover. Site-wide defaults in Site settings. Added `metadataBase`, `sitemap.xml` and `robots.txt`. **The site stays `noindex`** until `NEXT_PUBLIC_ALLOW_INDEXING=true`.

### Content types (Studio)
Product · Recipe · Recipe category · News article · Guide · Guide topic · Author · FAQ · Site settings (single document). Field lists: `studio/schemaTypes/`. **Guide and Guide topic are hidden in Studio** (decision 2026-12-02: out of the CMS scope for now): not in the menu or "Create new" (`HIDDEN_TYPES` in `studio/schemaTypes/index.ts`), but their schemas, queries, data and the `/cam-nang` pages are kept; the site shows the Cẩm nang empty state until guides exist. To bring them back, remove them from `HIDDEN_TYPES` and re-add the two lines in `studio/structure.ts`. Recipe body fields (stats, ingredients, steps, tags) are **optional**: only "Kem Dưa Lưới" has one; Sinh tố dưa lưới, Salad Dưa Lưới and Kem Tuyết Dưa Lưới Bạc Hà migrate with an **empty body** (your decision). The recipe page then shows the recipe's own summary and key facts, never sample content. Reactions and comments are visitor activity, not CMS content: the Figma sample stays only on "Kem Dưa Lưới" (`recipeEngagement` in `src/content/menu.ts`); comments stay local (no backend).

### Deviations from Figma (your approval 2026-11-27)
- **Tin tức (`/tin-tuc`, `/tin-tuc/[slug]`) and Cẩm nang (`/cam-nang`, `/cam-nang/[slug]`) have no Figma pages.** Built only from existing parts: `PageBanner` (Thực đơn / Công thức banners and gradient), the Thực đơn filter pills and recipe-card style (`ContentCard`, `EditorialCollection`), the recipe page's 744 px reading column and type scale (`EditorialArticle`, `RichText`), `TagList`, `RelatedRecipes` and the "Khám phá công thức khác" layout for related items. Banner photos reuse `about/hero` (news) and `home/intro-farm-aerial` (guides).
- News title, eyebrow and intro come from the hidden Figma block "Tin tức" (About 2673:29876): "Chuyện nhà Pansy", "TIN TỨC MỚI NHẤT", "Từ một miếng cắn giòn ngọt…". **Guide wording has no Figma source:** "Cẩm nang Pansy" and the empty-state lines are placeholders for Marketing to confirm (`src/content/editorial.ts`); no intro text was invented.
- **Footer:** "Tin Tức" and "Cẩm Nang" added to the main link list (mobile list is now 2 × 3). The header is unchanged.
- **Thực đơn list:** real recipes replace the Figma placeholder grid (one sample recipe over nine photos, "1 2 3 4 … 15"). Tab counts are counted, the large card is the recipe marked "featured", pagination appears only past 9 cards, and an empty category shows "Chưa có công thức cho dịp này…". Related-recipe cards now show each recipe's own facts (before, every card showed the sample facts).

### Setup (manual steps for you; nothing secret goes into git)
1. **Project ID:** sanity.io/manage → "Pansy website" → copy the Project ID. Dataset: `production` (create it if missing) with visibility **public** (Sanity's default): the site reads published content without a token. Drafts are never readable without a token, even in a public dataset.
2. **Tokens** (sanity.io/manage → API → Tokens): a **Viewer** token → `SANITY_API_READ_TOKEN` (preview); an **Editor** token only for the one-time migration → `SANITY_API_WRITE_TOKEN` in `.env.local` (delete the token after the migration). **Done 2026-12-02:** the Editor token "Pansy Content Migration" was deleted in sanity.io/manage and removed from both `.env.local` files; it was never in Vercel or git. A future migration run needs a new Editor token, deleted again afterwards.
3. **Local env:** copy `.env.example` to `.env.local` and fill it in; copy `studio/.env.example` to `studio/.env.local` (project ID, dataset, preview URL).
4. **Migrate the current content:** `npm run sanity:migrate` (dry run: lists the 17 documents and 22 images), then `npm run sanity:migrate -- --write`. It never overwrites a document that already exists.
5. **Deploy Studio (done 2026-12-02):** `cd studio && npx sanity login && npm run deploy` (host `pansy-website` and `deployment.appId` in `studio/sanity.cli.ts`, so redeploys update the same Studio). Then invite the Marketing team in sanity.io/manage → Members.
6. **Vercel env vars** (Project → Settings → Environment Variables, Production + Preview): `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SANITY_STUDIO_URL`, `SANITY_API_READ_TOKEN`, `SANITY_REVALIDATE_SECRET` (a long random string, e.g. `openssl rand -hex 32`). Then redeploy. Do **not** add the write token to Vercel.
7. **Webhook** (sanity.io/manage → API → Webhooks → Create): URL `https://pansy-website.vercel.app/api/revalidate`, dataset `production`, trigger on **Create, Update, Delete**, filter `_type in ["product","recipe","recipeCategory","article","guide","guideCategory","author","faq","siteSettings"]`, projection `{_type, "slug": slug.current}`, HTTP method POST, **Secret** = the same `SANITY_REVALIDATE_SECRET`, drafts/versions **off**.
8. **CORS:** sanity.io/manage → API → CORS origins: the Studio URL is added by `sanity deploy`; add `http://localhost:3333` for local Studio work.
9. **Check:** publish a small change (e.g. an FAQ answer) and reload `/lien-he`; open a recipe in Studio's Presentation tab to see the draft preview.

### Risks / notes
- **Build cache can hold old content after a code deploy:** Next.js keeps `"use cache"` results in `.next/cache` between builds (seen in testing). If a deploy ever shows outdated CMS content, redeploy in Vercel with "Use existing Build Cache" unticked, or publish any document to trigger the webhook.
- Content published after a deploy is picked up on the next visit (new slugs render on first visit, then are cached).
- Preview needs the site to allow framing by the Studio (no `X-Frame-Options` is set today) and third-party cookies for the Draft Mode cookie inside the Studio iframe; if a browser blocks them, use "Open preview" in a new tab.
- `SANITY_API_HOST` (in `src/lib/sanity/client.ts`) is for local testing against a stand-in API only; leave it unset everywhere else.
- **Sanity outage:** a failed build keeps the previous Vercel deployment. If Sanity is unreachable when a page refreshes after a publish, the page shows the error screen "Đã có lỗi xảy ra" (HTTP 500, "Thử lại" / "Về trang chủ"; `src/app/error.tsx`, `src/app/global-error.tsx`, `ErrorView`) until Sanity is back. Tested 2026-12-02 against an unreachable API.
- Draft Mode redirects only go to same-site paths (`src/lib/safePath.ts`; rejects `//…`, `/\…`, full URLs).

## 1. Completed tasks
| Phase | Result |
|---|---|
| Analysis | Figma analysed via MCP, then the REST API. Docs written: `PROJECT_PLAN.md`, `DESIGN_SPEC.md`, `SITEMAP.md`, `ASSET_INVENTORY.md`, `COMPONENT_INVENTORY.md` |
| Decisions (user) | Home reference frame `2384:22325` · Next.js + Tailwind · user supplied the October font · Figma REST token · "Coming soon" pages for undesigned links · Vietnamese slugs · repeat sample recipe data · contact form shows the success popup |
| 1. Setup | Next.js project, design tokens in `globals.css`, fonts, route stubs, `/design-system` |
| 2. Assets | 135 original images → WebP (317 MB → ~10 MB), 61+ SVGs, typed index `src/content/images.ts`, `npm run images` |
| 3. Global shell | `SiteHeader` (dropdown and mobile menu), `SiteFooter` (melon shape), `ContactSection` + `ContactForm` + success dialog, `Marquee` |
| 4–5. Home | All sections built and checked at 1440/768/375; **approved by the user** |
| 6. Products | `/san-pham` and `/san-pham/[slug]` (3 products) built and checked at 1440/375 |
| 7. About | `/ve-pansy`: hero, giới thiệu, giá trị cốt lõi, orange box (map, stats, certifications), trải nghiệm, tầm nhìn + 10-step timeline + hoạt động sản xuất, where to buy, slogan band. Checked at 1440/1024/768/375; tsc, lint, build pass. **Approved** |
| 8. Menu + recipe | `/thuc-don` (tabs, featured card, grid, pagination, TikTok carousel, mobile "Xem thêm") and `/thuc-don/[slug]` (video cover, stats, ingredients, steps, reactions, tags, comments with local add, related). Checked at 1440/768/375. Also fixed the swapped carousel arrows site-wide. **Approved** |
| 9. Contact | `/lien-he`: yellow patterned block (title, form + success popup, photo collage, details) and the FAQ accordion in the `(contact)` footer slot. Checked at 1440/1024/768/375. **Approved** |
| 10. QA | Tablet cap (704 px content at 768–1023), testimonial text bug fixed, axe clean except contrast, mobile-menu focus handling, reduced-motion fixes (marquee, carousel), lazy decorative images, art-directed contact collage, svgo in `npm run images` (SVGs 3.2 → 2.4 MB). Lighthouse mobile performance 82–95, CLS 0. Details: PROJECT_PLAN "Phase 10 notes" |
| 12. Display font | Switched to October Compressed H+L Heavy with Latin spelling in display text (`DisplayText`, `src/lib/latin.ts`); fixed product-detail and About boxes overflowing at 1024–1299. Details: PROJECT_PLAN "Phase 12 notes" |
| 11. Brand + responsive | Official Facebook/TikTok links (new tab, `noopener noreferrer`; Instagram/Zalo removed), exact Figma brand colours restored on buttons and cards, OnlineWebFonts font download reviewed and rejected, overflow fixed at 1024–1299 and on phones (SunHoney label), ≥ 24 px tap targets, scan at 8+ widths. Details: PROJECT_PLAN "Phase 11 notes" |
| 14. Final QA | Full audit and QA before deployment. Fixed: form data in the URL when submitted before hydration (contact + comment forms), partner logos squashed at 320, home intro photo stretched 4.5 %, tap targets under 24 px (carousel dots, menu arrows, back link, mobile-menu links). Details: PROJECT_PLAN "Phase 14 notes" |
| 15. Sanity CMS | Schemas + hosted Studio project (`studio/`), cached data layer with local fallback, products/recipes/FAQ/settings from the CMS, new Tin tức and Cẩm nang list + detail pages, signed revalidation webhook, Draft Mode preview, SEO fields + sitemap/robots, migration script. Verified: tsc, lint, build; queries checked against the migrated documents; site checked in fallback mode and against a local stand-in API. Details: "Sanity CMS" section above and PROJECT_PLAN "Phase 15 notes" |
| Tooling | Figma → SVG converter (`scripts/figma/`), built because the Figma render API is rate-limited |

## 2. Files created or modified
**Docs:** `HANDOFF.md` (this file), `CLAUDE.md`, `PROJECT_PLAN.md`, `DESIGN_SPEC.md`, `SITEMAP.md`, `ASSET_INVENTORY.md`, `COMPONENT_INVENTORY.md`, `README.md`, `docs/figma-snapshots/*.png`
**Config:** `package.json` (+ `images` script, `svgo` dev dependency), `next.config.ts` (images: AVIF/WebP, qualities, localPatterns), `.gitignore` (+ `/_incoming/`), `.claude/launch.json` (dev server `pansy-dev`, production server `pansy-prod` on :3001), `tsconfig.json`, `eslint.config.mjs`, `AGENTS.md` (Next.js generated, keep)
**Scripts:** `scripts/optimize-images.mjs`, `scripts/rasterize-composites.mjs`, `scripts/image-map.json`, `scripts/figma/{figma2svg.py, gen_assets.py, figlib.py, jobs-*.json (incl. jobs-about.json), README.md}`; Python venv with Pillow in `.venv/` (git-ignored)
**App (`src/app`):** `layout.tsx`, `fonts.ts`, `fonts/OctoberCompressedHL-Heavy.woff2`, `globals.css`, `not-found.tsx`, `design-system/page.tsx`, `(site)/layout.tsx`, `(site)/page.tsx` (Home), `(site)/san-pham/page.tsx`, `(site)/san-pham/[slug]/page.tsx`, `(site)/ve-pansy/page.tsx` (About), `(site)/thuc-don/page.tsx`, `(site)/thuc-don/[slug]/page.tsx`, `(site)/trang-trai|he-thong-phan-phoi|diem-ban|tin-tuc|tin-tuc/[slug]/page.tsx` (Coming soon), `(contact)/layout.tsx`, `(contact)/lien-he/page.tsx`
**Components (`src/components`):** `icons.tsx`; `ui/{Button,Carousel,Marquee}.tsx`; `motion/Reveal.tsx`; `forms/ContactForm.tsx`; `layout/{SiteHeader,SiteFooter,ComingSoon}.tsx`; `sections/{ContactSection,FeatureTiles,Occasions,PageBanner,ProductLines,RecipeCarousel,Testimonials,WhereToBuy}.tsx`; `sections/home/{HomeHero,HomeIntro,SocialFeed}.tsx`; `sections/products/{Differences,GrowingProcess,ProductComparison,ProductShowcase,RetailerStrip}.tsx`; `sections/detail/{ProductDetailSections,SpecTabs}.tsx`; `sections/about/{AboutHero,AboutIntro (+CoreValues),RegionStrengths,Experiences,HistoryTimeline}.tsx`; `sections/menu/{RecipeCard,MenuCollection,VideoSection}.tsx`; `sections/recipe/{RecipeArticle,CommentSection,RelatedRecipes}.tsx`; `sections/contact/{ContactHero,FaqSection}.tsx`
**Content (`src/content`):** `site.ts`, `home.ts`, `products.ts`, `productDetails.ts`, `about.ts`, `menu.ts`, `contact.ts`, `recipes.ts`, `images.ts` (**generated**, do not edit)
**Lib:** `src/lib/cn.ts`, `src/lib/latin.ts`, `src/lib/blockNativeSubmit.ts` (no-op form action, Phase 14)
**Assets:** `public/images/**` (147 WebP), `public/svg/**` (101 SVG, incl. `svg/generated/`)
**Raw inputs (git-ignored, `_incoming/`):** `fonts/` (OTF + WOFF2), `figma-images/` (originals), `figma-svg/` (SVG exports + `generated/`), `figma-composites/` (2× renders), `figma-api/{file.json,geo.json}` (Figma REST dumps, 124 MB), `asset-manifest.json`

## 3. Architecture
```
src/app/
  layout.tsx              root: <html lang="vi">, fonts, metadata (noindex), "js" class script
  (site)/layout.tsx       SiteHeader + page + SiteFooter(ContactSection)
  (contact)/layout.tsx    SiteHeader + page + SiteFooter() (card slot left for the FAQ)
  (site)/…pages           Home, products, placeholders, Coming soon
src/components/
  ui/       Button (Figma Pansy-Button), Carousel (scroll-snap + flower arrows + dots), Marquee
  layout/   SiteHeader (client), SiteFooter (+ MelonTop, MelonSection, MelonBand), ComingSoon
  sections/ page sections; shared ones at the top level, page-specific in home/, products/, detail/
  motion/   Reveal (fade + slide up on scroll, IntersectionObserver)
src/content/  typed content (all text copied from Figma); images.ts = generated image index
```
Key patterns:
- **Images:** `<Image {...img("key")} …>` from `@/content/images`. SVGs are plain `<img src="/svg/…">`.
- **Orange melon backgrounds:** `MelonSection` (flows into the footer; the footer hides its own stem through a `body:has([data-melon-continues])` CSS rule) and `MelonBand` (closed shape with a curved bottom).
- **Tone props:** `Occasions`/`Testimonials` take `tone="orange"`; `RecipeCarousel` takes `tone="cream"`; `Occasions` also takes `heading` and `items` (reused for "Pansy tại điểm bán").
- **Dynamic routes:** `generateStaticParams` + read `params` **inside `<Suspense>`** (Cache Components "instant navigation" rule). The header must **not** use `usePathname` (that breaks prerendering).
- **Illustrations with text:** a generated picture plus live HTML labels positioned in % from Figma coordinates (`ProductShowcase`, `Differences`).

## 4. Confirmed design specs and assets (details in `DESIGN_SPEC.md`)
- **Grid:** desktop frame 1440, container **1128** (12 × 72, gutter 24), narrow column 744; mobile 375, content 343 (4 columns, 16 margin). Full-bleed backgrounds are drawn at 1920.
- **Section gap:** 200 desktop / 160 tablet / 120 mobile (`section-gap` utility).
- **Colors** (Tailwind tokens): `sunorange-*` (500 `#F37326` brand), `sunhoney-*` (500 `#F05D24`), `sunyellow-*` (500 `#ED4823`), `green-*` (500 `#00AB4E`, 700 `#00803B` eyebrow, 950 `#004D23` ink), `yellow-*` (500 `#F8EC23`), `grey-*`, `cream #FFEED7`, `sunorange-bg #FFF4E0`, `honey-card #FBB040`.
- **Type:** Nunito 600/700/800 (body and headings), October Compressed H+L Heavy 850 (display, WOFF2 in `src/app/fonts/`, shown in Latin spelling via `DisplayText`). Tokens: `text-display|h1…h5|ot-subheading|ot-title|ot-small|body-lg|body|subtitle|caption|footnote`.
- **Radius:** xs 8 · sm 16 · md 20 · lg 24 · xl 32 · full. **Shadows:** `shadow-hard-sm|md|lg` (hard offset, no blur).
- **Buttons:** Green/Orange/Yellow/White × sm 34 / md 38 / lg 48 (pill); Ghost/Outline small only.
- **Motion:** every section fades in and slides up on scroll (Figma note); timing 600 ms is our choice.
- **Assets:** see `ASSET_INVENTORY.md`. Three Figma images are designer placeholders (left out). The pink "ÆON" logo is left out.

## 5. Unresolved issues and risks
| # | Issue | Notes |
|---|---|---|
| 1 | **Figma image-render API rate-limited** until about **2026-11-14** (`Retry-After` 397,414 s from 2026-11-09) | Use `_incoming/figma-api/geo.json` + `scripts/figma/` to render art from vectors; it already contains the About, Thực đơn, Công thức and Liên hệ frames. MCP calls are also used up (20/month, View seat) |
| 2 | **Font license** | October Compressed L (Typotheque) is commercial. Confirm the web license before any public deploy; keep the repo private |
| 3 | Product pages were not compared against fresh Figma renders | Built from Figma data (positions, colors, text); worth a visual review by the user |
| 4 | Only Chrome tested (headless, via puppeteer-core and Lighthouse) | Safari 18.6 is installed (automation needs Develop → Allow Remote Automation + `safaridriver --enable`); Firefox and Edge are not installed; real phones untested. For phone screenshots use puppeteer `setViewport` (headless `--window-size` has a minimum width and gives false clipping at 320/375). The hidden pane paints no frames: for visual checks use headless Chrome screenshots with `--force-prefers-reduced-motion` (otherwise unrevealed sections come out blank) |
| 5 | Social section on mobile shows the 10-video grid image | Figma has a one-video carousel, but the thumbnails exist only as one flattened image |
| 6 | Instagram and Zalo removed (no URLs) | Icons and files deleted 2026-11-10; re-export from Figma if ever needed |
| 7 | Figma token stored in `~/.figma_token` | Delete it and revoke in Figma when the project no longer needs it |
| 8 | `scripts/figma/gen_assets.py` expects `<dir>/api/geo.json` | Small path quirk; see `scripts/figma/README.md` |
| 9 | Git | Repository on `main` (author "Pansy Team"), remote `origin` = GitHub `phuongdao-vibecoder/pansy-website`, deployed on Vercel (set up by you). `src/app/fonts/*.woff2` is git-ignored (font licence unconfirmed); restoring the font on a fresh clone needs the file from `_incoming/fonts/`. Ask before commits, remotes or pushes |
| 10 | Dev console shows a hydration warning in the browser pane | Caused by the pane changing `loading` attributes, not by app code (server HTML verified) |

## 5a. Deployment readiness (2026-11-11)
| Area | Status |
|---|---|
| Build | ✅ `npx tsc --noEmit`, `npm run lint`, `npm run build` pass; 24 routes prerendered (static / partial prerender); no backend, env vars or secrets needed |
| Links, images, forms, widgets | ✅ verified in Chrome (production build) |
| Responsive 320–1920 | ✅ automated scan in Chrome, no issues |
| Accessibility | ✅ axe clean except colour contrast (accepted brand-colour gap) |
| Other browsers / real devices | ⚠️ not tested (Safari, Firefox, Edge, iOS, Android, iPad) |
| Display font licence | ✅ **Resolved for the demo build (2026-11-11, your decision):** the October declaration in `src/app/fonts.ts` is commented out, so the production build no longer contains or serves the font (`.next/static/media` holds only Nunito; the old font URL returns 404). The WOFF2 and licence files stay in the repo / `_incoming/`. The Typotheque licence is still needed before restoring the font on a public site |
| Search engines | Site is `noindex` (demo) |
| Git / hosting | ✅ GitHub remote and Vercel deployment exist (set up by you). Phase 15 changes are **not committed or pushed** yet |

## 6. Pending tasks (in order)
1. **Display font (done, verified 2026-11-11):** October Compressed H+L Heavy. Web file `src/app/fonts/OctoberCompressedHL-Heavy.woff2` (WOFF2, 34 KB). Verified 2026-11-11 against the supplied TTF (`c020adb2187fcfabcfc64f60feee1d8e.ttf`, 159 KB): same family, style, version 1.0, weight 850, metrics, 439 glyph outlines and advance widths, kerning and every other table; the only differences are the checksum and the WOFF2 "lossless transform" flag, so no reconversion was needed. Originals (TTF, WOFF, WOFF2, EOT, SVG, `License.txt`) are kept unchanged in the Downloads folder and copied to `_incoming/fonts/October Compressed H+L Heavy (OnlineWebFonts)/`. **Heading text rule:** every text in this font goes through `<DisplayText>` (`src/components/ui/DisplayText.tsx`, `toLatin()` in `src/lib/latin.ts`): shown without diacritics ("Dưa lưới" → "Dua luoi"), with the original Vietnamese in an sr-only copy. Body text, buttons, navigation, SEO metadata, alt and accessibility text keep full Vietnamese spelling.
2. **Font licence and attribution** (user): **Licence (unconfirmed):** no supplied document grants commercial use or web embedding of this Typotheque font. Local demo only: do not deploy publicly or distribute the font until Typotheque confirms web rights (web licence for the domain and expected pageviews), or a free alternative is chosen. **Attribution:** the OnlineWebFonts credit line ("Fonts made from Web Fonts is licensed by CC BY 4.0") was **not added** to the footer. The rule was to add it only if CC BY 4.0 applies to this font, and the documents do not show that: the font itself states "Copyright (c) 2017 Typotheque.com All rights reserved" with a link to the Typotheque EULA, while the CC BY line is OnlineWebFonts' generic site notice (OnlineWebFonts is not the copyright holder, and its own notice says some fonts are trials that may need a commercial licence for embedding). Showing the line would state a licence the documents do not support. It can be added in minutes if Pansy decides otherwise.
3. **Manual browser/device checks:** Safari (macOS, iOS), Firefox, Edge, an Android phone, an iPad. Automated checks covered Chrome only.
4. Decided and done: exact Figma brand colours (known WCAG AA gap on white-on-orange/green), #FFF4E0 on About/Thực đơn/Công thức, `PagePlaceholder` deleted, social URLs set.

## 7. Exact next step
Sanity setup steps 1–6 are done (2026-12-02): content migrated, Studio deployed, Vercel env vars set, `feature/sanity` merged into `main` and live, migration token deleted. Left: step 7 (create the webhook), step 9 (publish test: webhook delivery 200, Presentation preview), and inviting the Marketing team as Editors. Nothing is committed or deployed without your approval.

Previous step (done): Phase 14 QA report reviewed, git set up.

Earlier note: Ask the user for the Typotheque web licence (the OnlineWebFonts credit stays out unless the licence terms are verified) and whether to automate Safari (they must enable Develop → Allow Remote Automation and run `safaridriver --enable`) or install Firefox for testing. Nothing else is blocked.
Re-run checks after changes: `npx tsc --noEmit && npm run lint && npm run build`; axe can be injected from `node_modules/axe-core/axe.min.js` (copy it to `public/_qa/` temporarily and delete it afterwards). Overflow/clipping scan: load each page in an iframe of the target width and compare element rects with the viewport (see Phase 10/11 notes).
