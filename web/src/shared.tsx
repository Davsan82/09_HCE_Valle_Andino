import React, { createContext, useContext, useEffect, useState } from "react";
import {
  Link as RouterLink,
  NavLink as RouterNavLink,
  useLocation,
  type To,
} from "react-router-dom";
export function HistoricalAccountEvidence() {
  return (
    <section className="card">
      <h2>Caso U060 · Alcance del histórico</h2>
      <p>
        U060 registra 176 accesos exitosos posteriores a la baja en todo el
        histórico, incluido 2025; 78 corresponden a atenciones de 2022–2024.
      </p>
      <p className="muted">
        Unidad 1 usa 78; Unidad 2, al incluir 2025, usa 176. Son evidencias
        históricas: el ingreso actual de la cuenta cesada se rechaza en el
        entorno seguro.
      </p>
    </section>
  );
}
function sessionFailure(status: number, path: string) {
  if (
    status === 401 &&
    !path.endsWith("/auth/ingreso") &&
    typeof window !== "undefined"
  )
    window.dispatchEvent(new Event("hce:session-ended"));
}
export function presentationPath(to: To, search: string): To {
  if (
    typeof to !== "string" ||
    !new URLSearchParams(search).has("presentacion") ||
    new URLSearchParams(search).get("presentacion") !== "1"
  )
    return to;
  const url = new URL(to, "http://hce.local");
  url.searchParams.set("presentacion", "1");
  return url.pathname + url.search + url.hash;
}
export function Link(props: React.ComponentProps<typeof RouterLink>) {
  const location = useLocation();
  return (
    <RouterLink {...props} to={presentationPath(props.to, location.search)} />
  );
}
export function NavLink(props: React.ComponentProps<typeof RouterNavLink>) {
  const location = useLocation();
  return (
    <RouterNavLink
      {...props}
      to={presentationPath(props.to, location.search)}
    />
  );
}
export async function download(path: string, body?: unknown) {
  const r = await fetch(path, {
    credentials: "same-origin",
    ...(body !== undefined
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  if (!r.ok) {
    sessionFailure(r.status, path);
    const e = await r.json();
    throw new Error(e.error || "No se pudo descargar.");
  }
  const blob = await r.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download =
    r.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ||
    "descarga";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export type Row = Record<string, any>;
export type User = {
  usuario_id: string;
  nombre_mostrado: string;
  rol_app: string;
  debe_cambiar_clave: boolean;
  docente_id?: string | null;
};
export const Auth = createContext<{
  user: User | null;
  refresh: () => Promise<void>;
  reason: string;
  setReason: (s: string) => void;
  ticket: string;
  setTicket: (s: string) => void;
}>({
  user: null,
  refresh: async () => {},
  reason: "",
  setReason: () => {},
  ticket: "",
  setTicket: () => {},
});
export async function api(path: string, body?: unknown) {
  const response = await fetch("/api" + path, {
    credentials: "same-origin",
    ...(body !== undefined
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {}),
  });
  const data = await response.json();
  if (!response.ok) sessionFailure(response.status, path);
  if (!response.ok)
    throw new Error(data.error || "No se pudo cargar la información.");
  return data;
}
export function useData(path: string) {
  const [data, setData] = useState<Row | null>(null),
    [error, setError] = useState(""),
    [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    setData(null);
    setError("");
    api(path)
      .then((d) => active && setData(d))
      .catch((e) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, [path, version]);
  return { data, error, reload: () => setVersion((v) => v + 1) };
}
export function useReason() {
  const { reason, ticket } = useContext(Auth);
  return `motivo=${encodeURIComponent(reason)}&ticket=${encodeURIComponent(ticket)}`;
}
export const date = (v: unknown) =>
  /^\d{4}-\d{2}-\d{2}$/.test(String(v))
    ? String(v).split("-").reverse().join("/")
    : v
      ? new Date(String(v)).toLocaleString("es-PE", {
          timeZone: "America/Lima",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      : "Sin registro";
export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="error" role="alert">
      {message}
    </div>
  );
}
export function Status({ data, error }: { data: unknown; error: string }) {
  return error ? (
    <ErrorBox message={error} />
  ) : !data ? (
    <p role="status" className="muted">
      Cargando información…
    </p>
  ) : null;
}
export function Tag({
  children,
  tone = "good",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return <span className={"tag " + tone}>{children}</span>;
}

export function Pagination({
  page,
  next,
  setPage,
}: {
  page: number;
  next: boolean;
  setPage: (p: number) => void;
}) {
  return (
    <div className="pagination">
      <button
        className="ghost"
        disabled={page === 1}
        onClick={() => setPage(page - 1)}
      >
        Anterior
      </button>
      <span>Página {page}</span>
      <button
        className="ghost"
        disabled={!next}
        onClick={() => setPage(page + 1)}
      >
        Siguiente
      </button>
    </div>
  );
}
