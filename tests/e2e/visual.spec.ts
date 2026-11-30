import { test, expect } from "@playwright/test";
import { credentials } from "../../scripts/test-env.js";
for (const width of [320, 390, 768, 1024, 1366])
  test("UX responsive: módulos a " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ingreso");
    await expect(page.locator(".welcome-art")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    const keys = await credentials();
    await page.getByLabel("Usuario", { exact: true }).fill("DOC01");
    await page.getByLabel("Contraseña", { exact: true }).fill(keys.DOC01);
    await page.getByRole("button", { name: "Ingresar", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Inicio", exact: true }),
    ).toBeVisible();
    if (width <= 960) {
      const menu = page.locator('button[aria-controls="main-menu"]');
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await page.getByRole("link", { name: "Admisión y pacientes" }).click();
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
    for (const route of [
      "/inicio",
      "/admision?q=P003433",
      "/pacientes/P003433",
      "/atenciones/A0015667",
      "/laboratorio?criticos=1",
      "/farmacia",
      "/hospitalizacion",
      "/documentos",
      "/bitacora?atencion=A0015667",
      "/fhir",
      "/docente",
      "/usuarios",
      "/ayuda",
      "/clave",
    ]) {
      await page.goto(route);
      await expect(page.getByRole("status").filter({hasText:/Cargando|Abriendo/})).toHaveCount(0, { timeout: 30000 });
      await expect(page.getByRole("alert")).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        route + " desborda a " + width,
      ).toBe(true);
    }
    if (width === 390 || width === 1366) {
      await page.goto("/inicio");
      await expect(page.getByRole('heading',{name:'Inicio',exact:true})).toBeVisible();
      await expect(page.getByRole('status').filter({hasText:/Cargando|Abriendo/})).toHaveCount(0);
      await page.screenshot({
        path: "artifacts/ux-inicio-" + width + ".png",
        fullPage: true,
      });
      await page
        .getByRole("button", { name: "Cerrar sesión", exact: true })
        .click();
      await expect(
        page.getByRole("heading", { name: "Ingreso a la HCE", exact: true }),
      ).toBeVisible();
      await page.screenshot({
        path: "artifacts/ux-login-" + width + ".png",
        fullPage: true,
      });
    }
  });
