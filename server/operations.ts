import type pg from "pg";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { audit, authorize, HttpError, type Account } from "./security.js";
import { documentsStore } from "./storage.js";
export const pharmacySQL = `SELECT p.prescripcion_id,p.atencion_id,p.medicamento_id,p.dosis,p.via,p.frecuencia,p.prescrito_por,
 CASE WHEN d.dispensacion_id IS NOT NULL THEN 'DISPENSADA' ELSE p.estado END AS estado,
 coalesce(d.dispensado_por,p.dispensado_por) AS dispensado_por,coalesce(d.dispensado_en,p.dispensado_en) AS dispensado_en,
 a.paciente_id,f.nombre_mostrado,m.nombre AS medicamento,m.presentacion
 FROM hce_app.prescripcion p JOIN ipress_sim.atenciones a USING(atencion_id)
 JOIN hce_app.paciente_perfil f USING(paciente_id) JOIN hce_app.medicamento m USING(medicamento_id)
 LEFT JOIN hce_app.dispensacion d ON d.prescripcion_id=p.prescripcion_id AND d.reiniciada_en IS NULL`;
export function documentSignature(
  id: string,
  expires: number,
  session: string,
) {
  const key = process.env.SESSION_SECRET;
  if (!key) throw new Error("Falta configuración de documentos");
  return createHmac("sha256", key)
    .update(`documento:${id}:${expires}:${session}`)
    .digest("hex");
}
export function validSignature(
  id: string,
  expires: number,
  signature: string,
  session: string,
  now = Date.now(),
) {
  return (
    Number.isInteger(expires) &&
    expires >= Math.floor(now / 1000) &&
    expires <= Math.floor(now / 1000) + 120 &&
    /^[a-f0-9]{64}$/.test(signature) &&
    timingSafeEqual(
      Buffer.from(signature, "hex"),
      Buffer.from(documentSignature(id, expires, session), "hex"),
    )
  );
}
export async function operations(
  c: pg.PoolClient,
  req: Request,
  a: Account,
  path: string,
) {
  const q = new URL(req.url).searchParams;
  const pid = q.get("paciente") || null;
  if (pid && !/^P\d{6}$/.test(pid))
    throw new HttpError(400, "Paciente no válido.");
  if (path === "/api/farmacia" && req.method === "GET") {
    await authorize(c, req, a, "PRESCRIPCION", "LISTA", pid || undefined);
    const values: unknown[] = [];
    const where = ["true"];
    if (pid) {
      values.push(pid);
      where.push(`a.paciente_id=$${values.length}`);
    }
    const state = q.get("estado");
    if (state) {
      if (!["PRESCRITA", "DISPENSADA", "ANULADA"].includes(state))
        throw new HttpError(400, "Estado no válido.");
      values.push(state);
      where.push(
        `(CASE WHEN d.dispensacion_id IS NOT NULL THEN 'DISPENSADA' ELSE p.estado END)=$${values.length}`,
      );
    }
    const page = Math.max(
      1,
      Math.min(1000, Math.floor(Number(q.get("pagina")) || 1)),
    );
    values.push((page - 1) * 20);
    const { rows } = await c.query(
      pharmacySQL +
        ` WHERE ${where.join(" AND ")} ORDER BY p.atencion_id DESC,p.prescripcion_id LIMIT 21 OFFSET $${values.length}`,
      values,
    );
    for (const r of rows.slice(0, 20))
      await audit(c, req, a, {
        accion: "LECTURA",
        recurso_tipo: "PRESCRIPCION",
        recurso_id: r.prescripcion_id,
        paciente_id: r.paciente_id,
        atencion_id: r.atencion_id,
        motivo: q.get("motivo") || undefined,
      });
    return {
      prescripciones: rows.slice(0, 20),
      siguiente: rows.length > 20,
      pagina: page,
    };
  }
  const dispense = path.match(
    /^\/api\/farmacia\/([A-Za-z0-9_-]{1,60})\/dispensar$/,
  );
  if (dispense && req.method === "POST") {
    const id = dispense[1];
    const {
      rows: [p],
    } = await c.query(pharmacySQL + " WHERE p.prescripcion_id=$1", [id]);
    if (!p) throw new HttpError(404, "Prescripción no encontrada.");
    await authorize(
      c,
      req,
      a,
      "PRESCRIPCION",
      id,
      p.paciente_id,
      p.atencion_id,
    );
    if (!["ASISTENCIAL", "DOCENTE", "SUPERADMINISTRADOR"].includes(a.rol_app)) {
      await audit(c, req, a, {
        accion: "ACCESO_DENEGADO",
        recurso_tipo: "PRESCRIPCION",
        recurso_id: id,
        paciente_id: p.paciente_id,
        atencion_id: p.atencion_id,
        resultado: "DENEGADO",
      });
      throw new HttpError(
        403,
        "No tiene permiso para dispensar. El intento quedó registrado.",
      );
    }
    await c.query("BEGIN");
    try {
      const {
        rows: [baseline],
      } = await c.query(
        "SELECT estado FROM hce_app.prescripcion WHERE prescripcion_id=$1 FOR UPDATE",
        [id],
      );
      const already = await c.query(
        "SELECT dispensacion_id FROM hce_app.dispensacion WHERE prescripcion_id=$1 AND reiniciada_en IS NULL",
        [id],
      );
      if (baseline.estado !== "PRESCRITA" || already.rowCount)
        throw new HttpError(
          409,
          "La prescripción ya no está pendiente de dispensación.",
        );
      await c.query(
        "INSERT INTO hce_app.dispensacion(prescripcion_id,dispensado_por,dataset_id) VALUES($1,$2,$3)",
        [id, a.usuario_id, process.env.DATASET_ID || "LAB_COHORTE_2026_1"],
      );
      await audit(c, req, a, {
        accion: "MODIFICACION",
        recurso_tipo: "PRESCRIPCION",
        recurso_id: id,
        paciente_id: p.paciente_id,
        atencion_id: p.atencion_id,
        motivo: "Dispensación registrada",
      });
      await c.query("COMMIT");
      return { ok: true };
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  if (path === "/api/hospitalizacion" && req.method === "GET") {
    await authorize(c, req, a, "HOSPITALIZACION", "LISTA", pid || undefined);
    const { rows: all } = await c.query(
      `SELECT h.hosp_id,h.paciente_id,h.servicio_id,h.cama,h.ingreso,h.alta,h.estado,p.nombre_mostrado,s.nombre AS servicio
  FROM hce_app.hospitalizacion h JOIN hce_app.paciente_perfil p USING(paciente_id) JOIN ipress_sim.servicios s USING(servicio_id)
  WHERE ($1::text IS NULL OR h.paciente_id=$1) ORDER BY (h.estado='ACTIVA') DESC,h.ingreso DESC`,
      [pid],
    );
    const { rows: services } = await c.query(
      "SELECT servicio_id,nombre FROM ipress_sim.servicios WHERE servicio_id<>'S05' ORDER BY servicio_id",
    );
    const state = q.get("estado") || "ACTIVA";
    if (!["ACTIVA", "ALTA", "TODAS"].includes(state))
      throw new HttpError(400, "Estado no válido.");
    const page = Math.max(1, Math.floor(Number(q.get("pagina")) || 1));
    const filtered = all.filter((h) => state === "TODAS" || h.estado === state);
    const shown = filtered.slice((page - 1) * 20, page * 20);
    const active = all.filter((h) => h.estado === "ACTIVA");
    for (const r of [
      ...new Map([...active, ...shown].map((h) => [h.hosp_id, h])).values(),
    ])
      await audit(c, req, a, {
        accion: "LECTURA",
        recurso_tipo: "HOSPITALIZACION",
        recurso_id: r.hosp_id,
        paciente_id: r.paciente_id,
        motivo: q.get("motivo") || undefined,
      });
    return {
      hospitalizaciones: shown,
      siguiente: filtered.length > page * 20,
      pagina: page,
      activos: active,
      servicios: services,
      corte: "31/01/2026",
    };
  }
  if (path === "/api/documentos" && req.method === "GET") {
    await authorize(c, req, a, "DOCUMENTO", "LISTA", pid || undefined);
    const { rows } = await c.query(
      `SELECT d.documento_id,d.atencion_id,d.tipo,d.nombre_archivo,d.sha256,d.version,d.subido_en,a.paciente_id,p.nombre_mostrado
  FROM hce_app.documento d JOIN ipress_sim.atenciones a USING(atencion_id) JOIN hce_app.paciente_perfil p USING(paciente_id)
  WHERE ($1::text IS NULL OR a.paciente_id=$1) ORDER BY d.atencion_id`,
      [pid],
    );
    for (const r of rows)
      await audit(c, req, a, {
        accion: "LECTURA",
        recurso_tipo: "DOCUMENTO",
        recurso_id: r.documento_id,
        paciente_id: r.paciente_id,
        atencion_id: r.atencion_id,
        motivo: q.get("motivo") || undefined,
      });
    return { documentos: rows };
  }
  const doc = path.match(
    /^\/api\/documentos\/([A-Za-z0-9_-]{1,60})\/(enlace|archivo)$/,
  );
  if (doc && req.method === "GET") {
    const {
      rows: [d],
    } = await c.query(
      "SELECT d.*,a.paciente_id FROM hce_app.documento d JOIN ipress_sim.atenciones a USING(atencion_id) WHERE documento_id=$1",
      [doc[1]],
    );
    if (!d) throw new HttpError(404, "Documento no encontrado.");
    await authorize(
      c,
      req,
      a,
      "DOCUMENTO",
      d.documento_id,
      d.paciente_id,
      d.atencion_id,
    );
    if (doc[2] === "enlace") {
      const expires = Math.floor(Date.now() / 1000) + 60;
      const params = new URLSearchParams({
        expira: String(expires),
        firma: documentSignature(d.documento_id, expires, a.sesion_id),
      });
      for (const key of ["motivo", "ticket"])
        if (q.get(key)) params.set(key, q.get(key)!);
      await audit(c, req, a, {
        accion: "LECTURA",
        recurso_tipo: "DOCUMENTO",
        recurso_id: d.documento_id,
        paciente_id: d.paciente_id,
        atencion_id: d.atencion_id,
        motivo: "Enlace de descarga temporal",
      });
      return {
        url: `/api/documentos/${d.documento_id}/archivo?${params}`,
        expira: expires,
      };
    }
    if (
      !validSignature(
        d.documento_id,
        Number(q.get("expira")),
        q.get("firma") || "",
        a.sesion_id,
      )
    ) {
      await audit(c, req, a, {
        accion: "ACCESO_DENEGADO",
        recurso_tipo: "DOCUMENTO",
        recurso_id: d.documento_id,
        paciente_id: d.paciente_id,
        atencion_id: d.atencion_id,
        resultado: "DENEGADO",
        motivo: "Enlace vencido o firma no válida",
      });
      throw new HttpError(
        403,
        "El enlace venció o no es válido. Solicite uno nuevo.",
      );
    }
    const bytes = await documentsStore().get(d.blob_key, {
      type: "arrayBuffer",
    });
    if (!bytes)
      throw new HttpError(
        404,
        "El archivo no está disponible. Consulte al docente.",
      );
    if (
      createHash("sha256").update(new Uint8Array(bytes)).digest("hex") !==
      d.sha256
    ) {
      await audit(c, req, a, {
        accion: "LECTURA",
        recurso_tipo: "DOCUMENTO",
        recurso_id: d.documento_id,
        paciente_id: d.paciente_id,
        atencion_id: d.atencion_id,
        resultado: "ERROR",
        motivo: "Integridad SHA-256 no conforme",
      });
      throw new HttpError(
        409,
        "La integridad del archivo no es conforme. Consulte al docente.",
      );
    }
    await audit(c, req, a, {
      accion: "LECTURA",
      recurso_tipo: "DOCUMENTO",
      recurso_id: d.documento_id,
      paciente_id: d.paciente_id,
      atencion_id: d.atencion_id,
      motivo: "Descarga de PDF; integridad verificada",
    });
    return new Response(bytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${d.nombre_archivo.replace(/[^a-zA-Z0-9_.-]/g, "_")}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  throw new HttpError(404, "Ruta no encontrada.");
}
