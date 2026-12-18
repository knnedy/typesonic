import { defineConfig } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 3,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Uses the installed Chrome, so there is no browser to download.
    channel: "chrome",
    trace: "retain-on-failure",
    // Only the offline tests run the service worker.
    serviceWorkers: "block",
  },
  webServer: {
    command: `pnpm build && pnpm start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
  },
});
