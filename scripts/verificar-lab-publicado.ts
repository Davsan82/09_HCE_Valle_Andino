import { labConfig } from "./lab-infra.js";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "./db.js";
import assert from "node:assert/strict";
import pg from "pg";
const cfg = await labConfig();
const keys = JSON.parse(
  await readFile(resolve("../.hce-private/lab-cuentas.json"), "utf8"),
);
const authorization =
  "Basic " +
  Buffer.from(cfg.basicUser + ":" + cfg.basicPassword).toString("base64");
let checks = 0;
const evidence: string[] = [];
function check(ok: unknown, message: string) {
  assert.ok(ok, message);
  checks++;
  evidence.push(message);
}
const get = (path: string, headers: Record<string, string> = {}) =>
  fetch(cfg.siteUrl + path, { headers });
const html = await get("/", { authorization });
check(html.status === 200, "Puerta docente permite acceso autorizado");
const page = await html.text();
check(
  page.includes(
    "Entorno de laboratorio · controles desactivados para enseñanza",
  ),
  "Banda roja de entorno en HTML",
);
const asset = page.match(/src="([^"]+\.js)"/)?.[1];
assert.ok(asset);
for (const path of [
  "/",
  "/api/auth/sesion",
  "/.netlify/functions/auth",
  asset,
]) {
  const r = await get(path);
  check(r.status === 401, "Sin autenticación básica: " + path);
  check(r.headers.get("x-robots-tag")?.includes("noindex"), "Noindex: " + path);
}
check(
  (
    await get("/", {
      authorization:
        "Basic " + Buffer.from("incorrecto:incorrecto").toString("base64"),
    })
  ).status === 401,
  "Credenciales de puerta incorrectas rechazadas",
);
check(
  (await (await get(asset, { authorization })).text()).includes(
    "DEMO_INEXISTENTE",
  ),
  "L05: solo ejemplo inexistente en artefacto docente",
);
const db = new pg.Client({ connectionString: cfg.ownerUrl });
await db.connect();
let cookie = "";
async function login(id: string) {
  const r = await fetch(cfg.siteUrl + "/api/auth/ingreso", {
    method: "POST",
    headers: {
      authorization,
      Origin: cfg.siteUrl,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ login: id, password: keys[id] }),
  });
  check(r.status === 200, "Ingreso de prueba " + id);
  cookie = r.headers.get("set-cookie")!.split(";")[0];
  return r;
}
try {
  await login("U051");
  check(
    decodeURIComponent(cookie).includes("ADMISION"),
    "L04: contexto de prueba legible",
  );
  check(
    (await get("/api/atenciones/A0015667", { authorization, cookie }))
      .status === 200,
    "L03: atención en perfil Admisión solo en laboratorio",
  );
  await login("U060");
  check(
    (await get("/api/auth/sesion", { authorization, cookie })).status === 200,
    "L06: sesión de cuenta cesada solo en laboratorio",
  );
  await login("U027");
  const before = (await db.query("SELECT now() AS stamp")).rows[0].stamp;
  check(
    (await get("/api/laboratorio", { authorization, cookie })).status === 200,
    "Lectura de resultados de prueba",
  );
  check(
    (
      await db.query(
        "SELECT count(*)::int AS n FROM hce_audit.evento WHERE accion='LECTURA' AND recurso_tipo='RESULTADO' AND ocurrido_en >= $1",
        [before],
      )
    ).rows[0].n === 0,
    "L07: ausencia de lectura contrastada con prueba segura",
  );
  const loginEvent = (
    await db.query(
      "SELECT origen_ip,sesion_ref FROM hce_audit.evento WHERE accion='LOGIN' AND actor_id='U027' ORDER BY ocurrido_en DESC LIMIT 1",
    )
  ).rows[0];
  check(
    loginEvent.origen_ip === null && loginEvent.sesion_ref === null,
    "L07: LOGIN sin contexto únicamente en laboratorio",
  );
  const probe = JSON.parse(
    await readFile(resolve("../.hce-private/lab-probe.json"), "utf8"),
  ).search;
  const result = await get("/api/pacientes?q=" + encodeURIComponent(probe), {
    authorization,
    cookie,
  });
  check(
    result.status === 200 && (await result.json()).pacientes.length === 20,
    "L02: contraste docente limitado y de solo lectura",
  );
  check(
    (await get("/api/documentos", { authorization, cookie })).status === 403,
    "Acceso a documentos privados bloqueado",
  );
  check(
    (
      await db.query(
        "SELECT count(*)::int AS n FROM hce_app.cuenta WHERE correo IS NOT NULL OR (dataset_id<>'DEMO_SEMILLA' AND activa)",
      )
    ).rows[0].n === 0,
    "Sin identidades del curso habilitadas ni correos en lab",
  );
  check(
    (
      await db.query(
        "SELECT count(*)::int AS n FROM hce_app.cuenta WHERE usuario_id='DEMO_INEXISTENTE'",
      )
    ).rows[0].n === 0,
    "La cuenta de L05 no existe",
  );
  const privileges = (
    await db.query(
      "SELECT has_schema_privilege('hce_app','hce_app','CREATE') AS ddl,has_table_privilege('hce_app','ipress_sim.pacientes','UPDATE') AS historico,has_table_privilege('hce_app','hce_app.paciente_perfil','UPDATE') AS perfil",
    )
  ).rows[0];
  check(
    !privileges.ddl && !privileges.historico && !privileges.perfil,
    "Rol sin DDL y buscador sin escritura",
  );
  await writeFile(
    resolve("artifacts/verificacion-netlify-lab.json"),
    JSON.stringify(
      { fecha: new Date().toISOString(), checks, evidence },
      null,
      2,
    ),
  );
  console.log(
    "Laboratorio publicado: " + checks + " comprobaciones aprobadas.",
  );
} finally {
  await db.query("UPDATE hce_app.sesion SET revocada=true");
  await db.end();
}
