import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { unzipSync, strFromU8 } from "fflate";
import pg from "pg";
import assert from "node:assert/strict";
import { auditorURL } from "./auditoria.js";
import { resolve } from "./db.js";

const source = resolve(
  "../02_Unidad_2/Manuales/PSMA01469_U2_T1_Manual_SQL_v04_alumno.docx",
);
const bytes = await readFile(source),
  xml = strFromU8(unzipSync(bytes)["word/document.xml"]);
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
const queries = [...text.matchAll(/^SELECT\b[\s\S]*?;/gm)];
assert.equal(queries.length, 18, "Extracción de SELECT del manual v04");
function expectedAfter(index: number) {
  if (index === 16)
    return [
      { tabla: "atenciones", filas: "26000", claves: "26000" },
      { tabla: "accesos", filas: "78000", claves: "78000" },
      { tabla: "resultados", filas: "11770", claves: "11770" },
      { tabla: "pacientes", filas: "8500", claves: "8500" },
    ];
  if (index === 17) return [{ accesos_huerfanos: "0" }];
  const q = queries[index],
    after = text.slice(q.index! + q[0].length);
  const block = after.split("Resultado esperado")[1].split("Cómo leerlo.")[0];
  const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean),
    separator = lines.findIndex((l) => /^-{2,}/.test(l));
  assert.ok(separator > 0, "Tabla esperada paso " + (index + 1));
  const headers = lines[separator - 1].split("|").map((x) => x.trim());
  return lines
    .slice(separator + 1)
    .map((l) =>
      Object.fromEntries(l.split("|").map((v, i) => [headers[i], v.trim()])),
    );
}
function normal(value: unknown, key: string) {
  if (value === null) return "";
  if (value === true) return "t";
  if (value === false) return "f";
  if (value instanceof Date) {
    const date = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "America/Lima",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).format(value);
    return key === "fecha_baja" ? date.slice(0, 10) : date;
  }
  return String(value);
}
const url = await auditorURL("destino");
assert.equal(new URL(url).searchParams.get("sslmode"), "verify-full");
const c = new pg.Client({
  connectionString: url,
  connectionTimeoutMillis: 20000,
});
await c.connect();
try {
  await c.query("BEGIN READ ONLY");
  const identity = (
    await c.query(
      "SELECT current_user AS usuario,current_database() AS base,current_setting('TimeZone') AS zona,current_setting('transaction_read_only') AS solo_lectura,current_setting('server_version') AS version",
    )
  ).rows[0];
  assert.equal(identity.usuario, "auditor_lectura");
  assert.equal(identity.solo_lectura, "on");
  const stream = (
    c as unknown as {
      connection: { stream: { encrypted: boolean; authorized: boolean } };
    }
  ).connection.stream;
  assert.ok(
    stream.encrypted && stream.authorized,
    "TLS y certificado verificados",
  );
  const results = [];
  for (const [i, q] of queries.entries()) {
    const obtained = (await c.query(q[0])).rows;
    const expected = expectedAfter(i);
    let matched = obtained.length === expected.length;
    const remaining = [...obtained];
    for (const row of expected) {
      const at = remaining.findIndex((actual) =>
        Object.entries(row).every(
          ([key, value]) => value === "?" || normal(actual[key], key) === value,
        ),
      );
      if (at < 0) matched = false;
      else remaining.splice(at, 1);
    }
    const safe = [5, 7, 8, 9, 13, 14, 16, 17].includes(i)
      ? obtained
      : [10, 11].includes(i)
        ? obtained.filter((r) => r.anio < 2024)
        : undefined;
    results.push({
      consulta: i + 1,
      sql_sha256: createHash("sha256").update(q[0]).digest("hex"),
      coincide: matched,
      filas_revisadas: obtained.length,
      ...(safe ? { resultados_publicables: safe } : {}),
    });
    console.log(
      "Consulta " + (i + 1) + ": " + (matched ? "CONFORME" : "DIFERENCIA"),
    );
  }
  await c.query("ROLLBACK");
  await writeFile(
    resolve("docs/revision-manuales-u2-v04-resultados.json"),
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        manual_sha256: createHash("sha256").update(bytes).digest("hex"),
        identity,
        tls: {
          sslmode: "verify-full",
          encrypted: stream.encrypted,
          authorized: stream.authorized,
        },
        nota: "No se publican resultados de 2024; interrogantes del manual se conservan como ejercicio.",
        results,
      },
      null,
      2,
    ) + "\n",
  );
  assert.ok(
    results.every((r) => r.coincide),
    "Hay diferencias frente al Resultado esperado",
  );
} finally {
  await c.end();
}
