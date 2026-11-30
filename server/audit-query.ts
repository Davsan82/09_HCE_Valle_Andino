import type { Account } from "./security.js";
import { HttpError } from "./security.js";
import { dateRange } from "./filters.js";
export function auditFilters(q: URLSearchParams, a: Account) {
  dateRange(q);
  const values: unknown[] = [];
  const clauses = ["true"];
  if (["ASISTENCIAL", "ESTUDIANTE"].includes(a.rol_app)) {
    values.push(a.usuario_id);
    clauses.push(`b.actor=$${values.length}`);
  }
  for (const [param, column] of [
    ["atencion", "atencion_id"],
    ["actor", "actor"],
    ["rol", "rol"],
    ["accion", "accion"],
    ["resultado", "resultado"],
    ["origen", "origen"],
  ] as const) {
    const v = q.get(param);
    if (v) {
      if (v.length > 50) throw new HttpError(400, "Filtro no válido.");
      values.push(v);
      clauses.push(`b.${column}=$${values.length}`);
    }
  }
  for (const param of ["desde", "hasta"]) {
    const v = q.get(param);
    if (v) {
      values.push(v);
      clauses.push(
        `(b.momento AT TIME ZONE 'America/Lima')::date ${param === "desde" ? ">=" : "<="} $${values.length}::date`,
      );
    }
  }
  return { values, where: clauses.join(" AND ") };
}
