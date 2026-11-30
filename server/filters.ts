import { HttpError } from "./security.js";
export function calendarDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1)
    throw new HttpError(400, "Fecha no válida.");
  const d = new Date(value + "T00:00:00Z");
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value)
    throw new HttpError(400, "Fecha no válida.");
  return value;
}
export function dateRange(q: URLSearchParams) {
  const from = q.get("desde"),
    to = q.get("hasta");
  if (from) calendarDate(from);
  if (to) calendarDate(to);
  if (from && to && from > to)
    throw new HttpError(
      400,
      "La fecha inicial debe ser anterior o igual a la final.",
    );
}
export function pageNumber(value: string | null, max: number) {
  if (!value) return 1;
  if (!/^\d{1,8}$/.test(value) || Number(value) < 1)
    throw new HttpError(400, "Página no válida.");
  return Math.min(max, Number(value));
}
