import "dotenv/config";
import {
  chromium,
  expect,
  type Page,
  type BrowserContext,
} from "@playwright/test";
import pg from "pg";
import { randomBytes, createHash } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { unzipSync } from "fflate";
import { labConfig } from "./lab-infra.js";
import { resolve } from "./db.js";
import { hashPassword } from "../server/passwords.js";
const cfg = await labConfig(),
  main = "https://hce-valle-andino.netlify.app",
  out = resolve("docs/capturas/s2");
await mkdir(out, { recursive: true });
const labKeys = JSON.parse(
  await readFile(resolve("../.hce-private/lab-cuentas.json"), "utf8"),
);
const dest = Object.fromEntries(
  (await readFile(resolve("../.hce-private/cuentas-destino.csv"), "utf8"))
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((s) => {
      const [id, , pw] = s.split(",");
      return [id, pw];
    }),
);
const id = "QAS2" + randomBytes(5).toString("hex").toUpperCase(),
  initial = randomBytes(24).toString("base64url");
const dbs = [
  new pg.Client({ connectionString: process.env.MIGRATION_DATABASE_URL }),
  new pg.Client({ connectionString: cfg.ownerUrl }),
];
await Promise.all(dbs.map((c) => c.connect()));
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
});
const shots: Record<string, unknown>[] = [],
  evidence: Record<string, unknown>[] = [];
