import { defineConfig } from "@playwright/test";

// Tests run against a real build with a public address, the way it is deployed.
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  use: {
    baseURL: "http://localhost:4329",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command:
      "npx astro build --outDir test-results/site && node scripts/serve.mjs test-results/site 4329",
    url: "http://localhost:4329/",
    env: { SITE_URL: "https://site.test" },
    reuseExistingServer: false,
  },
});
