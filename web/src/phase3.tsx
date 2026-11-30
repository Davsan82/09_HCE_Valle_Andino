import React, { useContext, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Auth,
  api,
  useData,
  useReason,
  date,
  Status,
  Tag,
  Pagination,
  Link,
  download,
  presentationPath,
  HistoricalAccountEvidence,
  type Row,
} from "./shared.js";
function Heading({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">CENTRO MÉDICO VALLE ANDINO</p>
        <h1>{title}</h1>
        <p className="muted">{sub}</p>
      </div>
    </div>
  );
}
export function Pharmacy({ patientId }: { patientId?: string }) {
  const { user } = useContext(Auth),
    reason = useReason();
  const [state, setState] = useState(patientId ? "" : "PRESCRITA"),
    [page, setPage] = useState(1),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState("");
  const { data, error, reload } = useData(
    `/farmacia?paciente=${patientId || ""}&estado=${state}&pagina=${page}&${reason}`,
  );
  return (
    <>
      {!patientId && (
        <Heading
          title="Farmacia"
          sub="Prescripciones y registro de dispensación de prueba."
        />
      )}
      <div className="toolbar">
        <label>
          Estado de prescripción
          <select
            aria-label="Estado de prescripción"
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos</option>
            <option value="PRESCRITA">Pendiente de dispensar</option>
            <option value="DISPENSADA">Dispensada</option>
            <option value="ANULADA">Anulada</option>
          </select>
        </label>
      </div>
      <Status data={data} error={error} />
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      {data && (
        <section className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Paciente / atención</th>
                <th>Medicamento</th>
                <th>Indicación de prueba</th>
                <th>Estado</th>
                <th>Dispensación</th>
              </tr>
            </thead>
            <tbody>
              {data.prescripciones.map((p: Row) => (
                <tr key={p.prescripcion_id}>
                  <td>
                    <Link to={`/pacientes/${p.paciente_id}`}>
                      {p.nombre_mostrado}
                    </Link>
                    <small>
                      <code>{p.prescripcion_id}</code> ·{" "}
                      <Link to={`/atenciones/${p.atencion_id}`}>
                        {p.atencion_id}
                      </Link>
                    </small>
                  </td>
                  <td>
                    <strong>{p.medicamento}</strong>
                    <small>{p.presentacion}</small>
                  </td>
                  <td>
                    {p.dosis}
                    <small>
                      {p.via} · {p.frecuencia}
                    </small>
                  </td>
                  <td>
                    <Tag tone={p.estado === "DISPENSADA" ? "good" : "neutral"}>
                      {p.estado}
                    </Tag>
                  </td>
                  <td>
                    {p.estado === "DISPENSADA" ? (
                      <>
                        {date(p.dispensado_en)}
                        <small>{p.dispensado_por}</small>
                      </>
                    ) : [
                        "DOCENTE",
                        "SUPERADMINISTRADOR",
                        "ASISTENCIAL",
                      ].includes(user?.rol_app || "") &&
                      p.estado === "PRESCRITA" ? (
                      <button
                        disabled={!!busy}
                        onClick={async () => {
                          setBusy(p.prescripcion_id);
                          setMessage("");
                          try {
                            await api(
                              `/farmacia/${p.prescripcion_id}/dispensar?${reason}`,
                              {},
                            );
                            setMessage(
                              "Dispensación registrada en la bitácora.",
                            );
                            reload();
                          } catch (e) {
                            setMessage((e as Error).message);
                          } finally {
                            setBusy("");
                          }
                        }}
                      >
                        Dispensar
                      </button>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.prescripciones.length && (
            <p className="empty">No hay prescripciones para este filtro.</p>
          )}
          <Pagination page={page} next={data.siguiente} setPage={setPage} />
        </section>
      )}
    </>
  );
}
export function Hospitalization({ patientId }: { patientId?: string }) {
  const reason = useReason();
  const [state, setState] = useState(patientId ? "TODAS" : "ACTIVA"),
    [page, setPage] = useState(1);
  const { data, error } = useData(
    `/hospitalizacion?paciente=${patientId || ""}&estado=${state}&pagina=${page}&${reason}`,
  );
  return (
    <>
      {!patientId && (
        <Heading
          title="Hospitalización"
          sub="Camas e ingresos de demostración. Corte del caso: 31/01/2026."
        />
      )}
      <Status data={data} error={error} />
      {data && (
        <>
          {!patientId && (
            <div className="ward-grid">
              {data.servicios.map((s: Row) => (
                <section key={s.servicio_id} className="card">
                  <h2>{s.nombre}</h2>
                  <div className="bed-grid">
                    {Array.from({ length: 10 }, (_, i) => {
                      const h = data.activos.find(
                        (h: Row) =>
                          h.servicio_id === s.servicio_id && h.cama === i + 1,
                      );
                      return h ? (
                        <Link
                          className="bed occupied"
                          key={i}
                          to={`/pacientes/${h.paciente_id}`}
                          aria-label={`${s.nombre}, cama ${i + 1}, ocupada por ${h.nombre_mostrado}`}
                        >
                          <strong>{String(i + 1).padStart(2, "0")}</strong>
                          <small>{h.paciente_id}</small>
                        </Link>
                      ) : (
                        <div className="bed" key={i}>
                          <strong>{String(i + 1).padStart(2, "0")}</strong>
                          <small>Libre</small>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}
          <div className="toolbar">
            <label>
              Estado de hospitalización
              <select
                aria-label="Estado de hospitalización"
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  setPage(1);
                }}
              >
                <option value="ACTIVA">Ingresos activos al corte</option>
                <option value="ALTA">Altas</option>
                <option value="TODAS">Todos</option>
              </select>
            </label>
            <Tag tone="neutral">
              {data.activos.length} ingresos activos{" "}
              {patientId ? "del paciente" : ""}
            </Tag>
          </div>
          <section className="card table-card">
            <table>
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Servicio / cama</th>
                  <th>Ingreso</th>
                  <th>Alta</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {data.hospitalizaciones.map((h: Row) => (
                  <tr key={h.hosp_id}>
                    <td>
                      <Link to={`/pacientes/${h.paciente_id}`}>
                        {h.nombre_mostrado}
                      </Link>
                      <small>
                        <code>{h.paciente_id}</code> · {h.hosp_id}
                      </small>
                    </td>
                    <td>
                      {h.servicio}
                      <small>Cama {h.cama}</small>
                    </td>
                    <td>{date(h.ingreso)}</td>
                    <td>{h.alta ? date(h.alta) : "Ingreso activo al corte"}</td>
                    <td>
                      <Tag tone={h.estado === "ACTIVA" ? "good" : "neutral"}>
                        {h.estado}
                      </Tag>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.hospitalizaciones.length && (
              <p className="empty">Sin ingresos para este filtro.</p>
            )}
            <Pagination page={page} next={data.siguiente} setPage={setPage} />
          </section>
        </>
      )}
    </>
  );
}
export function Documents({ patientId }: { patientId?: string }) {
  const reason = useReason(),
    { data, error } = useData(
      `/documentos?paciente=${patientId || ""}&${reason}`,
    );
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState("");
  return (
    <>
      {!patientId && (
        <Heading
          title="Documentos"
          sub="Informes adjuntos de prueba con verificación de integridad."
        />
      )}
      <Status data={data} error={error} />
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      {data && (
        <section className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Informe</th>
                <th>Paciente / atención</th>
                <th>Integridad</th>
                <th>Descarga</th>
              </tr>
            </thead>
            <tbody>
              {data.documentos.map((d: Row) => (
                <tr key={d.documento_id}>
                  <td>
                    <strong>{d.nombre_archivo}</strong>
                    <small>
                      Versión {d.version} · {date(d.subido_en)}
                    </small>
                  </td>
                  <td>
                    {d.nombre_mostrado}
                    <small>
                      <Link to={`/atenciones/${d.atencion_id}`}>
                        {d.atencion_id}
                      </Link>
                    </small>
                  </td>
                  <td>
                    <small>SHA-256</small>
                    <code className="hash">{d.sha256}</code>
                  </td>
                  <td>
                    <button
                      disabled={!!busy}
                      onClick={async () => {
                        setBusy(d.documento_id);
                        setMessage("");
                        try {
                          const result = await api(
                            `/documentos/${d.documento_id}/enlace?${reason}`,
                          );
                          await download(result.url);
                          setMessage(
                            "PDF descargado. Integridad verificada y acceso registrado.",
                          );
                        } catch (e) {
                          setMessage((e as Error).message);
                        } finally {
                          setBusy("");
                        }
                      }}
                    >
                      Descargar PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.documentos.length && (
            <p className="empty">
              No hay documentos adjuntos para este paciente.
            </p>
          )}
        </section>
      )}
    </>
  );
}
export function ExportButton({ filters }: { filters: Record<string, string> }) {
  const { user } = useContext(Auth);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  if (
    !["DOCENTE", "SUPERADMINISTRADOR", "CALIDAD"].includes(user?.rol_app || "")
  )
    return null;
  return (
    <div className="export-actions">
      <button
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage("");
          try {
            await download("/api/bitacora/exportaciones", { filtros: filters });
            setMessage("Descarga lista: CSV y SHA-256 en el mismo ZIP.");
          } catch (e) {
            setMessage((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Preparando…" : "Exportar CSV y SHA-256"}
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}
export function TeacherPanel() {
  const { refresh, setReason, setTicket } = useContext(Auth);
  const location = useLocation(),
    navigate = useNavigate();
  const { data, error, reload } = useData("/docente");
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  return (
    <>
      <Heading
        title="Panel docente"
        sub="Demostraciones por perfil y operación de la cohorte."
      />
      <HistoricalAccountEvidence />
      <Status data={data} error={error} />
      {message && (
        <p className="notice" role="status">
          {message}
        </p>
      )}
      {data && (
        <>
          <section className="card">
            <h2>Cambiar de perfil</h2>
            <p className="muted">
              La sesión de demostración conserva la identidad docente y aplica
              los permisos del perfil elegido.
            </p>
            <div className="profile-grid">
              {data.perfiles.map((p: Row) => (
                <article key={p.usuario_id}>
                  <Tag tone="neutral">{p.rol_app}</Tag>
                  <p>
                    <strong>{p.nombre_mostrado}</strong>
                    <small>
                      {p.usuario_id} · {p.estado}
                    </small>
                  </p>
                  <button
                    disabled={busy || p.estado !== "ACTIVA"}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await api("/docente/perfil", {
                          usuario_id: p.usuario_id,
                        });
                        setReason("");
                        setTicket("");
                        await refresh();
                        navigate(presentationPath("/inicio", location.search));
                      } catch (e) {
                        setMessage((e as Error).message);
                        setBusy(false);
                      }
                    }}
                  >
                    Usar {p.rol_app}
                  </button>
                </article>
              ))}
            </div>
          </section>
          <section className="card">
            <h2>Datos de la cohorte</h2>
            <p>
              <code>{data.cohorte}</code>
            </p>
            <p>
              {data.acciones.notas} notas · {data.acciones.avisos} avisos ·{" "}
              {data.acciones.dispensaciones} dispensaciones registradas.
            </p>
            <p className="muted">
              El reinicio retira estas acciones de las pantallas. Conserva las
              cuentas, los datos de demostración, el histórico y toda la
              bitácora.
            </p>
            <button
              className="danger"
              disabled={busy}
              onClick={async () => {
                if (
                  !window.confirm(
                    "¿Reiniciar las acciones de esta cohorte? La bitácora y los datos de demostración se conservarán.",
                  )
                )
                  return;
                setBusy(true);
                try {
                  await api("/docente/reiniciar", {
                    confirmacion: "REINICIAR COHORTE",
                  });
                  setMessage(
                    "Cohorte reiniciada. La evidencia de auditoría se conservó.",
                  );
                  reload();
                } catch (e) {
                  setMessage((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              Reiniciar acciones de cohorte
            </button>
          </section>
          <section className="card">
            <h2>Cuentas del curso</h2>
            <p>Revise estados, bloquee cuentas o retire un bloqueo temporal.</p>
            <Link to="/usuarios">Gestionar cuentas →</Link>
          </section>
        </>
      )}
    </>
  );
}
export function Accounts() {
  const { user } = useContext(Auth),
    { data, error, reload } = useData("/usuarios");
  const [busy, setBusy] = useState(""),
    [message, setMessage] = useState("");
  return (
    <>
      <Heading
        title="Cuentas"
        sub="Estado y acceso de las cuentas del curso."
      />
      <Status data={data} error={error} />
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {data && (
        <section className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Cuenta</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Fecha de baja</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {data.cuentas.map((c: Row) => (
                <tr key={c.usuario_id}>
                  <td>
                    {c.nombre_mostrado}
                    <small>
                      {c.usuario_id}
                      {c.correo ? " · " + c.correo : ""}
                      {c.codigo_alumno ? " · Código " + c.codigo_alumno : ""}
                    </small>
                  </td>
                  <td>{c.rol_app}</td>
                  <td>
                    <Tag
                      tone={
                        c.estado === "ACTIVA"
                          ? "good"
                          : c.estado === "CESADA"
                            ? "bad"
                            : "warn"
                      }
                    >
                      {c.estado}
                    </Tag>
                  </td>
                  <td>
                    {c.fecha_baja ? date(c.fecha_baja).split(",")[0] : "—"}
                  </td>
                  <td>
                    {c.usuario_id !== user?.usuario_id &&
                      (c.rol_app !== "SUPERADMINISTRADOR" ||
                        user?.rol_app === "SUPERADMINISTRADOR") &&
                      c.estado !== "CESADA" && (
                        <button
                          className="ghost"
                          disabled={!!busy}
                          onClick={async () => {
                            setBusy(c.usuario_id);
                            try {
                              await api(
                                `/docente/cuentas/${c.usuario_id}/estado`,
                                { activa: c.estado !== "ACTIVA" },
                              );
                              setMessage(
                                "Estado actualizado. La acción quedó en la bitácora.",
                              );
                              reload();
                            } catch (e) {
                              setMessage((e as Error).message);
                            } finally {
                              setBusy("");
                            }
                          }}
                        >
                          {c.estado === "ACTIVA"
                            ? "Bloquear"
                            : "Activar y desbloquear"}
                        </button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