async function stable(p: Page) {
  await expect(
    p.getByRole("status").filter({ hasText: /Cargando|Abriendo/ }),
  ).toHaveCount(0);
  await p.evaluate(() =>
    Promise.all([...document.images].map((i) => i.decode())),
  );
}
async function shot(p: Page, name: string) {
  await stable(p);
  await p
    .locator("input[type=password]")
    .evaluateAll((es) =>
      es.forEach((e) => ((e as HTMLInputElement).value = "")),
    );
  await p.evaluate(() => window.scrollTo(0, 0));
  const file = out + "/" + name + ".png";
  await p.screenshot({ path: file, animations: "disabled" });
  shots.push({
    archivo: name + ".png",
    url: p.url(),
    sha256: createHash("sha256")
      .update(await readFile(file))
      .digest("hex"),
  });
  console.log("Captura S2: " + name);
}
async function login(
  ctx: BrowserContext,
  origin: string,
  who: string,
  pw: string,
) {
  const r = await ctx.request.post(origin + "/api/auth/ingreso", {
    headers: { Origin: origin },
    data: { login: who, password: pw },
  });
  return r;
}
async function audit(p: Page, actor: string, action: string, result = "") {
  await p.goto("/bitacora");
  await p.getByLabel("Actor", { exact: true }).fill(actor);
  await p.getByLabel("Acción", { exact: true }).fill(action);
  if (result) await p.getByLabel("Resultado", { exact: true }).fill(result);
  await stable(p);
  await expect(
    p.getByRole("row").filter({ hasText: actor }).first(),
  ).toBeVisible();
}
try {
  for (const c of dbs)
    await c.query(
      "INSERT INTO hce_app.cuenta(usuario_id,login,password_hash,nombre_mostrado,rol_app,activa,debe_cambiar_clave,dataset_id) VALUES($1,$1,$2,'Docente de demostración','DOCENTE',true,false,'QA_CAPTURAS_S2')",
      [id, await hashPassword(initial)],
    );
  for (const [index, origin] of [main, cfg.siteUrl].entries()) {
    const laboratory = index === 1,
      label = laboratory ? "laboratorio" : "seguro";
    const ctx = await browser.newContext({
      baseURL: origin,
      viewport: { width: 1600, height: 900 },
      deviceScaleFactor: 2,
      ...(laboratory
        ? {
            httpCredentials: {
              username: cfg.basicUser,
              password: cfg.basicPassword,
            },
          }
        : {}),
    });
    const p = await ctx.newPage();
    expect((await login(ctx, origin, id, initial)).status()).toBe(200);
    // L01: una clave común; los campos se vacían antes de cualquier captura.
    await p.goto("/clave");
    await p.getByLabel("Contraseña actual", { exact: true }).fill(initial);
    const common = "password123456789";
    await p.getByLabel("Nueva contraseña", { exact: true }).fill(common);
    await p
      .getByRole("button", { name: "Guardar contraseña", exact: true })
      .click();
    if (laboratory)
      await expect(
        p.getByRole("heading", { name: "Inicio", exact: true }),
      ).toBeVisible();
    else await expect(p.getByRole("alert")).toBeVisible();
    await shot(p, "L01_" + label);
    await audit(p, id, "CAMBIO_CLAVE");
    await shot(p, "L01_" + label + "_bitacora");
    evidence.push({
      escenario: "L01",
      entorno: label,
      resultado: laboratory ? "EXITO" : "DENEGADO",
      prueba: "Clave común omitida de las capturas",
    });
    // L03: sesión real de demostración de Admisión.
    expect(
      (
        await ctx.request.post("/api/docente/perfil", {
          headers: { Origin: origin },
          data: { usuario_id: "U051" },
        })
      ).status(),
    ).toBe(200);
    await p.goto("/atenciones/A0015667");
    if (laboratory)
      await expect(
        p.getByRole("heading", { name: "Atención A0015667", exact: true }),
      ).toBeVisible();
    else await expect(p.getByRole("alert")).toBeVisible();
    await shot(p, "L03_" + label);
    if (!laboratory) await shot(p, "02_acceso_denegado_U051");
    expect(
      (
        await ctx.request.post("/api/docente/perfil", {
          headers: { Origin: origin },
          data: { usuario_id: id },
        })
      ).status(),
    ).toBe(200);
    await audit(p, "U051", laboratory ? "LECTURA" : "ACCESO_DENEGADO");
    await shot(p, "L03_" + label + "_bitacora");
    if (!laboratory) {
      await audit(p, "U051", "ACCESO_DENEGADO", "DENEGADO");
      await shot(p, "01_bitacora_denegados");
    }
    // L06: U060, cuenta del caso con baja histórica, sin cambiar su contraseña.
    await ctx.clearCookies();
    await p.goto("/ingreso");
    await p.getByLabel("Usuario", { exact: true }).fill("U060");
    await p
      .getByLabel("Contraseña", { exact: true })
      .fill(laboratory ? labKeys.U060 : dest.U060);
    await p.getByRole("button", { name: "Ingresar", exact: true }).click();
    if (laboratory) {
      await expect(
        p.getByRole("heading", { name: "Inicio", exact: true }),
      ).toBeVisible();
      await p.getByLabel("Motivo de consulta").selectOption("SOPORTE");
    } else await expect(p.getByRole("alert")).toBeVisible();
    await shot(p, "L06_" + label);
    if (!laboratory) await shot(p, "03_ingreso_rechazado_U060");
    expect(
      (await login(ctx, origin, id, laboratory ? common : initial)).status(),
    ).toBe(200);
    await audit(p, "U060", "LOGIN");
    await shot(p, "L06_" + label + "_bitacora");
    // L07: lectura observable y evidencia del LOGIN/lecturas, sin código ni tokens.
    const start = (await dbs[index].query("SELECT now() AS t")).rows[0].t;
    await p.goto("/laboratorio?criticos=1");
    await expect(p.getByRole("row").nth(1)).toBeVisible();
    await shot(p, "L07_" + label + "_resultados");
    const n = (
      await dbs[index].query(
        "SELECT count(*)::int AS n FROM hce_audit.evento WHERE actor_id=$1 AND accion='LECTURA' AND recurso_tipo='RESULTADO' AND ocurrido_en >= $2",
        [id, start],
      )
    ).rows[0].n;
    expect(n > 0).toBe(!laboratory);
    evidence.push({ escenario: "L07", entorno: label, lecturas_resultado: n });
    await audit(p, id, "LOGIN");
    await shot(p, "L07_" + label + "_login_bitacora");
    await audit(p, id, "LECTURA");
    await shot(p, "L07_" + label + "_lecturas_bitacora");
    if (!laboratory) {
      await p.goto("/bitacora?atencion=A0015667&origen=HISTORICO_2022_2025");
      await expect(
        p.getByRole("row").filter({ hasText: "E00046999" }),
      ).toBeVisible();
      const downloaded = p.waitForEvent("download");
      await p
        .getByRole("button", { name: "Exportar CSV y SHA-256", exact: true })
        .click();
      await (await downloaded).saveAs(out + "/04_exportacion.zip");
      const files = unzipSync(await readFile(out + "/04_exportacion.zip"));
      for (const [name, bytes] of Object.entries(files))
        await writeFile(out + "/" + name, bytes);
      const csv = Object.keys(files).find((n) => n.endsWith(".csv"))!,
        sum = Object.keys(files).find((n) => n.endsWith(".sha256"))!;
      expect(
        new TextDecoder()
          .decode(files[sum])
          .startsWith(createHash("sha256").update(files[csv]).digest("hex")),
      ).toBe(true);
      await audit(p, id, "EXPORTACION");
      await shot(p, "04_evento_exportacion");
      evidence.push({ exportacion: csv, sha256: sum, integridad: true });
    }
    await ctx.close();
  }
  await writeFile(
    out + "/capturas.json",
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        ventanaClase: true,
        viewport: { width: 1600, height: 900 },
        deviceScaleFactor: 2,
        capturas: shots,
        evidence,
        sinCapturas: ["L02", "L04", "L05"],
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  for (const c of dbs) {
    await c.query(
      "DELETE FROM hce_app.sesion WHERE usuario_id=$1 OR docente_id=$1",
      [id],
    );
    await c.query("DELETE FROM hce_app.cuenta WHERE usuario_id=$1", [id]);
    await c.end();
  }
}
