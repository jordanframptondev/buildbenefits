import { defineConfig, devices } from "@playwright/test";

const PORT = 4190;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  reporter: "list",
  // Uses the installed Google Chrome, so no browser download is needed.
  use: { ...devices["Desktop Chrome"], channel: "chrome", baseURL: `http://localhost:${PORT}` },
  // Tests run against the production build.
  webServer: {
    command: `npm run build && npm start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    env: { NEXT_PUBLIC_SITE_URL: "https://site.example" }, // Expected by tests/search.spec.ts.
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
