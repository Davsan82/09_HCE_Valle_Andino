import assert from "node:assert/strict";
import pg from "pg";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { auditorURL } from "./auditoria.js";
import { resolve } from "./db.js";
const target =
  process.env.DB_TARGET === "validacion" ? "validacion" : "destino";
const c = new pg.Client({
  connectionString: await auditorURL(target),
  connectionTimeoutMillis: 20000,
});
let checks = 0;
const evidence: Record<string, unknown> = {};
function check(value: unknown, message: string) {
  assert.ok(value, message);
  checks++;
}
await c.connect();
try {
  const row = (
    await c.query(
      "SELECT current_user AS actor,current_setting('transaction_read_only') AS lectura,current_setting('TimeZone') AS zona",
    )
  ).rows[0];
  check(row.actor === "auditor_lectura", "Rol de conexión");
  check(row.lectura === "on", "Lectura por defecto");
  check(row.zona === "America/Lima", "Zona horaria");
  const transport = (
    c as unknown as {
      connection: { stream: { encrypted: boolean; authorized: boolean } };
    }
  ).connection.stream;
  check(
    transport.encrypted && transport.authorized,
    "TLS con certificado validado",
  );
  for (const [table, total] of Object.entries({
    pacientes: 8500,
    atenciones: 26000,
    accesos: 78000,
    autorizaciones: 567,
    resultados: 11770,
  }))
    check(
      (await c.query("SELECT count(*)::int AS n FROM ipress_sim." + table))
        .rows[0].n === total,
      "Recuento " + table,
    );
  const relations = (
    await c.query(
      "SELECT n.nspname AS schema,c.relname AS name,c.oid FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('ipress_sim','hce_app','hce_audit') AND c.relkind IN ('r','v') ORDER BY 1,2",
    )
  ).rows;
  for (const r of relations) {
    check(
      !(
        await c.query(
          "SELECT has_table_privilege(current_user,$1::oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') AS writes",
          [r.oid],
        )
      ).rows[0].writes,
      "Sin escritura " + r.schema + "." + r.name,
    );
    if (
      r.schema === "ipress_sim" ||
      (r.schema === "hce_audit" && r.name.startsWith("v_"))
    ) {
      await c.query(`SELECT * FROM ${r.schema}."${r.name}" LIMIT 1`);
      checks++;
    }
  }
  for (const table of [
    "hce_app.cuenta",
    "hce_app.sesion",
    "hce_audit.evento",
  ]) {
    let denied = false;
    try {
      await c.query("SELECT * FROM " + table + " LIMIT 1");
    } catch (e) {
      denied = (e as { code?: string }).code === "42501";
    }
    check(denied, "Tabla protegida " + table);
  }
  await c.query("BEGIN");
  try {
    await c.query("SET TRANSACTION READ WRITE");
    let denied = false;
    try {
      await c.query(
        "UPDATE ipress_sim.pacientes SET sexo_registrado=sexo_registrado WHERE false",
      );
    } catch (e) {
      denied = (e as { code?: string }).code === "42501";
    }
    check(
      denied,
      "Escritura denegada también sin el valor por defecto de solo lectura",
    );
  } finally {
    await c.query("ROLLBACK");
  }
  const historical = (
    await c.query(
      "SELECT count(*)::int AS n,count(*) FILTER(WHERE a.inicio<'2025-01-01')::int AS anteriores2025 FROM hce_audit.v_cuentas_cesadas_con_actividad b JOIN ipress_sim.atenciones a USING(atencion_id) WHERE b.actor='U060' AND b.origen='HISTORICO_2022_2025'",
    )
  ).rows[0];
  check(
    historical.n >= 78 && historical.anteriores2025 === 78,
    "U060 y 78 accesos en atenciones 2022–2024",
  );
  evidence.u060 = historical;
  const files = [
    "01_bitacora_filtrada.sql",
    "02_actividad_posterior_baja.sql",
    "03_indicadores_diarios.sql",
  ];
  const args = [
    ["2024-03-03T00:00:00-05:00", "2024-03-04T00:00:00-05:00", "U027"],
    ["U060"],
    ["2024-03-03T00:00:00-05:00", "2024-03-04T00:00:00-05:00"],
  ];
  for (const [index, file] of files.entries()) {
    const r = await c.query(
      await readFile(resolve("db/auditoria", file), "utf8"),
      args[index],
    );
    check(r.rows.length > 0, "Consulta " + file);
  }
  evidence.relaciones = relations.length;
  await mkdir(resolve("artifacts"), { recursive: true });
  await writeFile(
    resolve("artifacts/verificacion-auditoria-" + target + ".json"),
    JSON.stringify(
      { fecha: new Date().toISOString(), target, checks, evidence },
      null,
      2,
    ),
  );
  console.log(
    "Auditoría " +
      target +
      ": " +
      checks +
      " comprobaciones aprobadas; U060 anteriores a 2025: " +
      historical.anteriores2025 +
      ".",
  );
} finally {
  await c.end();
}
