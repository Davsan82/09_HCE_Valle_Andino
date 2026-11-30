import { defineConfig } from "@playwright/test";
import { configureValidation } from "./scripts/test-env.js";
configureValidation();
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  expect: { timeout: 15000 },
  outputDir: "artifacts/playwright",
  reporter: [
    ["list"],
    ["json", { outputFile: "artifacts/aceptacion-fase3-playwright.json" }],
  ],
  use: {
    baseURL: "http://localhost:5173",
    viewport: { width: 1366, height: 768 },
    trace: "off",
    screenshot: "off",
    video: "off",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH },
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 60000,
  },
});
