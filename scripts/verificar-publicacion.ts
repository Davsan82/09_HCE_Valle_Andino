import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { resolve } from "./db.js";
const origin = "https://hce-valle-andino.netlify.app";
const c = new pg.Client({
  connectionString: process.env.MIGRATION_DATABASE_URL,
});
await c.connect();
const id = "QA" + randomBytes(6).toString("hex").toUpperCase();
const password = randomBytes(32).toString("base64url");
const results: { prueba: string; estado: string }[] = [];
let cookie = "";
function check(ok: boolean, label: string) {
  if (!ok) throw new Error("Verificación no conforme: " + label);
  results.push({ prueba: label, estado: "APROBADO" });
}
try {
  await c.query(
    "INSERT INTO hce_app.cuenta(usuario_id,login,password_hash,nombre_mostrado,rol_app,activa,debe_cambiar_clave,dataset_id) VALUES($1,$1,$2,'Verificación de publicación','DOCENTE',true,false,'QA_PUBLICACION')",
    [id, await bcrypt.hash(password, 12)],
  );
  let r = await fetch(origin + "/ingreso");
  check(
    r.ok && (await r.text()).includes("/assets/"),
    "Página y bundle publicados",
  );
  r = await fetch(origin + "/api/atenciones/A0015667");
  check(r.status === 401, "API protegida sin sesión");
  r = await fetch(origin + "/api/auth/ingreso", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ login: id, password }),
  });
  check(r.status === 200, "Ingreso por Function en producción");
  const header = r.headers.get("set-cookie") || "";
  check(
    /HttpOnly/i.test(header) &&
      /Secure/i.test(header) &&
      /SameSite=Lax/i.test(header),
    "Cookie protegida en HTTPS",
  );
  cookie = header.split(";")[0];
  check(/^__Host-hce=[a-f0-9]{64}$/.test(cookie), "Valor de cookie opaco");
  for (const [path, label] of [
    ["/api/inicio", "Panel de pacientes recientes"],
    ["/api/atenciones/A0015667", "Atención y resultado crítico"],
    ["/api/fhir/Patient/P003433", "FHIR Patient"],
    ["/api/fhir/Encounter/A0015667", "FHIR Encounter"],
    ["/api/fhir/Observation/R0007171", "FHIR Observation"],
    ["/api/fhir/Communication?about=R0007171", "FHIR Communication"],
    [
      "/api/bitacora?atencion=A0015667&origen=HISTORICO_2022_2025",
      "Bitácora histórica",
    ],
  ]) {
    r = await fetch(origin + path, { headers: { Cookie: cookie } });
    check(r.status === 200, label);
    const data = await r.json();
    if (label === "Atención y resultado crítico")
      check(
        data.resultados.some(
          (r: Record<string, unknown>) => r.resultado_id === "R0007171",
        ),
        "Referencia del caso conservada",
      );
    if (label === "Bitácora histórica")
      check(
        data.eventos.length === 3 &&
          data.eventos.every((e: Record<string, unknown>) => e.ip && e.sesion),
        "Tres eventos históricos trazables",
      );
  }
  for (const guide of [
    "G2_Leer_un_recurso_FHIR.pdf",
    "G3_Taller_recorrido_y_matriz.pdf",
  ]) {
    r = await fetch(origin + "/guias/" + guide, { method: "HEAD" });
    check(
      r.ok && !!r.headers.get("content-type")?.includes("application/pdf"),
      "Guía original " + guide,
    );
  }
  const {
    rows: [context],
  } = await c.query(
    "SELECT count(*)::int n,count(*) FILTER (WHERE origen_ip IS NOT NULL AND sesion_ref IS NOT NULL)::int completos FROM hce_audit.evento WHERE actor_id=$1",
    [id],
  );
  check(
    context.n > 0 && context.n === context.completos,
    "Auditoría de producción con IP y sesión",
  );
  r = await fetch(origin + "/api/auth/salir", {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: "{}",
  });
  check(r.status === 200, "Cierre de sesión en producción");
  r = await fetch(origin + "/api/atenciones/A0015667", {
    headers: { Cookie: cookie },
  });
  check(r.status === 401, "Sesión revocada en producción");
  await writeFile(
    resolve("artifacts/verificacion-netlify.json"),
    JSON.stringify(
      { sitio: origin, fecha: new Date().toISOString(), resultados: results },
      null,
      2,
    ),
  );
  console.log(
    "Publicación verificada:",
    results.length,
    "comprobaciones aprobadas.",
  );
} finally {
  await c.query("DELETE FROM hce_app.sesion WHERE usuario_id=$1", [id]);
  await c.query("DELETE FROM hce_app.cuenta WHERE usuario_id=$1", [id]);
  await c.end();
}
