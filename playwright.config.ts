import { defineConfig } from "@playwright/test";
// Needs the local stack (npm run stack:up) and a build (npm run build).
export default defineConfig({
  testDir: "tests/e2e", timeout: 25_000, expect: { timeout: 6_000 }, workers: 4, reporter: "line",
  use: { baseURL: "http://127.0.0.1:3100" },
  webServer: { command: "node node_modules/next/dist/bin/next start -p 3100", url: "http://127.0.0.1:3100", reuseExistingServer: false },
  projects: [
    // The whole path runs first and alone, because it changes shared settings.
    { name: "journey", testMatch: "journey.spec.ts", use: { viewport: { width: 390, height: 844 } } },
    ...([["phone", 390, 844], ["desktop", 1440, 900], ["tv", 1920, 1080]] as const).map(([name, width, height]) => ({ name, testMatch: "pages.spec.ts", dependencies: ["journey"], use: { viewport: { width, height } } })),
  ],
});
