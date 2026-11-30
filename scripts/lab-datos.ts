import pg from "pg";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { resolve } from "./db.js";
import { labConfig } from "./lab-infra.js";
export async function sanitizeLab() {
  const cfg = await labConfig();
  if (
    cfg.branchId !== "br-aged-tree-bevoxryo" ||
    /shiny-salad|silent-bread/.test(new URL(cfg.ownerUrl).hostname)
  )
    throw new Error("Destino lab no autorizado");
  const c = new pg.Client({ connectionString: cfg.ownerUrl });
  await c.connect();
  const credentials: Record<string, string> = {};
  try {
    await c.query("BEGIN");
    await c.query("DELETE FROM hce_app.sesion");
    await c.query("DELETE FROM hce_audit.evento");
    await c.query("DELETE FROM hce_app.nota");
    await c.query("DELETE FROM hce_app.notificacion");
    await c.query("DELETE FROM hce_app.dispensacion");
    // El auditor del curso solo accede a main; no heredar su acceso SQL en lab.
    await c.query("ALTER ROLE auditor_lectura NOLOGIN");
    const { rows } = await c.query(
      "SELECT usuario_id,dataset_id FROM hce_app.cuenta",
    );
    for (const a of rows) {
      const demo = a.dataset_id === "DEMO_SEMILLA";
      const password = randomBytes(24).toString("base64url");
      await c.query(
        `UPDATE hce_app.cuenta SET password_hash=$2,login=$1,correo=NULL,codigo_alumno=NULL,nombre_mostrado=CASE WHEN dataset_id='DEMO_SEMILLA' THEN nombre_mostrado ELSE 'Cuenta excluida del laboratorio' END,activa=CASE WHEN dataset_id='DEMO_SEMILLA' THEN activa ELSE false END,debe_cambiar_clave=false,intentos_fallidos=0,bloqueada_hasta=NULL WHERE usuario_id=$1`,
        [a.usuario_id, await bcrypt.hash(password, 12)],
      );
      if (
        demo &&
        ["DOC01", "U027", "U050", "U051", "U056", "U060", "EST01"].includes(
          a.usuario_id,
        )
      )
        credentials[a.usuario_id] = password;
    }
    await c.query(
      "REVOKE INSERT,UPDATE,DELETE ON hce_app.paciente_perfil FROM hce_app",
    );
    await c.query("SELECT set_config('hce.lab_password',$1,true)", [
      cfg.appPassword,
    ]);
    await c.query(
      "DO $$ BEGIN EXECUTE format('ALTER ROLE hce_app PASSWORD %L', current_setting('hce.lab_password')); END $$",
    );
    await c.query("COMMIT");
    await writeFile(
      resolve("../.hce-private/lab-cuentas.json"),
      JSON.stringify(credentials, null, 2),
    );
    await writeFile(
      resolve("../.hce-private/Laboratorio_acceso_docente.md"),
      `# Laboratorio · acceso privado del docente\n\nSitio: ${cfg.siteUrl}\n\nAutenticación básica: **${cfg.basicUser}** / **${cfg.basicPassword}**\n\nSolo docente. No compartir estas credenciales con estudiantes. Cambian las claves de prueba después de cada preparación.\n\n| Usuario de prueba | Clave |\n|---|---|\n` +
        Object.entries(credentials)
          .map(([id, key]) => `| ${id} | ${key} |`)
          .join("\n") +
        "\n",
    );
    console.log(
      "Laboratorio preparado: identidades personales anonimizadas; sesiones y eventos operativos vaciados; claves exclusivas.",
    );
  } finally {
    await c.end();
  }
}
if (process.argv[1]?.endsWith("lab-datos.ts")) await sanitizeLab();
