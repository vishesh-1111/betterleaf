import { defineConfig, devices } from "@playwright/test";

/**
 * E2E tests run against the real stack: the Next dev server (started below if
 * it isn't already up) and the Django backend + Celery worker, which must be
 * running already (`just up` from the repo root).
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 150_000,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
