import type pg from "pg";
import {
  audit,
  authorize,
  body,
  HttpError,
  validId,
  type Account,
} from "./security.js";
export const patientSQL = `SELECT p.paciente_id,p.anio_nacimiento,p.sexo_registrado,p.zona,f.nombre_mostrado,f.documento_demo,f.grupo_sanguineo,f.alergias
 FROM ipress_sim.pacientes p JOIN hce_app.paciente_perfil f USING(paciente_id)`;
export const attentionSQL = `SELECT a.*,s.nombre AS servicio,c.nombre_mostrado AS profesional,d.etiqueta AS diagnostico,
 (a.diagnostico_codigo IS NOT NULL AND a.plan_registrado AND a.firma_usuario_id IS NOT NULL) AS completa,
 (a.cierre IS NOT NULL AND a.cierre>=a.inicio AND a.cierre<=a.inicio+interval '24 hours') AS cierre_24h
 FROM ipress_sim.atenciones a JOIN ipress_sim.servicios s USING(servicio_id)
 LEFT JOIN hce_app.cuenta c ON c.usuario_id=a.profesional_id LEFT JOIN hce_app.catalogo_diagnostico d ON d.codigo=a.diagnostico_codigo`;
export const resultSQL = `SELECT r.*,a.paciente_id,a.servicio_id,s.nombre AS servicio,p.nombre AS prueba_nombre,p.loinc,p.unidad,
 coalesce(n.momento,r.notificado AT TIME ZONE 'America/Lima') AS aviso_momento,coalesce(n.receptor_id,r.receptor_id) AS aviso_receptor,
 c.nombre_mostrado AS receptor_nombre,
 extract(epoch FROM (coalesce(n.momento,r.notificado AT TIME ZONE 'America/Lima')-(r.validado AT TIME ZONE 'America/Lima')))/60 AS minutos
 FROM ipress_sim.resultados r JOIN ipress_sim.atenciones a USING(atencion_id) JOIN ipress_sim.servicios s USING(servicio_id)
 JOIN hce_app.catalogo_prueba p ON p.codigo=r.prueba
 LEFT JOIN LATERAL (SELECT momento,receptor_id FROM hce_app.notificacion WHERE resultado_id=r.resultado_id ORDER BY momento DESC LIMIT 1) n ON true
 LEFT JOIN hce_app.cuenta c ON c.usuario_id=coalesce(n.receptor_id,r.receptor_id)`;
export async function patient(c: pg.PoolClient, id: string) {
  const {
    rows: [p],
  } = await c.query(patientSQL + " WHERE p.paciente_id=$1", [id]);
  if (!p) throw new HttpError(404, "Paciente no encontrado.");
  return p;
}
export async function attention(c: pg.PoolClient, id: string) {
  const {
    rows: [a],
  } = await c.query(attentionSQL + " WHERE a.atencion_id=$1", [id]);
  if (!a) throw new HttpError(404, "Atención no encontrada.");
  return a;
}
export async function result(c: pg.PoolClient, id: string) {
  const {
    rows: [r],
  } = await c.query(resultSQL + " WHERE r.resultado_id=$1", [id]);
  if (!r) throw new HttpError(404, "Resultado no encontrado.");
  return r;
}
const administrative = (p: Record<string, unknown>) =>
  Object.fromEntries(
    [
      "paciente_id",
      "anio_nacimiento",
      "sexo_registrado",
      "zona",
      "nombre_mostrado",
      "documento_demo",
    ].map((key) => [key, p[key]]),
  );
const read = async (
  c: pg.PoolClient,
  req: Request,
  a: Account,
  type: string,
  id: string,
  p?: string,
  t?: string,
) =>
  audit(c, req, a, {
    accion: "LECTURA",
    recurso_tipo: type,
    recurso_id: id,
    paciente_id: p,
    atencion_id: t,
    motivo: new URL(req.url).searchParams.get("motivo") || undefined,
  });
