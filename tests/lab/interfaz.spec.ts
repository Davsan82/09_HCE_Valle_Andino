import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { resolve } from "../../scripts/db.js";
test("la banda roja identifica el laboratorio en el ingreso", async ({
  page,
}) => {
  await page.goto("/ingreso");
  const banner = page.getByText(
    "Entorno de laboratorio · controles desactivados para enseñanza",
    { exact: true },
  );
  await expect(banner).toBeVisible();
  await expect(page.getByText("Entorno seguro", { exact: true })).toHaveCount(
    0,
  );
  await expect(banner).toHaveCSS("background-color", "rgb(160, 0, 0)");
  await expect(page.getByLabel("Usuario", { exact: true })).toBeVisible();
});
test("L03: la cuenta de Admisión ve la atención únicamente en el laboratorio", async ({
  page,
}) => {
  const keys = JSON.parse(
    await readFile(resolve("../.hce-private/lab-cuentas.json"), "utf8"),
  );
  await page.goto("/ingreso");
  await page.getByLabel("Usuario", { exact: true }).fill("U051");
  await page.getByLabel("Contraseña", { exact: true }).fill(keys.U051);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Inicio", exact: true }),
  ).toBeVisible();
  await page.goto("/atenciones/A0015667");
  await expect(page.getByRole("heading", { name: /A0015667/ })).toBeVisible();
  await expect(
    page.getByText(
      "Entorno de laboratorio · controles desactivados para enseñanza",
      { exact: true },
    ),
  ).toBeVisible();
});
