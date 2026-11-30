import bcrypt from "bcryptjs";
import { hashPassword, verifyPassword } from "./passwords.js";
import type pg from "pg";
import {
  audit,
  authenticate,
  body,
  HttpError,
  newToken,
  passwordAllowed,
  sessionCookie,
  sessionHash,
  type Account,
} from "./security.js";
const dummy = bcrypt.hashSync(
  "Cuenta inexistente - comparación de tiempo constante",
  12,
);
export async function auth(c: pg.PoolClient, req: Request, path: string) {
  if (path === "/api/auth/ingreso" && req.method === "POST") {
    const b = await body(req);
    const login =
      typeof b.login === "string"
        ? b.login.trim().toUpperCase().slice(0, 254)
        : "";
    const password = typeof b.password === "string" ? b.password : "";
    if (password.length > 128)
      throw new HttpError(400, "Credenciales no válidas.");
    await c.query("BEGIN");
    try {
      const {
        rows: [a],
      } = await c.query(
        "SELECT *,fecha_baja<(now() AT TIME ZONE 'America/Lima')::date AS cesada FROM hce_app.cuenta WHERE upper(login)=$1 FOR UPDATE",
        [login],
      );
      const matches = await verifyPassword(password, a?.password_hash || dummy);
      const now = Date.now();
      const ceased = a && (!a.activa || a.cesada);
      const blocked =
        a?.bloqueada_hasta && new Date(a.bloqueada_hasta).getTime() > now;
      if (!a || !matches || ceased || blocked) {
        let reason = ceased
          ? "cuenta cesada"
          : blocked
            ? "cuenta bloqueada"
            : "credenciales incorrectas";
        if (a && !ceased && !blocked) {
          const count =
            (a.bloqueada_hasta && new Date(a.bloqueada_hasta).getTime() <= now
              ? 0
              : a.intentos_fallidos) + 1;
          await c.query(
            "UPDATE hce_app.cuenta SET intentos_fallidos=$2,bloqueada_hasta=CASE WHEN $2>=5 THEN now()+interval '15 minutes' ELSE NULL END WHERE usuario_id=$1",
            [a.usuario_id, count],
          );
          if (count >= 5)
            await audit(c, req, null, {
              accion: "BLOQUEO",
              recurso_tipo: "CUENTA",
              recurso_id: a.usuario_id,
              actor_id: a.usuario_id,
              rol: a.rol_app,
              motivo: "Cinco intentos fallidos",
            });
        }
        if (ceased)
          await c.query(
            "UPDATE hce_app.sesion SET revocada=true WHERE usuario_id=$1",
            [a.usuario_id],
          );
        await audit(c, req, null, {
          accion: "LOGIN",
          recurso_tipo: "CUENTA",
          recurso_id: a?.usuario_id || "DESCONOCIDA",
          actor_id: a?.usuario_id,
          rol: a?.rol_app,
          resultado: "DENEGADO",
          motivo: reason,
        });
        await c.query("COMMIT");
        throw new HttpError(
          401,
          "No se pudo iniciar sesión. Verifique sus credenciales o consulte al docente.",
        );
      }
      const token = newToken();
      const stored = sessionHash(token);
      await c.query(
        "INSERT INTO hce_app.sesion(sesion_id,usuario_id,expira,ip,user_agent,dataset_id) VALUES($1,$2,now()+interval '8 hours',$3,$4,$5)",
        [
          stored,
          a.usuario_id,
          process.env.SITE_ID
            ? req.headers.get("x-nf-client-connection-ip")
            : req.headers.get("x-local-client-ip"),
          req.headers.get("user-agent")?.slice(0, 200),
          process.env.DATASET_ID || "LAB_COHORTE_2026_1",
        ],
      );
      await c.query(
        "UPDATE hce_app.cuenta SET intentos_fallidos=0,bloqueada_hasta=NULL WHERE usuario_id=$1",
        [a.usuario_id],
      );
      await audit(
        c,
        req,
        { ...a, sesion_id: stored },
        { accion: "LOGIN", recurso_tipo: "CUENTA", recurso_id: a.usuario_id },
      );
      await c.query("COMMIT");
      return {
        data: {
          usuario_id: a.usuario_id,
          nombre_mostrado: a.nombre_mostrado,
          rol_app: a.rol_app,
          debe_cambiar_clave: a.debe_cambiar_clave,
        },
        cookie: sessionCookie(token),
      };
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  const a = await authenticate(c, req);
  if (path === "/api/auth/sesion" && req.method === "GET") {
    await audit(c, req, a, {
      accion: "LECTURA",
      recurso_tipo: "CUENTA",
      recurso_id: a.usuario_id,
    });
    return {
      data: {
        usuario_id: a.usuario_id,
        nombre_mostrado: a.nombre_mostrado,
        rol_app: a.rol_app,
        debe_cambiar_clave: a.debe_cambiar_clave,
        docente_id: a.docente_id || null,
      },
    };
  }
  if (path === "/api/auth/salir" && req.method === "POST") {
    await c.query("BEGIN");
    try {
      await c.query(
        "UPDATE hce_app.sesion SET revocada=true WHERE sesion_id=$1",
        [a.sesion_id],
      );
      await audit(c, req, a, {
        accion: "LOGOUT",
        recurso_tipo: "CUENTA",
        recurso_id: a.usuario_id,
      });
      await c.query("COMMIT");
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
    return { data: { ok: true }, cookie: sessionCookie("", 0) };
  }
  if (path === "/api/auth/clave" && req.method === "POST") {
    if (a.docente_id) {
      await audit(c, req, a, {
        accion: "ACCESO_DENEGADO",
        recurso_tipo: "CUENTA",
        recurso_id: a.usuario_id,
        resultado: "DENEGADO",
        motivo: "Cambio de contraseña no permitido en demostración",
      });
      throw new HttpError(
        403,
        "Vuelva a su perfil docente para gestionar su propia contraseña.",
      );
    }
    const b = await body(req);
    const password = typeof b.nueva === "string" ? b.nueva : "";
    await c.query("BEGIN");
    try {
      const {
        rows: [row],
      } = await c.query(
        "SELECT password_hash FROM hce_app.cuenta WHERE usuario_id=$1 FOR UPDATE",
        [a.usuario_id],
      );
      const valid =
        typeof b.actual === "string" &&
        b.actual.length <= 128 &&
        (await verifyPassword(b.actual, row.password_hash));
      if (!valid || !passwordAllowed(password) || b.actual === password) {
        await audit(c, req, a, {
          accion: "CAMBIO_CLAVE",
          recurso_tipo: "CUENTA",
          recurso_id: a.usuario_id,
          resultado: "DENEGADO",
          motivo: "Clave actual o política de contraseña no válida",
        });
        await c.query("COMMIT");
        throw new HttpError(
          400,
          "Use la clave actual y una nueva frase de 15 a 128 caracteres que no sea común.",
        );
      }
      const hash = await hashPassword(password);
      const token = newToken();
      const stored = sessionHash(token);
      await c.query(
        "UPDATE hce_app.cuenta SET password_hash=$2,debe_cambiar_clave=false WHERE usuario_id=$1",
        [a.usuario_id, hash],
      );
      await c.query(
        "UPDATE hce_app.sesion SET revocada=true WHERE usuario_id=$1 OR docente_id=$1",
        [a.usuario_id],
      );
      await c.query(
        "INSERT INTO hce_app.sesion(sesion_id,usuario_id,expira,dataset_id) VALUES($1,$2,now()+interval '8 hours',$3)",
        [stored, a.usuario_id, process.env.DATASET_ID || "LAB_COHORTE_2026_1"],
      );
      await audit(c, req, a, {
        accion: "CAMBIO_CLAVE",
        recurso_tipo: "CUENTA",
        recurso_id: a.usuario_id,
      });
      await c.query("COMMIT");
      return { data: { ok: true }, cookie: sessionCookie(token) };
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  throw new HttpError(404, "Ruta no encontrada.");
}
