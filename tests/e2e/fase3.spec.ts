import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { unzipSync, strFromU8 } from "fflate";
import pg from "pg";
import { credentials } from "../../scripts/test-env.js";
import { resolve } from "../../scripts/db.js";
let keys: Record<string, string>;
let db: pg.Client;
test.beforeAll(async () => {
  keys = await credentials();
  db = new pg.Client({ connectionString: process.env.VALIDATION_DATABASE_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db.end();
});
const headers = { Origin: "http://localhost:5173" };
async function login(request: APIRequestContext, id = "DOC01") {
  const r = await request.post("/api/auth/ingreso", {
    headers,
    data: { login: id, password: keys[id] },
  });
  expect(r.status()).toBe(200);
  return r;
}
async function browserLogin(page: Page, id = "DOC01") {
  await page.goto("/ingreso");
  await page.getByLabel("Usuario", { exact: true }).fill(id);
  await page.getByLabel("Contraseña", { exact: true }).fill(keys[id]);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Inicio", exact: true }),
  ).toBeVisible();
}
test("CU02 · paciente de demostración muestra medicación, hospitalización y documento", async ({
  page,
}) => {
  await browserLogin(page);
  await page.goto("/pacientes/P003433");
  await page.getByRole("button", { name: "Medicación", exact: true }).click();
  await expect(
    page.getByRole("columnheader", { name: "Medicamento", exact: true }),
  ).toBeVisible();
  await expect(page.locator("tbody tr").first()).toBeVisible();
  await page
    .getByRole("button", { name: "Hospitalización", exact: true })
    .click();
  await expect(page.getByText("HOSP-001", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Documentos", exact: true }).click();
  const row = page.getByRole("row").filter({ hasText: "A0015667.pdf" });
  await expect(row).toBeVisible();
  const pending = page.waitForEvent("download");
  await row.getByRole("button", { name: "Descargar PDF" }).click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe("A0015667.pdf");
  const bytes = await readFile((await file.path())!);
  expect(bytes.subarray(0, 4).toString()).toBe("%PDF");
  const {
    rows: [document],
  } = await db.query(
    "SELECT sha256 FROM hce_app.documento WHERE atencion_id='A0015667'",
  );
  expect(createHash("sha256").update(bytes).digest("hex")).toBe(
    document.sha256,
  );
});
test("farmacia dispensa una sola vez y conserva la semilla", async ({
  request,
}) => {
  await login(request, "U027");
  const {
    rows: [p],
  } = await db.query(
    `SELECT p.prescripcion_id FROM hce_app.prescripcion p WHERE p.estado='PRESCRITA' AND NOT EXISTS(SELECT 1 FROM hce_app.dispensacion d WHERE d.prescripcion_id=p.prescripcion_id AND d.reiniciada_en IS NULL) ORDER BY p.prescripcion_id LIMIT 1`,
  );
  const url = `/api/farmacia/${p.prescripcion_id}/dispensar`;
  expect((await request.post(url, { headers, data: {} })).status()).toBe(200);
  expect((await request.post(url, { headers, data: {} })).status()).toBe(409);
  expect(
    (
      await db.query(
        "SELECT estado FROM hce_app.prescripcion WHERE prescripcion_id=$1",
        [p.prescripcion_id],
      )
    ).rows[0].estado,
  ).toBe("PRESCRITA");
  const event = (
    await db.query(
      "SELECT * FROM hce_audit.evento WHERE recurso_id=$1 AND accion='MODIFICACION' ORDER BY ocurrido_en DESC LIMIT 1",
      [p.prescripcion_id],
    )
  ).rows[0];
  expect(event.paciente_id).toBeTruthy();
  expect(event.atencion_id).toBeTruthy();
});
test("hospitalización ofrece 40 camas y ocho ingresos activos al corte", async ({
  page,
}) => {
  await browserLogin(page);
  await page.goto("/hospitalizacion");
  await expect(page.locator(".bed")).toHaveCount(40);
  await expect(page.locator(".bed.occupied")).toHaveCount(8);
  await expect(
    page.getByText("8 ingresos activos", { exact: false }),
  ).toBeVisible();
});
test("CU09 · descarga filtrada contiene CSV y SHA-256 exacto y genera exportación", async ({
  page,
}) => {
  await browserLogin(page, "U050");
  await page.goto("/bitacora?atencion=A0015667&origen=HISTORICO_2022_2025");
  const wait = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exportar CSV y SHA-256" }).click();
  const download = await wait;
  const zip = unzipSync(await readFile((await download.path())!));
  const name = Object.keys(zip).find((n) => n.endsWith(".csv"))!;
  const csv = zip[name];
  expect(strFromU8(zip[name + ".sha256"])).toBe(
    createHash("sha256").update(csv).digest("hex") + "  " + name + "\n",
  );
  const text = strFromU8(csv);
  for (const id of ["E00046999", "E00047000", "E00047001"])
    expect(text).toContain(id);
  expect(text).not.toContain("A0015230");
  expect(
    (
      await db.query(
        "SELECT count(*)::int n FROM hce_audit.evento WHERE actor_id='U050' AND accion='EXPORTACION'",
      )
    ).rows[0].n,
  ).toBeGreaterThan(0);
});
test("permisos de fase 3 se comprueban en servidor para todos los recursos", async ({
  request,
}) => {
  await login(request, "U051");
  for (const path of [
    "/api/farmacia",
    "/api/hospitalizacion",
    "/api/documentos",
    "/api/docente",
    "/api/usuarios",
  ])
    expect((await request.get(path)).status()).toBe(403);
  await login(request, "EST01");
  expect(
    (
      await request.post("/api/bitacora/exportaciones", { headers, data: {} })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/docente/perfil", {
        headers,
        data: { usuario_id: "DOC01" },
      })
    ).status(),
  ).toBe(403);
  expect((await request.get("/api/documentos")).status()).toBe(200);
});
test("documentos privados rechazan firma alterada, sesión ajena y enlace vencido", async ({
  request,
}) => {
  await login(request);
  const signed = await request.get("/api/documentos/DOC-A0015667/enlace");
  expect(signed.status()).toBe(200);
  const { url } = await signed.json();
  const altered = new URL(url, "http://localhost:5173");
  altered.searchParams.set("firma", "0".repeat(64));
  expect((await request.get(altered.pathname + altered.search)).status()).toBe(
    403,
  );
  altered.searchParams.set("expira", "1");
  expect((await request.get(altered.pathname + altered.search)).status()).toBe(
    403,
  );
  await login(request, "EST01");
  expect((await request.get(url)).status()).toBe(403);
});
test("panel docente cambia a Admisión, conserva responsable y permite volver sin elevar el perfil", async ({
  page,
}) => {
  await browserLogin(page);
  await page.goto("/docente");
  await page
    .getByRole("button", { name: "Usar ADMISION", exact: true })
    .click();
  await expect(
    page.getByText("Demostración de perfil", { exact: false }),
  ).toBeVisible();
  await page.goto("/atenciones/A0015667");
  await expect(page.getByRole("alert")).toContainText("No tiene permiso");
  expect((await page.request.get("/api/docente")).status()).toBe(403);
  expect(
    (
      await page.request.post("/api/auth/clave", {
        headers,
        data: { actual: "no", nueva: "no" },
      })
    ).status(),
  ).toBe(403);
  await page
    .getByRole("button", { name: "Volver a mi perfil docente" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Panel docente", exact: true }),
  ).toBeVisible();
  const { rows } = await db.query(
    "SELECT docente_id FROM hce_audit.evento WHERE recurso_tipo='CUENTA' AND accion='MODIFICACION' AND motivo LIKE 'Cambio de perfil:%' ORDER BY ocurrido_en DESC LIMIT 2",
  );
  expect(rows).toHaveLength(2);
  expect(rows.every((r) => r.docente_id === "DOC01")).toBe(true);
  const denied = (
    await db.query(
      "SELECT docente_id FROM hce_audit.evento WHERE actor_id='U051' AND atencion_id='A0015667' AND resultado='DENEGADO' ORDER BY ocurrido_en DESC LIMIT 1",
    )
  ).rows[0];
  expect(denied.docente_id).toBe("DOC01");
});
test("C03 · presentación aumenta letra 15 %, oculta menú, fija banner y conserva permisos", async ({
  page,
}) => {
  await browserLogin(page);
  await page.goto("/atenciones/A0015667");
  await expect(
    page.getByRole("heading", { name: "Atención A0015667" }),
  ).toBeVisible();
  const size = await page
    .locator("h1")
    .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await page
    .getByRole("button", { name: "Modo presentación", exact: true })
    .click();
  await expect(page.locator("aside")).toBeHidden();
  expect(
    await page
      .locator("h1")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize)),
  ).toBeCloseTo(size * 1.15, 1);
  expect(
    await page
      .locator("header")
      .evaluate((el) => getComputedStyle(el).position),
  ).toBe("sticky");
  await page
    .getByRole("link", { name: "Historia del paciente", exact: false })
    .click();
  await expect(page).toHaveURL(/presentacion=1/);
  await login(page.request, "U051");
  expect(
    (
      await page.request.get("/api/atenciones/A0015667?presentacion=1")
    ).status(),
  ).toBe(403);
});
test("solo el docente gestiona cuentas; no puede reactivar cesadas ni bloquear un superadministrador", async ({
  request,
}) => {
  await login(request);
  expect(
    (
      await request.post("/api/docente/cuentas/U060/estado", {
        headers,
        data: { activa: true },
      })
    ).status(),
  ).toBe(409);
  expect(
    (
      await request.post("/api/docente/cuentas/SUP01/estado", {
        headers,
        data: { activa: false },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await request.post("/api/docente/cuentas/EST38/estado", {
        headers,
        data: { activa: false },
      })
    ).status(),
  ).toBe(200);
  expect(
    (
      await db.query(
        "SELECT activa FROM hce_app.cuenta WHERE usuario_id='EST38'",
      )
    ).rows[0].activa,
  ).toBe(false);
  expect(
    (
      await request.post("/api/docente/cuentas/EST38/estado", {
        headers,
        data: { activa: true },
      })
    ).status(),
  ).toBe(200);
});
test("padrón y superadministrador: correo2, nombres, claves iniciales y permisos", async ({
  request,
}) => {
  const privateDir = resolve("../.hce-private");
  const source = JSON.parse(
    await readFile(privateDir + "/alumnos_25MGHAM001.json", "utf8"),
  );
  const passwords = JSON.parse(
    await readFile(privateDir + "/credenciales_25MGHAM001.json", "utf8"),
  );
  const { rows } = await db.query(
    "SELECT usuario_id,login,nombre_mostrado,rol_app,activa,correo,codigo_alumno FROM hce_app.cuenta WHERE dataset_id='COHORTE_25MGHAM001'",
  );
  expect(rows).toHaveLength(source.alumnos.length + 1);
  for (const student of source.alumnos) {
    const u = rows.find((u) => u.codigo_alumno === student.codigo);
    expect(u.nombre_mostrado).toBe(student.nombre);
    expect(u.rol_app).toBe("ESTUDIANTE");
    if (!(student.correo_ingreso || student.correo2)) {
      expect(u.activa).toBe(false);
      continue;
    }
    expect(u.login).toBe(student.correo_ingreso || student.correo2);
    const r = await request.post("/api/auth/ingreso", {
      headers,
      data: { login: u.login, password: passwords[u.usuario_id] },
    });
    expect(r.status()).toBe(200);
    expect((await r.json()).debe_cambiar_clave).toBe(true);
    expect((await request.get("/api/docente")).status()).toBe(428);
  }
  let r = await request.post("/api/auth/ingreso", {
    headers,
    data: {
      login: source.superadministrador.correo,
      password: passwords.SUP01,
    },
  });
  expect(r.status()).toBe(200);
  expect((await r.json()).rol_app).toBe("SUPERADMINISTRADOR");
  r = await request.post("/api/auth/clave", {
    headers,
    data: {
      actual: passwords.SUP01,
      nueva: "Frase de pruebas de superadministrador " + Date.now(),
    },
  });
  expect(r.status()).toBe(200);
  expect((await request.get("/api/docente")).status()).toBe(200);
});
test("reinicio retira solo acciones de cohorte y conserva semillas, histórico y bitácora", async ({
  request,
}) => {
  await login(request);
  await request.post("/api/atenciones/A0015667/notas", {
    headers,
    data: { texto: "Nota para comprobar reinicio de cohorte" },
  });
  const before = (
    await db.query(
      "SELECT (SELECT count(*)::int FROM hce_audit.evento) eventos,(SELECT count(*)::int FROM ipress_sim.atenciones) atenciones,(SELECT count(*)::int FROM hce_app.prescripcion) prescripciones",
    )
  ).rows[0];
  expect(
    (
      await request.post("/api/docente/reiniciar", {
        headers,
        data: { confirmacion: "REINICIAR COHORTE" },
      })
    ).status(),
  ).toBe(200);
  const after = (
    await db.query(
      "SELECT (SELECT count(*)::int FROM hce_audit.evento) eventos,(SELECT count(*)::int FROM ipress_sim.atenciones) atenciones,(SELECT count(*)::int FROM hce_app.prescripcion) prescripciones,(SELECT count(*)::int FROM hce_app.nota WHERE dataset_id='FASE2_ACEPTACION' AND reiniciada_en IS NULL) notas,(SELECT count(*)::int FROM hce_app.dispensacion WHERE dataset_id='FASE2_ACEPTACION' AND reiniciada_en IS NULL) dispensaciones",
    )
  ).rows[0];
  expect(after.eventos).toBeGreaterThan(before.eventos);
  expect(after.atenciones).toBe(before.atenciones);
  expect(after.prescripciones).toBe(before.prescripciones);
  expect(after.notas).toBe(0);
  expect(after.dispensaciones).toBe(0);
});
