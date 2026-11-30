import { defineConfig } from "@playwright/test";
import base from "./playwright.config.js";
export default defineConfig({
  ...base,
  grep: /CU03|CU09/,
  reporter: [
    ["list"],
    ["json", { outputFile: "artifacts/aceptacion-fase5-playwright.json" }],
  ],
});
