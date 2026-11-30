import "dotenv/config";
import pg from "pg";
import { randomBytes } from "node:crypto";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "./db.js";
export async function auditorURL(target: "destino" | "validacion") {
  const owner =
    target === "destino"
      ? process.env.MIGRATION_DATABASE_URL
      : process.env.VALIDATION_DATABASE_URL;
  if (!owner) throw new Error("Falta conexión del destino de auditoría");
  let password = process.env.AUDITOR_DB_PASSWORD;
  if (target === "validacion") {
    const file = resolve("../.hce-private/auditor-validacion.json");
    try {
      password = JSON.parse(await readFile(file, "utf8")).password;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      password = randomBytes(32).toString("base64url");
      await mkdir(resolve("../.hce-private"), { recursive: true });
      await writeFile(file, JSON.stringify({ password }), { mode: 0o600 });
    }
  }
  if (!password)
    throw new Error(
      "Falta contraseña del auditor; no se modifica la conexión del aplicativo",
    );
  const url = new URL(owner);
  url.username = "auditor_lectura";
  url.password = password;
  url.hostname = url.hostname.replace("-pooler", "");
  url.searchParams.set("sslmode", "verify-full");
  return url.toString();
}
export async function prepareAuditor(
  c: pg.Client,
  target: "destino" | "validacion",
) {
  const url = await auditorURL(target);
  await c.query("BEGIN");
  try {
    await c.query("SELECT set_config('hce.auditor_password',$1,true)", [
      decodeURIComponent(new URL(url).password),
    ]);
    await c.query(
      "DO $$ BEGIN EXECUTE format('ALTER ROLE auditor_lectura LOGIN PASSWORD %L',current_setting('hce.auditor_password')); END $$",
    );
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  }
  const reader = new pg.Client({
    connectionString: url,
    connectionTimeoutMillis: 20000,
  });
  await reader.connect();
  try {
    if (
      (await reader.query("SELECT current_user AS actor")).rows[0].actor !==
      "auditor_lectura"
    )
      throw new Error("Rol de auditoría incorrecto");
  } finally {
    await reader.end();
  }
  if (target === "destino") {
    const u = new URL(url);
    await writeFile(
      resolve("../.hce-private/Auditoria_SQL_PowerBI_acceso.md"),
      `# Acceso privado · auditoría SQL y Power BI\n\nServidor: ${u.hostname}\nPuerto: 5432\nBase: ${u.pathname.slice(1)}\nUsuario: auditor_lectura\nContraseña: ${decodeURIComponent(u.password)}\nTLS: obligatorio, validar certificado.\n\nConexión SQL:\n\n${url}\n\nSolo lectura: ipress_sim y vistas hce_audit.v_*. No es una cuenta de ingreso a la HCE. Para Power BI use el conector PostgreSQL, autenticación de base de datos y conexión cifrada; introduzca la contraseña en su diálogo de credenciales, nunca en el código M.\n\nOperación técnica: docs/FASE5_operacion.md. No publicar este archivo en GitHub ni Netlify.\n`,
      { mode: 0o600 },
    );
  }
  console.log("Acceso real auditor_lectura comprobado en " + target + ".");
  return url;
}
