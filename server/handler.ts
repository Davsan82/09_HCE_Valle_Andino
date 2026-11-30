import { database } from "./database.js";
import { auth } from "./auth.js";
import { clinical } from "./clinical.js";
import { fhir } from "./fhir.js";
import { audit, authenticate, checkOrigin, HttpError } from "./security.js";
import type pg from "pg";
import { teacher } from "./teacher.js";
import { operations } from "./operations.js";
import { exportAudit } from "./export.js";
const headers = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "same-origin",
};
export async function handler(req: Request) {
  let client: pg.PoolClient | undefined;
  let originVerified = false;
  try {
    client = await database().connect();
    checkOrigin(req);
    originVerified = true;
    if (!["GET", "POST"].includes(req.method))
      throw new HttpError(405, "Método no permitido.");
    const path = new URL(req.url).pathname.replace(/\/$/, "");
    if (path.startsWith("/api/auth/")) {
      const response = await auth(client, req, path);
      return Response.json(response.data, {
        headers: {
          ...headers,
          ...(response.cookie ? { "Set-Cookie": response.cookie } : {}),
        },
      });
    }
    const a = await authenticate(client, req);
    if (a.debe_cambiar_clave)
      throw new HttpError(428, "Actualice su contraseña antes de continuar.");
    if (path === "/api/bitacora/exportaciones" && req.method === "POST")
      return await exportAudit(client, req, a);
    if (path.startsWith("/api/docente") || path === "/api/usuarios") {
      const result = await teacher(client, req, a, path);
      return result instanceof Response
        ? result
        : Response.json(result, { headers });
    }
    if (
      ["/api/farmacia", "/api/hospitalizacion", "/api/documentos"].some(
        (prefix) => path === prefix || path.startsWith(prefix + "/"),
      )
    ) {
      const result = await operations(client, req, a, path);
      return result instanceof Response
        ? result
        : Response.json(result, { headers });
    }
    if (path.startsWith("/api/fhir/") && req.method === "GET")
      return new Response(JSON.stringify(await fhir(client, req, a, path)), {
        headers: { ...headers, "Content-Type": "application/fhir+json" },
      });
    return Response.json(await clinical(client, req, a, path), { headers });
  } catch (e) {
    let status = e instanceof HttpError ? e.status : 500;
    if (
      client &&
      ((status === 401 &&
        !new URL(req.url).pathname.startsWith("/api/auth/")) ||
        (status === 403 && !originVerified))
    ) {
      try {
        await audit(client, req, null, {
          accion: "ACCESO_DENEGADO",
          recurso_tipo: "CUENTA",
          recurso_id: "SESION",
          resultado: "DENEGADO",
          motivo: !originVerified ? "Origen no autorizado" : "Sesión no válida",
        });
      } catch {
        status = 500;
      }
    }
    if (status === 500)
      console.error("Solicitud no completada", {
        code: (e as { code?: string }).code || "INTERNAL",
      });
    return Response.json(
      {
        error:
          status !== 500 && e instanceof HttpError
            ? e.message
            : "No se pudo completar la solicitud. Intente nuevamente.",
      },
      { status, headers },
    );
  } finally {
    client?.release();
  }
}
