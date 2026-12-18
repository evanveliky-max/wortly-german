import { defineConfig } from "@playwright/test";
import { existsSync } from "fs";

// Use the system Chrome when present (no browser download needed), else Playwright's own.
const systemChrome = "/usr/bin/google-chrome";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  workers: 1,
  fullyParallel: false,
  reporter: [["list"]],
  expect: { timeout: 10_000 },
  use: {
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    baseURL: "http://localhost:4173",
    locale: "en-US",
    viewport: { width: 393, height: 700 },
    isMobile: true,
    hasTouch: true,
    launchOptions: {
      executablePath: existsSync(systemChrome) ? systemChrome : undefined,
      args: ["--no-sandbox"],
    },
  },
  webServer: {
    command: "npm run build && npx vite preview --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
