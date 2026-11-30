import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { isIP } from "node:net";
import type pg from "pg";
export type Account = {
  usuario_id: string;
  nombre_mostrado: string;
  rol_app: string;
  debe_cambiar_clave: boolean;
  sesion_id: string;
  docente_id?: string | null;
  sesion_expira: Date | string;
};
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const isTeacher = (role: string) =>
  ["DOCENTE", "SUPERADMINISTRADOR"].includes(role);
export function sessionHash(token: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("Falta configuración de sesión");
  return createHmac("sha256", secret).update(token).digest("hex");
}
export const newToken = () => randomBytes(32).toString("hex");
export function tokenFrom(req: Request) {
  return (
    req.headers
      .get("cookie")
      ?.split(";")
      .map((x) => x.trim())
      .find((x) => x.startsWith("__Host-hce="))
      ?.slice(11) || ""
  );
}
export const sessionCookie = (token: string, maxAge = 28800) =>
  `__Host-hce=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
export function passwordAllowed(value: string) {
  return (
    value.length >= 15 &&
    value.length <= 128 &&
    ![
      "password123456789",
      "123456789012345",
      "contraseña123456",
      "qwerty1234567890",
      "administrador123",
    ].includes(value.toLowerCase())
  );
}
export type Audit = {
  accion: string;
  recurso_tipo: string;
  recurso_id: string;
  resultado?: string;
  motivo?: string;
  paciente_id?: string;
  atencion_id?: string;
  regla?: string;
  actor_id?: string;
  rol?: string;
  sesion_ref?: string;
};
export async function audit(
  c: pg.PoolClient,
  req: Request,
  account: Account | null,
  data: Audit,
) {
  const candidate = process.env.SITE_ID
    ? req.headers.get("x-nf-client-connection-ip")
    : req.headers.get("x-local-client-ip");
  const ip = candidate && isIP(candidate) ? candidate : null;
  if (process.env.SITE_ID && !ip)
    throw new Error("Falta contexto de origen de la solicitud");
  await c.query(
    `INSERT INTO hce_audit.evento(ocurrido_en,dataset_id,entorno,actor_id,rol,sesion_ref,accion,recurso_tipo,recurso_id,paciente_id,atencion_id,resultado,motivo,origen_ip,user_agent,request_id,regla,docente_id)
 VALUES(now(),$1,'SEGURO',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
    [
      process.env.DATASET_ID || "LAB_COHORTE_2026_1",
      data.actor_id || account?.usuario_id || "ANONIMO",
      data.rol || account?.rol_app || "ANONIMO",
      data.sesion_ref ||
        (account?.sesion_id
          ? createHash("sha256")
              .update(account.sesion_id)
              .digest("hex")
              .slice(0, 16)
          : createHash("sha256")
              .update(randomBytes(32))
              .digest("hex")
              .slice(0, 16)),
      data.accion,
      data.recurso_tipo,
      data.recurso_id,
      data.paciente_id || null,
      data.atencion_id || null,
      data.resultado || "EXITO",
      [
        data.motivo,
        account?.docente_id
          ? `Demostración iniciada por ${account.docente_id}`
          : null,
      ]
        .filter(Boolean)
        .join("; ") || null,
      ip,
      req.headers.get("user-agent")?.slice(0, 200) || "sin información",
      req.headers.get("x-nf-request-id") || randomUUID(),
      data.regla || "MAT-ROL-06",
      account?.docente_id || null,
    ],
  );
}
export async function authenticate(c: pg.PoolClient, req: Request) {
  const token = tokenFrom(req);
  if (!/^[a-f0-9]{64}$/.test(token))
    throw new HttpError(401, "Inicie sesión para continuar.");
  const {
    rows: [account],
  } = await c.query(
    `SELECT c.usuario_id,c.nombre_mostrado,c.rol_app,(c.debe_cambiar_clave AND s.docente_id IS NULL) AS debe_cambiar_clave,s.sesion_id,s.docente_id,s.expira AS sesion_expira
 FROM hce_app.sesion s JOIN hce_app.cuenta c USING(usuario_id)
 LEFT JOIN hce_app.cuenta docente ON docente.usuario_id=s.docente_id
 WHERE s.sesion_id=$1 AND NOT s.revocada AND s.expira>now() AND s.ultima_actividad>now()-interval '30 minutes'
 AND c.activa AND (c.fecha_baja IS NULL OR c.fecha_baja>=(now() AT TIME ZONE 'America/Lima')::date)
 AND (s.docente_id IS NULL OR (docente.activa AND docente.rol_app IN ('DOCENTE','SUPERADMINISTRADOR') AND NOT docente.debe_cambiar_clave AND (docente.fecha_baja IS NULL OR docente.fecha_baja>=(now() AT TIME ZONE 'America/Lima')::date)))`,
    [sessionHash(token)],
  );
  if (!account) {
    await c.query(
      `UPDATE hce_app.sesion s SET revocada=true FROM hce_app.cuenta c WHERE s.usuario_id=c.usuario_id AND s.usuario_id=(SELECT usuario_id FROM hce_app.sesion WHERE sesion_id=$1)
 AND (NOT c.activa OR c.fecha_baja<(now() AT TIME ZONE 'America/Lima')::date)`,
      [sessionHash(token)],
    );
    throw new HttpError(401, "Su sesión terminó. Ingrese nuevamente.");
  }
  await c.query(
    "UPDATE hce_app.sesion SET ultima_actividad=now() WHERE sesion_id=$1",
    [account.sesion_id],
  );
  return account as Account;
}
export async function authorize(
  c: pg.PoolClient,
  req: Request,
  a: Account,
  kind: string,
  id: string,
  patient?: string,
  attention?: string,
) {
  const url = new URL(req.url);
  const motive = url.searchParams.get("motivo");
  const ticket = url.searchParams.get("ticket");
  let allowed = true;
  if (kind === "BITACORA") allowed = a.rol_app !== "ADMISION";
  else if (kind === "FHIR")
    allowed = !["ADMISION", "SOPORTE"].includes(a.rol_app);
  else if (kind !== "ADMINISTRATIVO") allowed = a.rol_app !== "ADMISION";
  if (
    ["CALIDAD", "SOPORTE"].includes(a.rol_app) &&
    kind !== "BITACORA" &&
    !(kind === "ADMINISTRATIVO" && a.rol_app === "CALIDAD")
  ) {
    allowed =
      allowed && ["REVISION", "AUDITORIA", "SOPORTE"].includes(motive || "");
    if (a.rol_app === "SOPORTE" && kind !== "ADMINISTRATIVO")
      allowed = allowed && !!ticket?.trim() && ticket.length <= 200;
  }
  if (!allowed) {
    await audit(c, req, a, {
      accion: "ACCESO_DENEGADO",
      recurso_tipo: kind === "ADMINISTRATIVO" ? "PACIENTE" : kind,
      recurso_id: id,
      resultado: "DENEGADO",
      paciente_id: patient,
      atencion_id: attention,
      motivo: "Permiso o justificación insuficiente",
      regla: `MAT-ROL-06:${a.rol_app}:${kind}`,
    });
    throw new HttpError(
      403,
      "No tiene permiso para ver esta información. El intento quedó registrado.",
    );
  }
}
export function checkOrigin(req: Request) {
  if (req.method === "GET") return;
  const allowed = process.env.APP_ORIGIN || new URL(req.url).origin;
  if (
    req.headers.get("origin") !== allowed ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    throw new HttpError(403, "Solicitud de origen no autorizado.");
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    throw new HttpError(415, "Use contenido JSON.");
}
export async function body(req: Request) {
  const raw = await req.text();
  if (raw.length > 20000)
    throw new HttpError(413, "Solicitud demasiado grande.");
  try {
    const value = JSON.parse(raw);
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new Error();
    return value as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Solicitud JSON no válida.");
  }
}
export function validId(id: string, prefix: string) {
  if (!new RegExp(`^${prefix}[A-Za-z0-9_-]{1,40}$`).test(id))
    throw new HttpError(400, "Identificador no válido.");
  return id;
}
