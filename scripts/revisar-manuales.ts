import { readFile, writeFile } from "node:fs/promises";
import { unzipSync, strFromU8 } from "fflate";
import pg from "pg";
import { auditorURL } from "./auditoria.js";
import { resolve } from "./db.js";

// Solo SELECT; no ejecuta instrucciones de aprovisionamiento del manual.
const source = resolve(
  "../02_Unidad_2/Manuales/PSMA01469_U2_T1_Manual_SQL_v03_alumno.docx",
);
const zip = unzipSync(await readFile(source));
const xml = strFromU8(zip["word/document.xml"]);
const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
const text = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)]
  .map((p) =>
    [...p[0].matchAll(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g)]
      .map((t) => decode(t[1]))
      .join(""),
  )
  .join("\n");
const queries = text.match(/^SELECT\b[\s\S]*?;/gm) ?? [];
if (queries.length !== 18)
  throw new Error("Revisar extracción: se esperaban 18 SELECT");
const c = new pg.Client({ connectionString: await auditorURL("destino") });
await c.connect();
try {
  await c.query("BEGIN READ ONLY");
  const identity = (
    await c.query(
      "SELECT current_user AS usuario,current_database() AS base,current_setting('server_version') AS version,current_setting('transaction_read_only') AS solo_lectura,current_setting('TimeZone') AS zona",
    )
  ).rows[0];
  const results = [];
  for (const [i, sql] of queries.entries()) {
    const r = await c.query(sql);
    results.push({ consulta: i + 1, sql, filas: r.rows });
  }
  const controls = (
    await c.query(
      `SELECT *, round(100.0*completas/atenciones,2) AS completitud_pct,round(100.0*cierre_24h/atenciones,2) AS cierre_pct,round(100.0*trazables/accesos,2) AS trazabilidad_pct,round(100.0*criticos_60min/criticos,2) AS notificacion_pct FROM ipress_sim.v_indicadores_anuales ORDER BY anio`,
    )
  ).rows;
  const alerts = (
    await c.query(
      `SELECT CASE WHEN anio<2025 THEN '2022–2024' ELSE '2025' END AS periodo,count(*) FILTER(WHERE cuenta_baja) AS post_baja,count(*) FILTER(WHERE fuera_horario AND NOT autorizado) AS sin_autorizacion,count(*) FILTER(WHERE fuera_horario AND autorizado) AS autorizados FROM ipress_sim.v_accesos GROUP BY 1 ORDER BY 1`,
    )
  ).rows;
  const critical = (
    await c.query(
      `SELECT CASE WHEN anio<2025 THEN '2022–2024' ELSE '2025' END AS periodo,count(*) FILTER(WHERE es_critico) AS criticos,count(*) FILTER(WHERE oportuno) AS oportunos,count(*) FILTER(WHERE es_critico AND NOT oportuno) AS no_oportunos,count(*) FILTER(WHERE es_critico AND NOT oportuno AND notificado IS NULL) AS sin_notificacion FROM ipress_sim.v_resultados GROUP BY 1 ORDER BY 1`,
    )
  ).rows;
  const permissions = (
    await c.query(
      `SELECT n.nspname AS esquema,r.relname AS objeto,has_table_privilege(current_user,r.oid,'SELECT') AS lectura,has_table_privilege(current_user,r.oid,'INSERT,UPDATE,DELETE,TRUNCATE') AS escritura FROM pg_class r JOIN pg_namespace n ON n.oid=r.relnamespace WHERE n.nspname IN ('ipress_sim','hce_app','hce_audit') AND r.relkind IN ('r','v') ORDER BY 1,2`,
    )
  ).rows;
  await c.query("ROLLBACK");
  const control = controls.find((r) => r.anio === 2022);
  if (
    !control ||
    [
      control.completitud_pct,
      control.cierre_pct,
      control.trazabilidad_pct,
      control.notificacion_pct,
    ].join(",") !== "93.84,87.04,95.86,75.26"
  )
    throw new Error("Control 2022 distinto");
  await writeFile(
    resolve("docs/revision-manuales-u2-resultados.json"),
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        identity,
        results,
        controls,
        alerts,
        critical,
        permissions,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(
    JSON.stringify(
      { consultas: results.length, identity, controls, alerts, critical },
      null,
      2,
    ),
  );
} finally {
  await c.end();
}
