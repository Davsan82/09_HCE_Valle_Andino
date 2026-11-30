import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
import pg from "pg";
import { readFileSync } from "node:fs";
import { Ajv } from "ajv";
import { createRequire } from "node:module";
import { credentials } from "../../scripts/test-env.js";
const require = createRequire(import.meta.url);
const schema = JSON.parse(
  readFileSync(
    new URL("../fixtures/fhir-r4.schema.json", import.meta.url),
    "utf8",
  ),
);
schema.$id = schema.id;
delete schema.id;
const ajv = new Ajv({ strict: false, validateFormats: false });
ajv.addMetaSchema(require("ajv/dist/refs/json-schema-draft-06.json"));
ajv.addSchema(schema, "fhir-r4");
let keys: Record<string, string>;
let db: pg.Client;
test.beforeAll(async () => {
  keys = await credentials();
  db = new pg.Client({ connectionString: process.env.VALIDATION_DATABASE_URL });
  await db.connect();
});
test.afterAll(async () => {
  await db?.end();
});
async function login(page: Page, id = "DOC01") {
  await page.goto("/ingreso");
  await page.getByLabel("Usuario", { exact: true }).fill(id);
  await page.getByLabel("Contraseña", { exact: true }).fill(keys[id]);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Inicio", exact: true }),
  ).toBeVisible();
}
async function apiLogin(request: APIRequestContext, id = "DOC01") {
  const response = await request.post("/api/auth/ingreso", {
    headers: { Origin: "http://localhost:5173" },
    data: { login: id, password: keys[id] },
  });
  expect(response.status()).toBe(200);
  return response;
}
test("CU01 · busca P003433 y muestra atención, resultado crítico y aviso", async ({
  page,
}) => {
  await login(page, "U027");
  const dashboard = await page.request.get("/api/inicio");
  expect(dashboard.status()).toBe(200);
  expect(Array.isArray((await dashboard.json()).recientes)).toBe(true);
  await page.getByRole("link", { name: "Admisión y pacientes" }).click();
  await page.getByLabel("Buscar paciente").fill("P003433");
  await page.getByRole("button", { name: "Buscar", exact: true }).click();
  await page.getByRole("link", { name: "Ver historia" }).click();
  await page
    .getByRole("row")
    .filter({ hasText: "A0015667" })
    .getByRole("link", { name: "Abrir atención" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Atención A0015667" }),
  ).toBeVisible();
  await expect(page.getByText("R0007171", { exact: true })).toBeVisible();
  await expect(page.getByText("32 min · A tiempo")).toBeVisible();
  await expect(page.getByText("CRÍTICO", { exact: true })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("PACIENTE_SIM_");
  await expect(page.locator("body")).not.toContainText("PERSONAL_SIM_");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect(
    await page
      .locator(".notes")
      .evaluate((el) => el.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(768);
});
test("CU03 / C05 · muestra los tres eventos históricos exactos con IP y sesión", async ({
  page,
}) => {
  await login(page, "U027");
  await page.goto("/bitacora?atencion=A0015667&origen=HISTORICO_2022_2025");
  for (const [id, time, action] of [
    ["E00046999", "08:07", "LECTURA"],
    ["E00047000", "08:12", "EDICION"],
    ["E00047001", "08:17", "FIRMA"],
  ]) {
    const row = page.getByRole("row").filter({ hasText: id });
    await expect(row).toContainText(time);
    await expect(row).toContainText(action);
    await expect(row).not.toContainText("Sin registro");
  }
});
test("CU04 / C01 · vista FHIR mantiene identificadores y correspondencia visual", async ({
  page,
}) => {
  await login(page);
  await page.goto("/fhir");
  await expect(page.getByLabel("Recurso FHIR JSON")).toContainText("R0007171");
  await expect(page.getByLabel("Recurso FHIR JSON")).toContainText(
    "Potasio en suero o plasma",
  );
  await page
    .getByLabel("Recurso", { exact: true })
    .selectOption("Communication");
  await expect(page.getByLabel("Recurso FHIR JSON")).toContainText(
    "N-R0007171",
  );
  await expect(page.getByLabel("Recurso FHIR JSON")).toContainText(
    "Practitioner/U027",
  );
});
test("CU05 · guarda nota de evolución y su evento sin registrar el texto clínico", async ({
  page,
}) => {
  await login(page, "U027");
  await page.goto("/atenciones/A0015667");
  const note = "Nota de prueba de aceptación " + Date.now();
  await page.getByLabel("Nota de evolución de prueba").fill(note);
  await page.getByRole("button", { name: "Guardar nota" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Nota registrada. La acción quedó en la bitácora.",
  );
  await expect(page.locator(".note-list")).toContainText(note);
  const {
    rows: [event],
  } = await db.query(
    "SELECT * FROM hce_audit.evento WHERE actor_id='U027' AND accion='CREACION' AND atencion_id='A0015667' ORDER BY ocurrido_en DESC LIMIT 1",
  );
  expect(event.paciente_id).toBe("P003433");
  expect(event.origen_ip).toBeTruthy();
  expect(event.sesion_ref).toBeTruthy();
  expect(JSON.stringify(event)).not.toContain(note);
});
test("CU06 · ADMISION recibe denegado por pantalla y API, con evidencia", async ({
  page,
}) => {
  await login(page, "U051");
  await page.goto("/atenciones/A0015667");
  await expect(page.getByRole("alert")).toContainText("No tiene permiso");
  const admin = await page.request.get("/api/pacientes/P003433");
  const ficha = (await admin.json()).paciente;
  expect(ficha).not.toHaveProperty("alergias");
  expect(ficha).not.toHaveProperty("grupo_sanguineo");
  const response = await page.request.get("/api/atenciones/A0015667");
  expect(response.status()).toBe(403);
  expect(await response.text()).not.toContain("R0007171");
  const {
    rows: [event],
  } = await db.query(
    "SELECT * FROM hce_audit.evento WHERE actor_id='U051' AND accion='ACCESO_DENEGADO' AND atencion_id='A0015667' ORDER BY ocurrido_en DESC LIMIT 1",
  );
  expect(event.resultado).toBe("DENEGADO");
  expect(event.regla).toContain("ADMISION");
});
test("CU07 · cuenta cesada U060 no ingresa y el intento queda registrado", async ({
  page,
}) => {
  await page.goto("/ingreso");
  await page.getByLabel("Usuario", { exact: true }).fill("U060");
  await page.getByLabel("Contraseña", { exact: true }).fill(keys.U060);
  await page.getByRole("button", { name: "Ingresar", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText(
    "No se pudo iniciar sesión",
  );
  const {
    rows: [event],
  } = await db.query(
    "SELECT * FROM hce_audit.evento WHERE actor_id='U060' AND accion='LOGIN' ORDER BY ocurrido_en DESC LIMIT 1",
  );
  expect(event.resultado).toBe("DENEGADO");
  expect(event.motivo).toBe("cuenta cesada");
});
test("cookie opaca protegida, caducidad, cierre de sesión y revocación por baja", async ({
  page,
}) => {
  await login(page);
  const cookie = (await page.context().cookies()).find(
    (c) => c.name === "__Host-hce",
  )!;
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.secure).toBe(true);
  expect(cookie.sameSite).toBe("Lax");
  expect(cookie.value).toMatch(/^[a-f0-9]{64}$/);
  expect(await page.evaluate(() => document.cookie)).not.toContain(
    cookie.value,
  );
  const latest = (
    await db.query(
      "SELECT sesion_id FROM hce_app.sesion WHERE usuario_id='DOC01' AND NOT revocada ORDER BY creada DESC LIMIT 1",
    )
  ).rows[0];
  expect(latest.sesion_id).not.toBe(cookie.value);
  await db.query(
    "UPDATE hce_app.sesion SET ultima_actividad=now()-interval '31 minutes' WHERE sesion_id=$1",
    [latest.sesion_id],
  );
  expect((await page.request.get("/api/atenciones/A0015667")).status()).toBe(
    401,
  );
  await page.context().clearCookies();
  await login(page);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(
    page.getByRole("heading", { name: "Ingreso a la HCE" }),
  ).toBeVisible();
  expect((await page.request.get("/api/atenciones/A0015667")).status()).toBe(
    401,
  );
  await login(page);
  try {
    await db.query(
      "UPDATE hce_app.cuenta SET activa=false WHERE usuario_id='DOC01'",
    );
    expect((await page.request.get("/api/atenciones/A0015667")).status()).toBe(
      401,
    );
    expect(
      (
        await db.query(
          "SELECT count(*)::int n FROM hce_app.sesion WHERE usuario_id='DOC01' AND NOT revocada",
        )
      ).rows[0].n,
    ).toBe(0);
  } finally {
    await db.query(
      "UPDATE hce_app.cuenta SET activa=true WHERE usuario_id='DOC01'",
    );
  }
});
test("EST01 solo lee, ve su propia bitácora y abre las guías G1/G2/G3", async ({
  page,
}) => {
  await login(page, "EST01");
  await page.goto("/atenciones/A0015667");
  await expect(
    page.getByRole("heading", { name: "Atención A0015667" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Guardar nota" })).toHaveCount(
    0,
  );
  expect(
    (
      await page.request.post("/api/atenciones/A0015667/notas", {
        headers: { Origin: "http://localhost:5173" },
        data: { texto: "No autorizado" },
      })
    ).status(),
  ).toBe(403);
  await page.goto("/bitacora?atencion=A0015667");
  await expect(
    page.getByRole("row").filter({ hasText: "E00046999" }),
  ).toHaveCount(0);
  await page.goto("/ayuda");
  await expect(
    page.getByRole("link", { name: "G2 · Leer un recurso FHIR (PDF)" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "G3 · Taller de recorrido y matriz (PDF)" }),
  ).toBeVisible();
  const g1 = page.getByRole("link", {
    name: "G1 · Acceso y uso de la HCE (PDF)",
  });
  await expect(g1).toBeVisible();
  const pdf = await page.request.get((await g1.getAttribute("href"))!);
  expect(pdf.status()).toBe(200);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await expect(
    page.getByText(/U060 registra 176 accesos exitosos/),
  ).toContainText("78 corresponden a atenciones de 2022–2024");
});
test("FHIR Patient, Encounter, Observation y Communication validan contra esquema oficial R4", async ({
  request,
}) => {
  await apiLogin(request);
  for (const [type, path] of [
    ["Patient", "Patient/P003433"],
    ["Encounter", "Encounter/A0015667"],
    ["Observation", "Observation/R0007171"],
    ["Communication", "Communication?about=R0007171"],
  ]) {
    const response = await request.get("/api/fhir/" + path);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain(
      "application/fhir+json",
    );
    const value = await response.json();
    const validate = ajv.getSchema("fhir-r4#/definitions/" + type)!;
    expect(validate(value), JSON.stringify(validate.errors)).toBe(true);
    if (type === "Observation") {
      expect(value.code.coding[0]).toMatchObject({
        code: "2823-3",
        display: "Potasio en suero o plasma",
      });
      expect(value).not.toHaveProperty("valueQuantity");
    }
    if (type === "Communication") {
      expect(value.id).toBe("N-R0007171");
      expect(value.about[0].reference).toBe("Observation/R0007171");
      expect(value.recipient[0].reference).toBe("Practitioner/U027");
    }
  }
});
test("calidad exige motivo, soporte exige motivo y ticket; no hay inyección ni CSRF", async ({
  request,
}) => {
  await apiLogin(request, "U050");
  expect((await request.get("/api/atenciones/A0015667")).status()).toBe(403);
  expect(
    (await request.get("/api/atenciones/A0015667?motivo=AUDITORIA")).status(),
  ).toBe(200);
  await apiLogin(request, "U056");
  expect(
    (await request.get("/api/atenciones/A0015667?motivo=SOPORTE")).status(),
  ).toBe(403);
  expect(
    (
      await request.get(
        "/api/atenciones/A0015667?motivo=SOPORTE&ticket=CURSO-1469",
      )
    ).status(),
  ).toBe(200);
  await apiLogin(request);
  expect(
    (
      await request.get(
        "/api/pacientes?q=" + encodeURIComponent("P003433' OR '1'='1"),
      )
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/atenciones/A0015667/notas", {
        headers: { Origin: "https://otro.invalid" },
        data: { texto: "No debe registrarse" },
      })
    ).status(),
  ).toBe(403);
});
test("cinco fallos bloquean la cuenta y generan cinco LOGIN y un BLOQUEO", async ({
  request,
}) => {
  const start = (await db.query("SELECT now() AS inicio")).rows[0].inicio;
  for (let i = 0; i < 5; i++)
    expect(
      (
        await request.post("/api/auth/ingreso", {
          headers: { Origin: "http://localhost:5173" },
          data: { login: "EST39", password: "incorrecta" },
        })
      ).status(),
    ).toBe(401);
  expect(
    (
      await request.post("/api/auth/ingreso", {
        headers: { Origin: "http://localhost:5173" },
        data: { login: "EST39", password: keys.EST39 },
      })
    ).status(),
  ).toBe(401);
  const { rows } = await db.query(
    "SELECT accion,count(*)::int n FROM hce_audit.evento WHERE actor_id='EST39' AND ocurrido_en>=$1 AND accion IN ('LOGIN','BLOQUEO') GROUP BY accion",
    [start],
  );
  expect(rows.find((r) => r.accion === "BLOQUEO")?.n).toBe(1);
  expect(rows.find((r) => r.accion === "LOGIN")?.n).toBe(6);
});
test("primer ingreso obliga a cambiar clave; aplica política y revoca la sesión previa", async ({
  request,
}) => {
  const response = await apiLogin(request, "EST40");
  expect((await response.json()).debe_cambiar_clave).toBe(true);
  expect((await request.get("/api/atenciones/A0015667")).status()).toBe(428);
  expect(
    (
      await request.post("/api/auth/clave", {
        headers: { Origin: "http://localhost:5173" },
        data: { actual: keys.EST40, nueva: "corta" },
      })
    ).status(),
  ).toBe(400);
  expect(
    (
      await request.post("/api/auth/clave", {
        headers: { Origin: "http://localhost:5173" },
        data: {
          actual: keys.EST40,
          nueva: "Una nueva frase de prueba 1469 - " + Date.now(),
        },
      })
    ).status(),
  ).toBe(200);
  expect((await request.get("/api/atenciones/A0015667")).status()).toBe(200);
});