export async function clinical(
  c: pg.PoolClient,
  req: Request,
  a: Account,
  path: string,
) {
  const url = new URL(req.url);
  const q = url.searchParams;
  if (path === "/api/inicio" && req.method === "GET") {
    await authorize(c, req, a, "ADMINISTRATIVO", "RECIENTES");
    const { rows } = await c.query(
      `SELECT p.paciente_id,p.nombre_mostrado,max(e.ocurrido_en) AS momento FROM hce_audit.v_eventos e
  JOIN hce_app.paciente_perfil p USING(paciente_id) WHERE e.actor_id=$1 AND e.accion='LECTURA'
  AND e.recurso_tipo IN ('PACIENTE','ATENCION') GROUP BY p.paciente_id,p.nombre_mostrado ORDER BY momento DESC LIMIT 5`,
      [a.usuario_id],
    );
    await read(c, req, a, "PACIENTE", "RECIENTES");
    return { recientes: rows };
  }
  if (path === "/api/pacientes" && req.method === "GET") {
    await authorize(c, req, a, "ADMINISTRATIVO", "BUSQUEDA");
    const search = (q.get("q") || "").trim();
    const page = Math.max(1, Math.min(500, Number(q.get("pagina")) || 1));
    if (
      search.length < 3 ||
      search.length > 80 ||
      !/^[\p{L}\p{N} ._-]+$/u.test(search)
    )
      throw new HttpError(
        400,
        "Ingrese de 3 a 80 letras o números para buscar.",
      );
    const { rows } = await c.query(
      patientSQL +
        ` WHERE p.paciente_id ILIKE $1 OR f.nombre_mostrado ILIKE $1 ORDER BY p.paciente_id LIMIT 21 OFFSET $2`,
      ["%" + search + "%", (page - 1) * 20],
    );
    await read(c, req, a, "PACIENTE", "BUSQUEDA");
    return {
      pacientes: rows.slice(0, 20).map(administrative),
      siguiente: rows.length > 20,
      pagina: page,
    };
  }
  const pm = path.match(/^\/api\/pacientes\/(P[^/]+)(\/historia)?$/);
  if (pm && req.method === "GET") {
    const id = validId(pm[1], "P");
    const p = await patient(c, id);
    await authorize(c, req, a, pm[2] ? "PACIENTE" : "ADMINISTRATIVO", id, id);
    await read(c, req, a, "PACIENTE", id, id);
    if (!pm[2]) return { paciente: administrative(p) };
    const { rows: attentions } = await c.query(
      attentionSQL + " WHERE a.paciente_id=$1 ORDER BY a.inicio DESC LIMIT 100",
      [id],
    );
    const { rows: results } = await c.query(
      resultSQL + " WHERE a.paciente_id=$1 ORDER BY r.validado DESC LIMIT 100",
      [id],
    );
    for (const r of results)
      await read(c, req, a, "RESULTADO", r.resultado_id, id, r.atencion_id);
    return { paciente: p, atenciones: attentions, resultados: results };
  }
  const am = path.match(/^\/api\/atenciones\/(A[^/]+)(\/notas)?$/);
  if (am) {
    const id = validId(am[1], "A");
    const t = await attention(c, id);
    await authorize(c, req, a, "ATENCION", id, t.paciente_id, id);
    if (!am[2] && req.method === "GET") {
      const p = await patient(c, t.paciente_id);
      const { rows: results } = await c.query(
        resultSQL + " WHERE r.atencion_id=$1 ORDER BY r.validado",
        [id],
      );
      const { rows: notes } = await c.query(
        "SELECT n.nota_id,n.texto,n.creada,c.nombre_mostrado AS autor FROM hce_app.nota n JOIN hce_app.cuenta c ON c.usuario_id=n.autor_id WHERE atencion_id=$1 ORDER BY creada",
        [id],
      );
      await read(c, req, a, "ATENCION", id, p.paciente_id, id);
      for (const r of results)
        await read(c, req, a, "RESULTADO", r.resultado_id, p.paciente_id, id);
      return { paciente: p, atencion: t, resultados: results, notas: notes };
    }
    if (am[2] && req.method === "POST") {
      if (!["ASISTENCIAL", "DOCENTE"].includes(a.rol_app)) {
        await audit(c, req, a, {
          accion: "ACCESO_DENEGADO",
          recurso_tipo: "ATENCION",
          recurso_id: id,
          paciente_id: t.paciente_id,
          atencion_id: id,
          resultado: "DENEGADO",
          regla: `MAT-ROL-06:${a.rol_app}:nota`,
        });
        throw new HttpError(
          403,
          "No tiene permiso para registrar notas. El intento quedó registrado.",
        );
      }
      const b = await body(req);
      if (
        typeof b.texto !== "string" ||
        !b.texto.trim() ||
        b.texto.length > 10000
      )
        throw new HttpError(400, "Escriba una nota de 1 a 10.000 caracteres.");
      await c.query("BEGIN");
      try {
        const {
          rows: [note],
        } = await c.query(
          "INSERT INTO hce_app.nota(atencion_id,autor_id,texto,dataset_id) VALUES($1,$2,$3,$4) RETURNING nota_id",
          [
            id,
            a.usuario_id,
            b.texto.trim(),
            process.env.DATASET_ID || "LAB_COHORTE_2026_1",
          ],
        );
        await audit(c, req, a, {
          accion: "CREACION",
          recurso_tipo: "ATENCION",
          recurso_id: id,
          paciente_id: t.paciente_id,
          atencion_id: id,
          motivo: "Nota de evolución",
        });
        await c.query("COMMIT");
        return note;
      } catch (e) {
        await c.query("ROLLBACK");
        throw e;
      }
    }
  }
  if (path === "/api/laboratorio" && req.method === "GET") {
    await authorize(c, req, a, "RESULTADO", "LISTA");
    const values: unknown[] = [];
    const where = ["true"];
    if (q.get("criticos") === "1") where.push("r.es_critico");
    for (const [param, column, pattern] of [
      ["paciente", "a.paciente_id", /^P\d{6}$/],
      ["servicio", "a.servicio_id", /^S\d{2}$/],
      ["desde", "r.validado::date", /^\d{4}-\d{2}-\d{2}$/],
      ["hasta", "r.validado::date", /^\d{4}-\d{2}-\d{2}$/],
    ] as const) {
      const value = q.get(param);
      if (value) {
        if (!pattern.test(value)) throw new HttpError(400, "Filtro no válido.");
        values.push(value);
        where.push(
          `${column}${param === "desde" ? ">=" : param === "hasta" ? "<=" : "="}$${values.length}`,
        );
      }
    }
    const page = Math.max(1, Math.min(1000, Number(q.get("pagina")) || 1));
    values.push((page - 1) * 20);
    const { rows } = await c.query(
      resultSQL +
        ` WHERE ${where.join(" AND ")} ORDER BY r.validado DESC,r.resultado_id LIMIT 21 OFFSET $${values.length}`,
      values,
    );
    for (const r of rows.slice(0, 20))
      await read(
        c,
        req,
        a,
        "RESULTADO",
        r.resultado_id,
        r.paciente_id,
        r.atencion_id,
      );
    return {
      resultados: rows.slice(0, 20),
      siguiente: rows.length > 20,
      pagina: page,
    };
  }
  const nm = path.match(/^\/api\/laboratorio\/(R[^/]+)\/aviso$/);
  if (nm && req.method === "POST") {
    const r = await result(c, validId(nm[1], "R"));
    await authorize(
      c,
      req,
      a,
      "RESULTADO",
      r.resultado_id,
      r.paciente_id,
      r.atencion_id,
    );
    if (!["ASISTENCIAL", "CALIDAD", "DOCENTE"].includes(a.rol_app)) {
      await audit(c, req, a, {
        accion: "ACCESO_DENEGADO",
        recurso_tipo: "RESULTADO",
        recurso_id: r.resultado_id,
        paciente_id: r.paciente_id,
        atencion_id: r.atencion_id,
        resultado: "DENEGADO",
      });
      throw new HttpError(
        403,
        "No tiene permiso para registrar avisos. El intento quedó registrado.",
      );
    }
    const b = await body(req);
    if (typeof b.receptor_id !== "string")
      throw new HttpError(400, "Seleccione el receptor.");
    const {
      rows: [recipient],
    } = await c.query(
      "SELECT usuario_id FROM hce_app.cuenta WHERE usuario_id=$1 AND activa AND rol_app='ASISTENCIAL' AND (fecha_baja IS NULL OR fecha_baja>=current_date)",
      [b.receptor_id],
    );
    if (!recipient || !r.es_critico)
      throw new HttpError(400, "Receptor o resultado no válido.");
    await c.query("BEGIN");
    try {
      await c.query(
        "INSERT INTO hce_app.notificacion(resultado_id,notificado_por,receptor_id,momento,dataset_id) VALUES($1,$2,$3,now(),$4)",
        [
          r.resultado_id,
          a.usuario_id,
          b.receptor_id,
          process.env.DATASET_ID || "LAB_COHORTE_2026_1",
        ],
      );
      await audit(c, req, a, {
        accion: "CREACION",
        recurso_tipo: "RESULTADO",
        recurso_id: r.resultado_id,
        paciente_id: r.paciente_id,
        atencion_id: r.atencion_id,
        motivo: "Aviso de resultado crítico",
      });
      await c.query("COMMIT");
      return { ok: true };
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    }
  }
  if (path === "/api/bitacora" && req.method === "GET") {
    await authorize(c, req, a, "BITACORA", q.get("atencion") || "LISTA");
    const values: unknown[] = [];
    const where = ["true"];
    if (["ASISTENCIAL", "ESTUDIANTE"].includes(a.rol_app)) {
      values.push(a.usuario_id);
      where.push(`b.actor=$${values.length}`);
    }
    for (const [param, column] of [
      ["atencion", "atencion_id"],
      ["actor", "actor"],
      ["rol", "rol"],
      ["accion", "accion"],
      ["resultado", "resultado"],
      ["origen", "origen"],
    ] as const) {
      const value = q.get(param);
      if (value) {
        if (value.length > 50) throw new HttpError(400, "Filtro no válido.");
        values.push(value);
        where.push(`b.${column}=$${values.length}`);
      }
    }
    for (const param of ["desde", "hasta"]) {
      const value = q.get(param);
      if (value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
          throw new HttpError(400, "Fecha no válida.");
        values.push(value);
        where.push(
          `(b.momento AT TIME ZONE 'America/Lima')::date ${param === "desde" ? ">=" : "<="} $${values.length}::date`,
        );
      }
    }
    const page = Math.max(1, Math.min(5000, Number(q.get("pagina")) || 1));
    values.push((page - 1) * 50);
    const { rows } = await c.query(
      `SELECT b.*,coalesce(c.nombre_mostrado,b.actor) AS nombre_mostrado,c.fecha_baja FROM hce_audit.v_bitacora_unificada b LEFT JOIN hce_app.cuenta c ON c.usuario_id=b.actor WHERE ${where.join(" AND ")} ORDER BY b.momento DESC,b.evento_id LIMIT 51 OFFSET $${values.length}`,
      values,
    );
    await read(c, req, a, "BITACORA", q.get("atencion") || "LISTA");
    return {
      eventos: rows.slice(0, 50),
      siguiente: rows.length > 50,
      pagina: page,
    };
  }
  if (path === "/api/catalogos" && req.method === "GET") {
    const { rows: servicios } = await c.query(
      "SELECT servicio_id,nombre FROM ipress_sim.servicios ORDER BY servicio_id",
    );
    const { rows: receptores } = await c.query(
      "SELECT usuario_id,nombre_mostrado FROM hce_app.cuenta WHERE rol_app='ASISTENCIAL' AND activa ORDER BY usuario_id",
    );
    await read(c, req, a, "CUENTA", "CATALOGOS");
    return { servicios, receptores };
  }
  throw new HttpError(404, "Ruta no encontrada.");
}
