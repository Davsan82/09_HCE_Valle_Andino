import type pg from "pg";
import {
  audit,
  body,
  HttpError,
  newToken,
  sessionCookie,
  sessionHash,
  type Account,
} from "./security.js";
export async function teacher(
  c: pg.PoolClient,
  req: Request,
  a: Account,
  path: string,
) {
  const switching = path === "/api/docente/perfil" && req.method === "POST";
  const root = a.docente_id || a.usuario_id;
  if (!["DOCENTE", "SUPERADMINISTRADOR"].includes(a.rol_app) || a.docente_id) {
    if (!(switching && a.docente_id)) {
      await audit(c, req, a, {
        accion: "ACCESO_DENEGADO",
        recurso_tipo: "CUENTA",
        recurso_id: "PANEL_DOCENTE",
        resultado: "DENEGADO",
      });
      throw new HttpError(
        403,
        "Solo el docente puede realizar esta acción. El intento quedó registrado.",
      );
    }
  }
  if (switching) {
    const b = await body(req);
    const target = b.usuario_id;
    if (
      typeof target !== "string" ||
      ![root, "U027", "U050", "U051", "U056", "EST01", "U060"].includes(target)
    )
      throw new HttpError(400, "Seleccione un perfil de demostración.");
    await c.query("BEGIN");
    try {
      const {
        rows: [owner],
      } = await c.query(
        "SELECT usuario_id FROM hce_app.cuenta WHERE usuario_id=$1 AND rol_app IN ('DOCENTE','SUPERADMINISTRADOR') AND activa AND NOT debe_cambiar_clave AND (fecha_baja IS NULL OR fecha_baja>=(now() AT TIME ZONE 'America/Lima')::date) FOR SHARE",
        [root],
      );
      if (!owner)
        throw new HttpError(403, "La cuenta docente ya no está habilitada.");
      const {
        rows: [user],
      } = await c.query(
        "SELECT usuario_id,rol_app,nombre_mostrado,activa,(bloqueada_hasta>now()) AS bloqueada,(fecha_baja<(now() AT TIME ZONE 'America/Lima')::date) AS cesada FROM hce_app.cuenta WHERE usuario_id=$1 FOR SHARE",
        [target],
      );
      if (!user || !user.activa || user.cesada || user.bloqueada) {
        await audit(
          c,
          req,
          { ...a, docente_id: root },
          {
            accion: "ACCESO_DENEGADO",
            recurso_tipo: "CUENTA",
            recurso_id: target,
            resultado: "DENEGADO",
            motivo: "Cambio de perfil rechazado: cuenta no disponible",
          },
        );
        await c.query("COMMIT");
        throw new HttpError(
          403,
          "La cuenta de destino está bloqueada o cesada.",
        );
      }
      const token = newToken();
      const stored = sessionHash(token);
      await c.query(
        "UPDATE hce_app.sesion SET revocada=true WHERE sesion_id=$1",
        [a.sesion_id],
      );
      await c.query(
        "INSERT INTO hce_app.sesion(sesion_id,usuario_id,expira,dataset_id,docente_id) VALUES($1,$2,$3,$4,$5)",
        [
          stored,
          target,
          a.sesion_expira,
          process.env.DATASET_ID || "LAB_COHORTE_2026_1",
          target === root ? null : root,
        ],
      );
      await audit(
        c,
        req,
        { ...a, docente_id: root },
        {
          accion: "MODIFICACION",
          recurso_tipo: "CUENTA",
          recurso_id: target,
          motivo: `Cambio de perfil: ${a.usuario_id} → ${target}; docente ${root}`,
        },
      );
      await c.query("COMMIT");
      return new Response(JSON.stringify({ ok: true }), {
        headers: {
          "Content-Type": "application/json",
          "Set-Cookie": sessionCookie(token),
          "Cache-Control": "no-store",
        },
      });
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  if (
    (path === "/api/docente" || path === "/api/usuarios") &&
    req.method === "GET"
  ) {
    const { rows } =
      await c.query(`SELECT usuario_id,login,nombre_mostrado,rol_app,activa,fecha_baja::text AS fecha_baja,intentos_fallidos,bloqueada_hasta,correo,codigo_alumno,
  CASE WHEN fecha_baja<(now() AT TIME ZONE 'America/Lima')::date THEN 'CESADA' WHEN NOT activa OR bloqueada_hasta>now() THEN 'BLOQUEADA' ELSE 'ACTIVA' END AS estado
  FROM hce_app.cuenta ORDER BY usuario_id`);
    const {
      rows: [counts],
    } = await c.query(
      `SELECT
  (SELECT count(*)::int FROM hce_app.nota WHERE dataset_id=$1 AND reiniciada_en IS NULL) AS notas,
  (SELECT count(*)::int FROM hce_app.notificacion WHERE dataset_id=$1 AND reiniciada_en IS NULL) AS avisos,
  (SELECT count(*)::int FROM hce_app.dispensacion WHERE dataset_id=$1 AND reiniciada_en IS NULL) AS dispensaciones`,
      [process.env.DATASET_ID || "LAB_COHORTE_2026_1"],
    );
    await audit(c, req, a, {
      accion: "LECTURA",
      recurso_tipo: "CUENTA",
      recurso_id: "PANEL_DOCENTE",
    });
    return {
      cuentas: rows,
      cohorte: process.env.DATASET_ID || "LAB_COHORTE_2026_1",
      acciones: counts,
      perfiles: rows.filter((u) =>
        ["U027", "U050", "U051", "U056", "EST01"].includes(u.usuario_id),
      ),
    };
  }
  const status = path.match(
    /^\/api\/docente\/cuentas\/([A-Za-z0-9_-]{1,40})\/estado$/,
  );
  if (status && req.method === "POST") {
    const id = status[1];
    const b = await body(req);
    if (typeof b.activa !== "boolean")
      throw new HttpError(400, "Estado no válido.");
    if (id === a.usuario_id)
      throw new HttpError(
        409,
        "No puede cambiar el estado de su propia cuenta.",
      );
    await c.query("BEGIN");
    try {
      const {
        rows: [target],
      } = await c.query(
        "SELECT usuario_id,rol_app,fecha_baja<(now() AT TIME ZONE 'America/Lima')::date AS cesada FROM hce_app.cuenta WHERE usuario_id=$1 FOR UPDATE",
        [id],
      );
      if (!target) throw new HttpError(404, "Cuenta no encontrada.");
      if (
        target.rol_app === "SUPERADMINISTRADOR" &&
        a.rol_app !== "SUPERADMINISTRADOR"
      ) {
        await audit(c, req, a, {
          accion: "ACCESO_DENEGADO",
          recurso_tipo: "CUENTA",
          recurso_id: id,
          resultado: "DENEGADO",
          motivo:
            "Solo un superadministrador puede gestionar otro superadministrador",
        });
        await c.query("COMMIT");
        throw new HttpError(
          403,
          "Solo un superadministrador puede gestionar esta cuenta.",
        );
      }
      if (target.cesada && b.activa)
        throw new HttpError(409, "Una cuenta cesada no puede activarse.");
      await c.query(
        "UPDATE hce_app.cuenta SET activa=$2,intentos_fallidos=0,bloqueada_hasta=NULL WHERE usuario_id=$1",
        [id, b.activa],
      );
      if (!b.activa)
        await c.query(
          "UPDATE hce_app.sesion SET revocada=true WHERE usuario_id=$1 OR docente_id=$1",
          [id],
        );
      await audit(c, req, a, {
        accion: b.activa ? "MODIFICACION" : "BLOQUEO",
        recurso_tipo: "CUENTA",
        recurso_id: id,
        motivo: b.activa
          ? "Activación y desbloqueo de cuenta"
          : "Bloqueo de cuenta y revocación de sesiones",
      });
      await c.query("COMMIT");
      return { ok: true };
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  if (path === "/api/docente/reiniciar" && req.method === "POST") {
    const b = await body(req);
    if (b.confirmacion !== "REINICIAR COHORTE")
      throw new HttpError(400, "Confirme el reinicio de la cohorte.");
    const dataset = process.env.DATASET_ID || "LAB_COHORTE_2026_1";
    if (["DEMO_SEMILLA", "HISTORICO_2022_2025"].includes(dataset))
      throw new HttpError(409, "La cohorte configurada no puede reiniciarse.");
    const counts: Record<string, number> = {};
    await c.query("BEGIN");
    try {
      for (const table of ["nota", "notificacion", "dispensacion"]) {
        const r = await c.query(
          `UPDATE hce_app.${table} SET reiniciada_en=now() WHERE dataset_id=$1 AND reiniciada_en IS NULL`,
          [dataset],
        );
        counts[table] = r.rowCount || 0;
      }
      await audit(c, req, a, {
        accion: "MODIFICACION",
        recurso_tipo: "BITACORA",
        recurso_id: "COHORTE",
        motivo: `Reinicio de ${dataset}: ${JSON.stringify(counts)}. Evidencia conservada.`,
      });
      await c.query("COMMIT");
      return { ok: true, reiniciadas: counts };
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  throw new HttpError(404, "Ruta no encontrada.");
}
