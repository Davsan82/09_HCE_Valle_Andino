import {
  test,
  expect,
  type Page,
  type APIRequestContext,
} from "@playwright/test";
import pg from "pg";
import { credentials } from "../../scripts/test-env.js";
let db: pg.Client, keys: Record<string, string>;
const headers = { Origin: "http://localhost:5173" };
test.beforeAll(async () => {
  keys = await credentials();
  db = new pg.Client({ connectionString: process.env.VALIDATION_DATABASE_URL });
  await db.connect();
  // El caso de bloqueo de fase 2 deja deliberadamente EST39 bloqueada.
  // Esta batería usa la misma cuenta y prepara su estado solo en validación.
  await db.query(
    "UPDATE hce_app.cuenta SET intentos_fallidos=0,bloqueada_hasta=NULL WHERE usuario_id='EST39'",
  );
});
test.afterAll(async () => {
  await db.end();
});
async function login(request: APIRequestContext, id = "DOC01") {
  const r = await request.post("/api/auth/ingreso", {
    headers,
    data: { login: id, password: keys[id] },
  });
  expect(r.status()).toBe(200);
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
test("cambio voluntario: frase larga completa y acceso posterior", async ({
  page,
}) => {
  const previous = (
    await db.query(
      "SELECT password_hash FROM hce_app.cuenta WHERE usuario_id='EST39'",
    )
  ).rows[0].password_hash;
  try {
    await browserLogin(page, "EST39");
    await page
      .getByRole("link", { name: "Cambiar contraseña", exact: true })
      .click();
    const next = "Frase válida para el curso ".repeat(4) + "A";
    await page
      .getByLabel("Contraseña actual", { exact: true })
      .fill(keys.EST39);
    await page.getByLabel("Nueva contraseña", { exact: true }).fill(next);
    await page
      .getByRole("button", { name: "Guardar contraseña", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Inicio", exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Cerrar sesión", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Ingreso a la HCE", exact: true }),
    ).toBeVisible();
    expect(
      (
        await page.request.post("/api/auth/ingreso", {
          headers,
          data: { login: "EST39", password: next.slice(0, -1) + "B" },
        })
      ).status(),
    ).toBe(401);
    expect(
      (
        await page.request.post("/api/auth/ingreso", {
          headers,
          data: { login: "EST39", password: next },
        })
      ).status(),
    ).toBe(200);
  } finally {
    await db.query(
      "UPDATE hce_app.cuenta SET password_hash=$1,intentos_fallidos=0,bloqueada_hasta=NULL WHERE usuario_id='EST39'",
      [previous],
    );
    await db.query(
      "UPDATE hce_app.sesion SET revocada=true WHERE usuario_id='EST39'",
    );
  }
});
test("dos cambios simultáneos con la misma clave actual no se sobrescriben", async ({
  request,
}) => {
  const previous = (
    await db.query(
      "SELECT password_hash FROM hce_app.cuenta WHERE usuario_id='EST39'",
    )
  ).rows[0].password_hash;
  try {
    await login(request, "EST39");
    const responses = await Promise.all(
      ["Cambio concurrente número uno", "Cambio concurrente número dos"].map(
        (nueva) =>
          request.post("/api/auth/clave", {
            headers,
            data: { actual: keys.EST39, nueva },
          }),
      ),
    );
    const states = responses.map((r) => r.status());
    expect(states.filter((s) => s === 200)).toHaveLength(1);
    expect(states.every((s) => [200, 400, 401].includes(s))).toBe(true);
  } finally {
    await db.query(
      "UPDATE hce_app.cuenta SET password_hash=$1 WHERE usuario_id='EST39'",
      [previous],
    );
    await db.query(
      "UPDATE hce_app.sesion SET revocada=true WHERE usuario_id='EST39'",
    );
  }
});
test("la demostración no evita el bloqueo temporal de una cuenta", async ({
  request,
}) => {
  await login(request);
  const previous = (
    await db.query(
      "SELECT bloqueada_hasta FROM hce_app.cuenta WHERE usuario_id='U051'",
    )
  ).rows[0].bloqueada_hasta;
  try {
    await db.query(
      "UPDATE hce_app.cuenta SET bloqueada_hasta=now()+interval '15 minutes' WHERE usuario_id='U051'",
    );
    expect(
      (
        await request.post("/api/docente/perfil", {
          headers,
          data: { usuario_id: "U051" },
        })
      ).status(),
    ).toBe(403);
    expect((await request.get("/api/auth/sesion")).status()).toBe(200);
  } finally {
    await db.query(
      "UPDATE hce_app.cuenta SET bloqueada_hasta=$1 WHERE usuario_id='U051'",
      [previous],
    );
  }
});
test("fechas imposibles, rangos invertidos y páginas fraccionarias devuelven 400", async ({
  request,
}) => {
  await login(request);
  for (const path of [
    "/api/laboratorio?desde=2026-02-30",
    "/api/bitacora?desde=2026-12-01&hasta=2026-11-01",
    "/api/pacientes?q=P003433&pagina=1.5",
    "/api/farmacia?pagina=NaN",
    "/api/hospitalizacion?pagina=Infinity",
  ])
    expect((await request.get(path)).status()).toBe(400);
  expect(
    (
      await request.post("/api/bitacora/exportaciones", {
        headers,
        data: { filtros: { desde: "2025-02-29" } },
      })
    ).status(),
  ).toBe(400);
});
test("al volver a una sesión vencida se retiran los datos protegidos", async ({
  page,
}) => {
  await browserLogin(page);
  await page.goto("/atenciones/A0015667");
  await expect(
    page.getByRole("heading", { name: "Atención A0015667", exact: true }),
  ).toBeVisible();
  await db.query(
    "UPDATE hce_app.sesion SET ultima_actividad=now()-interval '31 minutes' WHERE usuario_id='DOC01'",
  );
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(
    page.getByRole("heading", { name: "Ingreso a la HCE", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Atención A0015667", exact: true }),
  ).toHaveCount(0);
});
test("un cambio de cuenta en otra pestaña no conserva datos del perfil anterior", async ({
  page,
}) => {
  await browserLogin(page);
  await page.goto("/atenciones/A0015667");
  await expect(
    page.getByRole("heading", { name: "Atención A0015667", exact: true }),
  ).toBeVisible();
  await login(page.request, "U051");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.getByRole("alert")).toContainText("No tiene permiso");
  await expect(page.getByText("R0007171", { exact: true })).toHaveCount(0);
});
