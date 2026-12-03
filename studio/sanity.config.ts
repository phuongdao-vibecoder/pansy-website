import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import "./branding/studio.css";
import { PansyLogo } from "./branding/PansyLogo";
import { PansyNavbar } from "./branding/PansyNavbar";
import { pansyTheme } from "./branding/theme";
import { resolve } from "./presentation";
import { HIDDEN_TYPES, LOCKED_TYPES, schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";
const previewUrl = process.env.SANITY_STUDIO_PREVIEW_URL || "https://pansy-website.vercel.app";

export default defineConfig({
  name: "pansy",
  title: "Pansy website",
  projectId,
  dataset,
  // Branding (studio/branding): Pansy logo as the workspace icon, Soleil Farm logo, white top bar,
  // Structure column states, Nunito. Navigation only; the editor keeps Sanity's neutral theme.
  icon: PansyLogo,
  theme: pansyTheme,
  studio: { components: { navbar: PansyNavbar } },
  plugins: [
    structureTool({ structure }),
    // Draft preview: opens the website in Draft Mode (via /api/draft-mode/enable) next to the editor.
    presentationTool({
      resolve,
      previewUrl: {
        initial: previewUrl,
        previewMode: { enable: "/api/draft-mode/enable", disable: "/api/draft-mode/disable" },
      },
    }),
    visionTool({ defaultApiVersion: "2026-11-01" }),
  ],
  schema: {
    types: schemaTypes,
    // Products and site settings are fixed by the website design, and hidden types are out of
    // scope: no "Create new" for either.
    templates: (templates) =>
      templates.filter((t) => !LOCKED_TYPES.includes(t.schemaType) && !HIDDEN_TYPES.includes(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      LOCKED_TYPES.includes(schemaType)
        ? actions.filter((a) => !["delete", "duplicate", "unpublish"].includes(a.action ?? ""))
        : actions,
    newDocumentOptions: (items) =>
      items.filter((i) => !LOCKED_TYPES.includes(i.templateId) && !HIDDEN_TYPES.includes(i.templateId)),
  },
});
