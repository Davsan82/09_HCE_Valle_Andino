import pg from "pg";
import { auditorURL } from "./auditoria.js";
import { performance } from "node:perf_hooks";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const url = new URL(await auditorURL("destino"));
url.hostname = url.hostname.replace(".c-9", "-pooler.c-9");
const clients = Array.from(
  { length: 40 },
  () =>
    new pg.Client({
      connectionString: url.toString(),
      connectionTimeoutMillis: 30000,
      application_name: "HCE_C21_lectura",
    }),
);
const start = performance.now();
const rows: { cliente: number; ms: number; conforme: boolean }[] = [];
try {
  await Promise.all(clients.map((c) => c.connect()));
  await Promise.all(
    clients.map(async (c, i) => {
      const t = performance.now();
      await c.query("BEGIN READ ONLY");
      const config = (
        await c.query(
          "SELECT current_user AS usuario,current_setting('statement_timeout') AS limite,current_setting('transaction_read_only') AS lectura,current_setting('TimeZone') AS zona",
        )
      ).rows[0];
      assert.equal(config.usuario, "auditor_lectura");
      assert.equal(config.limite, "1min");
      assert.equal(config.lectura, "on");
      const n = (
        await c.query("SELECT count(*)::int AS n FROM ipress_sim.atenciones")
      ).rows[0].n;
      assert.equal(n, 26000);
      await c.query("SELECT pg_sleep(0.5)");
      await c.query("ROLLBACK");
      rows.push({
        cliente: i + 1,
        ms: Math.round(performance.now() - t),
        conforme: true,
      });
    }),
  );
  const result = {
    fecha: new Date().toISOString(),
    host: url.hostname,
    sslmode: url.searchParams.get("sslmode"),
    clientes: 40,
    exitos: rows.length,
    ms_total: Math.round(performance.now() - start),
    max_ms: Math.max(...rows.map((r) => r.ms)),
    min_ms: Math.min(...rows.map((r) => r.ms)),
    statement_timeout: "60s",
    solo_lectura: true,
    nota: "Prueba acotada de conexión y lectura concurrente. No mide el refresco completo de 40 Power BI ni garantiza latencia futura.",
    rows,
  };
  await writeFile(
    "docs/c21-concurrencia.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify({ ...result, rows: undefined }));
} finally {
  await Promise.allSettled(clients.map((c) => c.end()));
}
