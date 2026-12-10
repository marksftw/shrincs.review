import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the static site built from the fixture content tree (tests/fixtures/content)
// with a fixture API snapshot. See scripts/e2e-build.sh.
// E2E_PORT lets parallel worktrees run the suite at once.
const PORT = Number(process.env.E2E_PORT ?? 4329);
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30000,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, javaScriptEnabled: true },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-nojs", use: { ...devices["Desktop Chrome"], javaScriptEnabled: false }, testIgnore: /a11y\.spec\.ts/ }, // axe needs page scripts
  ],
  webServer: {
    command: `bash scripts/e2e-build.sh && bun scripts/serve-static.ts site/dist-e2e ${PORT}`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 180000,
  },
});
