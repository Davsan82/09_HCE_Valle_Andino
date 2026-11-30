import type pg from "pg";
import type {
  Patient,
  Encounter,
  Observation,
  Communication,
  AuditEvent,
  Bundle,
} from "fhir/r4.js";
import { patient, attention, result, resultSQL } from "./clinical.js";
import {
  audit,
  authorize,
  HttpError,
  validId,
  type Account,
} from "./security.js";
const iso = (value: string | Date) => new Date(value).toISOString();
export async function fhir(
  c: pg.PoolClient,
  req: Request,
  a: Account,
  path: string,
) {
  const url = new URL(req.url);
  const [type, id] = path.replace("/api/fhir/", "").split("/");
  await authorize(c, req, a, "FHIR", id || type);
  let resource: Patient | Encounter | Observation | Communication | Bundle;
  let pid: string | undefined;
  let aid: string | undefined;
  if (type === "Patient" && id) {
    const p = await patient(c, validId(id, "P"));
    pid = id;
    resource = {
      resourceType: "Patient",
      id,
      identifier: [{ system: "urn:valleandino:paciente", value: id }],
      name: [{ text: p.nombre_mostrado }],
      gender:
        p.sexo_registrado === "F"
          ? "female"
          : p.sexo_registrado === "M"
            ? "male"
            : "unknown",
      birthDate: String(p.anio_nacimiento),
    };
  } else if (type === "Encounter" && id) {
    const t = await attention(c, validId(id, "A"));
    pid = t.paciente_id;
    aid = id;
    resource = {
      resourceType: "Encounter",
      id,
      status: t.cierre ? "finished" : "in-progress",
      class: {
        system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
        code: t.canal === "TELECONSULTA" ? "VR" : "AMB",
      },
      subject: { reference: "Patient/" + t.paciente_id },
      participant: [
        { individual: { reference: "Practitioner/" + t.profesional_id } },
      ],
      period: {
        start: iso(t.inicio),
        ...(t.cierre ? { end: iso(t.cierre) } : {}),
      },
    };
  } else if (type === "Observation") {
    const make = (r: Record<string, any>): Observation => ({
      resourceType: "Observation",
      id: r.resultado_id,
      status: "final",
      code: {
        coding: [
          {
            system: "http://loinc.org",
            code: r.loinc,
            display:
              r.loinc === "2823-3"
                ? "Potasio en suero o plasma"
                : r.prueba_nombre,
          },
        ],
      },
      subject: { reference: "Patient/" + r.paciente_id },
      encounter: { reference: "Encounter/" + r.atencion_id },
      issued: iso(r.validado),
      ...(r.es_critico
        ? {
            interpretation: [
              {
                coding: [
                  {
                    system:
                      "http://terminology.hl7.org/CodeSystem/v3-ObservationInterpretation",
                    code: "AA",
                  },
                ],
              },
            ],
          }
        : {}),
      dataAbsentReason: {
        coding: [
          {
            system: "http://terminology.hl7.org/CodeSystem/data-absent-reason",
            code: "unknown",
          },
        ],
        text: "Valor no incluido en los datos de prueba",
      },
    });
    if (id) {
      const r = await result(c, validId(id, "R"));
      pid = r.paciente_id;
      aid = r.atencion_id;
      resource = make(r);
    } else {
      pid = validId(url.searchParams.get("patient") || "", "P");
      await patient(c, pid);
      const { rows } = await c.query(
        resultSQL + " WHERE a.paciente_id=$1 ORDER BY r.resultado_id LIMIT 100",
        [pid],
      );
      resource = {
        resourceType: "Bundle",
        type: "searchset",
        total: rows.length,
        entry: rows.map((r) => ({
          fullUrl: `urn:valleandino:Observation:${r.resultado_id}`,
          resource: make(r),
        })),
      };
    }
  } else if (type === "Communication" && !id) {
    const rid = validId(url.searchParams.get("about") || "", "R");
    const r = await result(c, rid);
    pid = r.paciente_id;
    aid = r.atencion_id;
    if (!r.aviso_momento)
      throw new HttpError(404, "No hay aviso registrado para este resultado.");
    resource = {
      resourceType: "Communication",
      id: "N-" + rid,
      status: "completed",
      subject: { reference: "Patient/" + pid },
      encounter: { reference: "Encounter/" + aid },
      about: [{ reference: "Observation/" + rid }],
      sent: iso(r.aviso_momento),
      recipient: [{ reference: "Practitioner/" + r.aviso_receptor }],
    };
  } else if (type === "AuditEvent" && !id) {
    aid = validId(url.searchParams.get("entity") || "", "A");
    const t = await attention(c, aid);
    pid = t.paciente_id;
    const own = ["ESTUDIANTE", "ASISTENCIAL"].includes(a.rol_app);
    const { rows } = await c.query(
      "SELECT * FROM hce_audit.v_bitacora_unificada WHERE atencion_id=$1 AND ($2::text IS NULL OR actor=$2) ORDER BY momento DESC LIMIT 100",
      [aid, own ? a.usuario_id : null],
    );
    const entries = rows.map((e): AuditEvent => ({
      resourceType: "AuditEvent",
      id: e.evento_id,
      type: {
        system: "http://dicom.nema.org/resources/ontology/DCM",
        code: "110110",
        display: "Patient Record",
      },
      recorded: iso(e.momento),
      action:
        e.accion === "LECTURA" ? "R" : e.accion === "CREACION" ? "C" : "U",
      outcome: e.resultado === "EXITO" ? "0" : "8",
      agent: [
        { who: { reference: "Practitioner/" + e.actor }, requestor: true },
      ],
      source: { observer: { reference: "Device/hce-valle-andino" } },
      entity: [{ what: { reference: "Encounter/" + aid } }],
    }));
    resource = {
      resourceType: "Bundle",
      type: "searchset",
      total: entries.length,
      entry: entries.map((r) => ({ resource: r })),
    };
  } else throw new HttpError(404, "Recurso FHIR no encontrado.");
  await audit(c, req, a, {
    accion: "LECTURA",
    recurso_tipo: "FHIR",
    recurso_id: resource.id || type,
    paciente_id: pid,
    atencion_id: aid,
    motivo: url.searchParams.get("motivo") || undefined,
  });
  return resource;
}
