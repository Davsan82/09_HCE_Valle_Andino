import "dotenv/config";
import { chromium } from "@playwright/test";
import path from "node:path";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "./db.js";
import { credentials } from "./test-env.js";
const baseURL = process.env.CAPTURAS_BASE_URL || "http://localhost:5173";
const keys = process.env.CAPTURAS_CUENTAS_CSV
  ? Object.fromEntries(
      (await readFile(process.env.CAPTURAS_CUENTAS_CSV, "utf8"))
        .trim()
        .split(/\r?\n/)
        .slice(1)
        .map((s) => {
          const [id, , key] = s.split(",");
          return [id, key];
        }),
    )
  : await credentials();
const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" })
  .format(new Date())
  .replaceAll("-", "");
const out = process.env.CAPTURAS_OUTPUT_DIR
  ? resolve(process.env.CAPTURAS_OUTPUT_DIR)
  : resolve("artifacts/capturas", day);
const shots: Record<string, unknown>[] = [];
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
});
try {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  async function shot(name: string) {
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() =>
      Promise.all([...document.images].map((i) => i.decode())),
    );
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: path.join(out, name + ".png"),
      animations: "disabled",
    });
    console.log("Captura:", name);
    shots.push({
      archivo: name + ".png",
      url: page.url(),
      width: 3200,
      height: 1800,
      sha256: createHash("sha256")
        .update(await readFile(path.join(out, name + ".png")))
        .digest("hex"),
    });
  }
  async function login(id: string) {
    await context.clearCookies();
    await page.goto("/ingreso");
    await page.getByLabel("Usuario", { exact: true }).fill(id);
    await page.getByLabel("Contraseña", { exact: true }).fill(keys[id]);
    await page.getByRole("button", { name: "Ingresar", exact: true }).click();
    if (id !== "U060") {
      await page
        .getByRole("heading", { name: "Inicio", exact: true })
        .waitFor();
      await page.getByRole("status").waitFor({ state: "hidden" });
      if (await page.getByRole("alert").count())
        throw new Error("El panel no terminó de cargar correctamente");
    }
  }
  await page.goto("/ingreso");
  await page.getByRole("heading", { name: "Ingreso a la HCE" }).waitFor();
  await shot("01_ingreso");
  await login("DOC01");
  await shot("02_panel");
  await page.goto("/admision?q=P003433");
  await page.getByRole("link", { name: "Ver historia" }).waitFor();
  await shot("03_busqueda_P003433");
  await page.goto("/atenciones/A0015667");
  await page.getByText("32 min · A tiempo").waitFor();
  await shot("04_atencion_A0015667");
  await page.goto("/laboratorio?criticos=1");
  await page.getByRole("row").nth(1).waitFor();
  await shot("05_laboratorio_criticos");
  await page.goto("/bitacora?atencion=A0015667&origen=HISTORICO_2022_2025");
  await page.getByRole("row").filter({ hasText: "E00046999" }).waitFor();
  await shot("06_bitacora_A0015667");
  await page.goto("/fhir");
  await page.getByLabel("Recurso FHIR JSON").waitFor();
  await shot("07_FHIR_R0007171");
  await login("U051");
  await page.goto("/atenciones/A0015667");
  await page.getByRole("alert").waitFor();
  await shot("08_acceso_denegado_U051");
  await login("U060");
  await page.getByRole("alert").waitFor();
  await page.getByLabel("Contraseña", { exact: true }).fill("");
  await shot("09_ingreso_rechazado_U060");
  await login("DOC01");
  await page.goto("/farmacia");
  await page
    .getByRole("button", { name: "Dispensar", exact: true })
    .first()
    .waitFor();
  await shot("10_farmacia");
  await page.goto("/hospitalizacion");
  await page.locator(".bed.occupied").first().waitFor();
  await shot("11_hospitalizacion");
  await page.goto("/documentos?paciente=P003433");
  await page.getByRole("button", { name: "Descargar PDF" }).first().waitFor();
  await shot("12_documentos");
  await page.goto("/docente");
  await page.getByRole("button", { name: "Usar ADMISION" }).waitFor();
  await shot("13_panel_docente");
  await page.goto("/atenciones/A0015667?presentacion=1");
  await page.getByText("32 min · A tiempo").waitFor();
  await shot("14_modo_presentacion");
  await writeFile(
    path.join(out, "capturas.json"),
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        baseURL,
        viewport: { width: 1600, height: 900 },
        deviceScaleFactor: 2,
        capturas: shots,
      },
      null,
      2,
    ),
  );
  await context.close();
} finally {
  await browser.close();
}
