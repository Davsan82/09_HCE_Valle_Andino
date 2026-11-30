import { createHash } from "node:crypto";
import { zipSync, strToU8 } from "fflate";
import type pg from "pg";
import { audit, body, HttpError, type Account } from "./security.js";
import { auditFilters } from "./audit-query.js";
export const csvColumns = [
  "evento_id",
  "momento",
  "actor",
  "rol",
  "accion",
  "recurso_tipo",
  "recurso_id",
  "paciente_id",
  "atencion_id",
  "resultado",
  "ip",
  "sesion",
  "origen",
  "dataset_id",
  "entorno",
  "motivo",
] as const;
export function csvCell(value: unknown) {
  let text =
    value === null || value === undefined
      ? ""
      : value instanceof Date
        ? value.toISOString()
        : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
export function exportArchive(
  rows: Record<string, unknown>[],
  now = new Date(),
) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const part = (key: string) => parts.find((p) => p.type === key)!.value;
  const name = `bitacora_${part("year")}${part("month")}${part("day")}_${part("hour")}${part("minute")}.csv`;
  const csv = strToU8(
    "\uFEFF" +
      [
        csvColumns.join(","),
        ...rows.map((row) =>
          csvColumns.map((key) => csvCell(row[key])).join(","),
        ),
      ].join("\r\n") +
      "\r\n",
  );
  const hash = createHash("sha256").update(csv).digest("hex");
  return {
    name,
    bytes: zipSync(
      { [name]: csv, [name + ".sha256"]: strToU8(hash + "  " + name + "\n") },
      { level: 6 },
    ),
    hash,
  };
}
export async function exportAudit(c: pg.PoolClient, req: Request, a: Account) {
  if (!["DOCENTE", "SUPERADMINISTRADOR", "CALIDAD"].includes(a.rol_app)) {
    await audit(c, req, a, {
      accion: "ACCESO_DENEGADO",
      recurso_tipo: "BITACORA",
      recurso_id: "EXPORTACION",
      resultado: "DENEGADO",
    });
    throw new HttpError(
      403,
      "No tiene permiso para exportar la bitácora. El intento quedó registrado.",
    );
  }
  const b = await body(req);
  const q = new URLSearchParams();
  if (
    b.filtros !== undefined &&
    (!b.filtros || typeof b.filtros !== "object" || Array.isArray(b.filtros))
  )
    throw new HttpError(400, "Filtros no válidos.");
  for (const key of [
    "atencion",
    "actor",
    "rol",
    "accion",
    "resultado",
    "origen",
    "desde",
    "hasta",
  ]) {
    const value = (b.filtros as Record<string, unknown> | undefined)?.[key];
    if (value !== undefined) {
      if (typeof value !== "string")
        throw new HttpError(400, "Filtro no válido.");
      q.set(key, value);
    }
  }
  const filter = auditFilters(q, a);
  const { rows } = await c.query(
    `SELECT b.* FROM hce_audit.v_bitacora_unificada b WHERE ${filter.where} ORDER BY b.momento,b.evento_id LIMIT 100001`,
    filter.values,
  );
  if (rows.length > 100000)
    throw new HttpError(
      413,
      "Reduzca el periodo de exportación a menos de 100.000 eventos.",
    );
  const archive = exportArchive(rows);
  await audit(c, req, a, {
    accion: "EXPORTACION",
    recurso_tipo: "BITACORA",
    recurso_id: "EXPORTACION",
    motivo: `${rows.length} eventos; filtros: ${q.toString()}`,
  });
  return new Response(new Uint8Array(archive.bytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${archive.name.replace(".csv", ".zip")}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
