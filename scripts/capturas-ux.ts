import "dotenv/config";
import pg from "pg";
import { randomBytes } from "node:crypto";
import { chromium, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "./db.js";
import { hashPassword } from "../server/passwords.js";
const origin = "https://hce-valle-andino.netlify.app";
const c = new pg.Client({
  connectionString: process.env.MIGRATION_DATABASE_URL,
});
await c.connect();
const id = "QAUX" + randomBytes(5).toString("hex").toUpperCase(),
  password = randomBytes(24).toString("base64url");
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
});
const output = resolve("docs/capturas/ux");
await mkdir(output, { recursive: true });
try {
  await c.query(
    "INSERT INTO hce_app.cuenta(usuario_id,login,password_hash,nombre_mostrado,rol_app,activa,debe_cambiar_clave,dataset_id) VALUES($1,$1,$2,'Docente de demostración','DOCENTE',true,false,'QA_CAPTURAS')",
    [id, await hashPassword(password)],
  );
  for (const [device, width, height] of [
    ["computadora", 1366, 900],
    ["celular", 390, 844],
  ] as const) {
    const context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(origin + "/ingreso");
    await expect(
      page.getByRole("heading", { name: "Ingreso a la HCE", exact: true }),
    ).toBeVisible();
    await page.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode())),
    );
    await page.screenshot({
      path: output + "/login-" + device + ".png",
      fullPage: true,
    });
    const response = await context.request.post(origin + "/api/auth/ingreso", {
      headers: { Origin: origin },
      data: { login: id, password },
    });
    if (!response.ok())
      throw new Error("No se pudo iniciar la sesión temporal de captura");
    await page.goto(origin + "/inicio");
    await expect(
      page.getByRole("heading", { name: "Inicio", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("status").filter({ hasText: /Cargando|Abriendo/ }),
    ).toHaveCount(0);
    await page.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode())),
    );
    await page.screenshot({
      path: output + "/inicio-" + device + ".png",
      fullPage: true,
    });
    await context.close();
    console.log("Capturas publicadas: " + device);
  }
  await writeFile(
    output + "/capturas.json",
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        sitio: origin,
        perfil: "DOCENTE temporal, eliminado después de capturar",
        computadora: { width: 1366, height: 900 },
        celular: { width: 390, height: 844 },
        fullPage: true,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await c.query(
    "DELETE FROM hce_app.sesion WHERE usuario_id=$1 OR docente_id=$1",
    [id],
  );
  await c.query("DELETE FROM hce_app.cuenta WHERE usuario_id=$1", [id]);
  await c.end();
}
