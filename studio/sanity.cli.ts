import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://pansy-website.sanity.studio (`npm run deploy`), first deployed 2026-12-02.
  studioHost: "pansy-website",
  // appId: the hosted Studio created by the first deploy, so later deploys update the same Studio.
  deployment: { appId: "ma1nrlgfkbwgg2dw7g5x9azq", autoUpdates: true },
});
