import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://pansy-website.sanity.studio (`npm run deploy`); change it if the name is taken.
  studioHost: "pansy-website",
  deployment: { autoUpdates: true },
});
