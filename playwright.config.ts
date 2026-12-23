import { defineConfig } from "@playwright/test";

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "node_modules/.cache/playwright",
  fullyParallel: true,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: "list",
  use: {
    baseURL,
    // Local runs use the installed Chrome, CI downloads Chromium. Without the
    // channel CI would take the cut-down headless shell instead of the browser.
    channel: process.env.CI ? "chromium" : "chrome",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run start",
    url: `${baseURL}/ru`,
    reuseExistingServer: !process.env.CI,
  },
});
