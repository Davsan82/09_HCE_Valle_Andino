import "dotenv/config";
import { chromium, expect } from "@playwright/test";
import pg from "pg";
import { randomBytes, createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { hashPassword } from "../server/passwords.js";
import { labConfig } from "../scripts/lab-infra.js";
const origin =
  process.env.CHECK_ORIGIN || "https://hce-valle-andino.netlify.app";
const c = new pg.Client({
  connectionString: origin.startsWith("http://localhost")
    ? process.env.VALIDATION_DATABASE_URL
    : process.env.MIGRATION_DATABASE_URL,
});
await c.connect();
const id = "QAMAT" + randomBytes(5).toString("hex"),
  pw = randomBytes(24).toString("base64url");
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
});
const checks = [];
try {
  await c.query(
    "INSERT INTO hce_app.cuenta(usuario_id,login,password_hash,nombre_mostrado,rol_app,activa,debe_cambiar_clave,dataset_id) VALUES($1,$1,$2,'Docente de demostración','DOCENTE',true,false,'QA_MATERIALES')",
    [id, await hashPassword(pw)],
  );
  for (const width of [320, 390, 1600]) {
    const ctx = await browser.newContext({
        baseURL: origin,
        viewport: { width, height: 900 },
      }),
      page = await ctx.newPage();
    expect(
      (
        await ctx.request.post("/api/auth/ingreso", {
          headers: { Origin: origin },
          data: { login: id, password: pw },
        })
      ).status(),
    ).toBe(200);
    for (const route of ["/ayuda", "/docente"]) {
      await page.goto(route);
      await expect(
        page.getByRole("heading", {
          name: "Caso U060 · Alcance del histórico",
        }),
      ).toBeVisible();
      await expect(page.getByText(/U060 registra 176/)).toContainText(
        "78 corresponden a atenciones de 2022–2024",
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      if (route === "/ayuda") {
        await expect(
          page.getByRole("heading", { name: "Unidad II", exact: true }),
        ).toBeVisible();
        for (const g of [
          "G1_Acceso_y_uso_de_la_HCE",
          "G2_Leer_un_recurso_FHIR",
          "G3_Taller_recorrido_y_matriz",
          "G4_Ingenieria_social",
          "G5_Ficha_laboratorio",
          "G6_Instrumento_seguridad",
          "G8_Plan_y_matriz_de_pruebas",
          "G9_Consulta_comentada_y_papel_de_trabajo",
          "G10_Ficha_de_trazabilidad",
          "G11_Verificar_lo_que_propone_la_IA",
        ]) {
          const href = "/guias/" + g + ".pdf";
          await expect(
            page.locator('a[href="' + href + '"]').first(),
          ).toBeVisible();
          const r = await ctx.request.get(href);
          expect(r.status()).toBe(200);
          const bytes = await r.body();
          expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
          expect(createHash("sha256").update(bytes).digest("hex")).toBe(
            createHash("sha256")
              .update(await readFile("web/public" + href))
              .digest("hex"),
          );
        }
      }
      checks.push({ width, route, estado: "APROBADO" });
    }
    await ctx.close();
  }
  const cfg = await labConfig();
  const r = await fetch(cfg.siteUrl + "/?cierre=" + Date.now(), {
    headers: {
      authorization:
        "Basic " +
        Buffer.from(cfg.basicUser + ":" + cfg.basicPassword).toString("base64"),
    },
  });
  expect(r.status).toBe(401);
  checks.push({ laboratorio: "pausado", estado: "APROBADO" });
  await writeFile(
    "artifacts/verificacion-materiales.json",
    JSON.stringify(
      { fecha: new Date().toISOString(), origin, checks },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(checks));
} finally {
  await browser.close();
  await c.query(
    "DELETE FROM hce_app.sesion WHERE usuario_id=$1 OR docente_id=$1",
    [id],
  );
  await c.query("DELETE FROM hce_app.cuenta WHERE usuario_id=$1", [id]);
  await c.end();
}
