import { defineConfig } from "astro/config";

import { siteUrl } from "./src/project.ts";

export default defineConfig({
  site: siteUrl,
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  markdown: { syntaxHighlight: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
