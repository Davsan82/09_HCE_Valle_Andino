import { defineConfig } from "@playwright/test";
import { readFileSync } from "node:fs";
const cfg = JSON.parse(
  readFileSync(
    new URL("../.hce-private/lab-infra.json", import.meta.url),
    "utf8",
  ),
);
export default defineConfig({
  outputDir: "artifacts/playwright-lab",
  testDir: "tests/lab",
  testMatch: "*.spec.ts",
  workers: 1,
  timeout: 60000,
  reporter: [
    ["list"],
    ["json", { outputFile: "artifacts/aceptacion-lab-playwright.json" }],
  ],
  use: {
    baseURL: cfg.siteUrl,
    httpCredentials: { username: cfg.basicUser, password: cfg.basicPassword },
    viewport: { width: 1366, height: 768 },
    trace: "off",
    screenshot: "off",
    video: "off",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
  },
});
