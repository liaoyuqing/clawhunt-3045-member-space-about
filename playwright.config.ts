import { defineConfig } from "@playwright/test";
import { BASE_URL } from "./tests/e2e/host";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    headless: true,
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    trace: "off",
    video: "off",
    screenshot: "off",
  },
  webServer: {
    command: "npm run start",
    url: `${BASE_URL}/about`,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: "pipe",
    stderr: "pipe",
  },
});
