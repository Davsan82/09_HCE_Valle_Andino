import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";
import { verifyPassword } from "../server/passwords.js";
import { randomBytes, createHash } from "node:crypto";
import { unzipSync, strFromU8 } from "fflate";
import { writeFile, readFile } from "node:fs/promises";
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
    ["/api/farmacia", "Farmacia publicada"],
    ["/api/hospitalizacion", "Hospitalización publicada"],
    ["/api/documentos", "Documentos publicados"],
    ["/api/docente", "Panel docente publicado"],
    ["/api/usuarios", "Cuentas disponibles para docente"],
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
  r = await fetch(origin + "/api/hospitalizacion", {
    headers: { Cookie: cookie },
  });
  const wards = await r.json();
  check(
    wards.activos?.length === 8 && wards.servicios?.length === 4,
    "Ocho ingresos y cuatro servicios al corte",
  );
  r = await fetch(origin + "/api/documentos/DOC-A0015667/enlace", {
    headers: { Cookie: cookie },
  });
  check(r.status === 200, "Enlace privado de documento");
  const signed = await r.json();
  r = await fetch(origin + signed.url, { headers: { Cookie: cookie } });
  check(
    r.status === 200 &&
      !!r.headers.get("content-type")?.includes("application/pdf"),
    "Descarga PDF desde Netlify Blobs",
  );
  const pdf = new Uint8Array(await r.arrayBuffer());
  const {
    rows: [document],
  } = await c.query(
    "SELECT sha256 FROM hce_app.documento WHERE documento_id='DOC-A0015667'",
  );
  check(
    createHash("sha256").update(pdf).digest("hex") === document.sha256,
    "SHA-256 de documento publicado",
  );
  r = await fetch(origin + "/api/bitacora/exportaciones", {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filtros: { atencion: "A0015667", origen: "HISTORICO_2022_2025" },
    }),
  });
  check(r.status === 200, "Exportación filtrada en producción");
  const files = unzipSync(new Uint8Array(await r.arrayBuffer()));
  const csvName = Object.keys(files).find((k) => k.endsWith(".csv"))!;
  check(
    strFromU8(files[csvName + ".sha256"]) ===
      createHash("sha256").update(files[csvName]).digest("hex") +
        "  " +
        csvName +
        "\n",
    "CSV y SHA-256 publicados coinciden",
  );
  r = await fetch(origin + "/api/docente/perfil", {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ usuario_id: "U051" }),
  });
  check(r.status === 200, "Cambio a perfil Admisión");
  cookie = r.headers.get("set-cookie")!.split(";")[0];
  r = await fetch(origin + "/api/atenciones/A0015667", {
    headers: { Cookie: cookie },
  });
  check(r.status === 403, "Demostración respeta denegación clínica");
  r = await fetch(origin + "/api/docente/perfil", {
    method: "POST",
    headers: {
      Cookie: cookie,
      Origin: origin,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ usuario_id: id }),
  });
  check(r.status === 200, "Retorno seguro al perfil docente");
  cookie = r.headers.get("set-cookie")!.split(";")[0];
  const source = JSON.parse(
    await readFile(resolve("../.hce-private/alumnos_25MGHAM001.json"), "utf8"),
  );
  const secretKeys = JSON.parse(
    await readFile(
      resolve("../.hce-private/credenciales_25MGHAM001.json"),
      "utf8",
    ),
  );
  const { rows: accounts } = await c.query(
    "SELECT usuario_id,login,nombre_mostrado,rol_app,activa,codigo_alumno,password_hash,debe_cambiar_clave FROM hce_app.cuenta WHERE dataset_id='COHORTE_25MGHAM001'",
  );
  check(
    accounts.length === source.alumnos.length + 1 &&
      accounts.some(
        (a) => a.usuario_id === "SUP01" && a.rol_app === "SUPERADMINISTRADOR",
      ),
    "Superadministrador y nueve alumnos conservados",
  );
  check(
    source.alumnos.every((s: Record<string, string>) =>
      accounts.some(
        (a) =>
          a.codigo_alumno === s.codigo &&
          a.login === (s.correo_ingreso || s.correo2) &&
          a.nombre_mostrado === s.nombre &&
          a.rol_app === "ESTUDIANTE",
      ),
    ),
    "Nombres y correos del padrón corresponden al Excel",
  );
  let initial = true;
  for (const account of accounts)
    initial =
      initial &&
      (account.debe_cambiar_clave
        ? await verifyPassword(
            secretKeys[account.usuario_id],
            account.password_hash,
          )
        : /^(?:bcrypt-sha256-v1\$)?\$2[aby]\$12\$[./A-Za-z0-9]{53}$/.test(
            account.password_hash,
          ));
  check(
    initial,
    "Claves pendientes de cambio o actualizadas conservadas sin iniciar sesiones de alumnos",
  );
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
    "SELECT count(*)::int n,count(*) FILTER (WHERE origen_ip IS NOT NULL AND sesion_ref IS NOT NULL)::int completos FROM hce_audit.evento WHERE actor_id=$1 OR docente_id=$1",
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
  await c.query(
    "DELETE FROM hce_app.sesion WHERE usuario_id=$1 OR docente_id=$1",
    [id],
  );
  await c.query("DELETE FROM hce_app.cuenta WHERE usuario_id=$1", [id]);
  await c.end();
}
