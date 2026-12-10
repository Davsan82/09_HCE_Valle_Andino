import React, { useContext, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import "./style.css";
import {
  Auth,
  api,
  useData,
  useReason,
  date,
  ErrorBox,
  Status,
  Tag,
  Pagination,
  Link,
  NavLink,
  type Row,
  type User,
  presentationPath,
  HistoricalAccountEvidence,
} from "./shared.js";
import {
  Pharmacy,
  Hospitalization,
  Documents,
  TeacherPanel,
  Accounts,
  ExportButton,
} from "./phase3.js";
function Banner({ p, clinical = true }: { p: Row; clinical?: boolean }) {
  return (
    <section className="patient-banner">
      <div>
        <span className="eyebrow">IDENTIFICACIÓN DEL PACIENTE</span>
        <h2>{p.nombre_mostrado}</h2>
        <code>{p.paciente_id}</code>{" "}
        <span className="muted">· Documento de prueba {p.documento_demo}</span>
      </div>
      <div className="patient-facts">
        <span>
          {new Date().getFullYear() - p.anio_nacimiento} años aprox. ·{" "}
          {p.sexo_registrado}
        </span>
        {clinical && <strong>Grupo {p.grupo_sanguineo}</strong>}
        {clinical && (
          <Tag tone={p.alergias?.length ? "bad" : "neutral"}>
            {p.alergias?.length
              ? "Alergias: " + p.alergias.join(", ")
              : "Sin alergias registradas"}
          </Tag>
        )}
      </div>
    </section>
  );
}
function Login() {
  const { user, refresh } = useContext(Auth);
  const [login, setLogin] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  if (user)
    return (
      <Navigate to={user.debe_cambiar_clave ? "/clave" : "/inicio"} replace />
    );
  return (
    <div className="login-page">
      <section className="login-intro">
        <img
          className="brand-mark"
          src="/favicon.svg"
          alt=""
          width="58"
          height="58"
        />
        <p className="eyebrow">CENTRO MÉDICO</p>
        <h1>Valle Andino</h1>
        <p>Historia clínica electrónica</p>
        <img
          className="welcome-art"
          src="/valle-andino.svg"
          alt="Ilustración de un centro de salud entre montañas andinas"
          width="960"
          height="560"
        />
        <div className="login-line" />
        <p className="muted">
          Un espacio para aprender a revisar
          <br />
          la información y sus controles.
        </p>
        <small>Curso PSMA01469 · Universidad Continental</small>
      </section>
      <main className="login-card">
        <Tag>Entorno seguro</Tag>
        <h2>Ingreso a la HCE</h2>
        <p className="muted">Use la cuenta entregada por el docente.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            try {
              await api("/auth/ingreso", { login, password });
              setPassword("");
              await refresh();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Usuario
            <input
              autoComplete="username"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              maxLength={254}
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              maxLength={128}
            />
          </label>
          {error && <ErrorBox message={error} />}
          <button disabled={busy}>{busy ? "Ingresando…" : "Ingresar"}</button>
        </form>
        <p className="notice">
          Datos de prueba del curso PSMA01469.
          <br />
          Uso exclusivo para enseñanza.
        </p>
      </main>
    </div>
  );
}
function ChangePassword() {
  const { refresh, user } = useContext(Auth);
  const navigate = useNavigate();
  const [actual, setActual] = useState(""),
    [nueva, setNueva] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <section className="card narrow">
      <h1>Actualice su contraseña</h1>
      <p>
        Elija una frase de 15 a 128 caracteres. No use una contraseña común.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          try {
            await api("/auth/clave", { actual, nueva });
            await refresh();
            setActual("");
            setNueva("");
            navigate("/inicio");
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Contraseña actual
          <input
            type="password"
            autoComplete="current-password"
            required
            value={actual}
            onChange={(e) => setActual(e.target.value)}
          />
        </label>
        <label>
          Nueva contraseña
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={15}
            maxLength={128}
            value={nueva}
            onChange={(e) => setNueva(e.target.value)}
          />
        </label>
        {error && <ErrorBox message={error} />}
        <button disabled={busy}>Guardar contraseña</button>
      </form>
      {user?.debe_cambiar_clave && (
        <button
          className="ghost"
          disabled={busy}
          onClick={async () => {
            await api("/auth/salir", {});
            await refresh();
          }}
        >
          Cerrar sesión
        </button>
      )}
    </section>
  );
}
function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modeParams, setModeParams] = useSearchParams();
  const navigate = useNavigate();
  const presentation = modeParams.get("presentacion") === "1";
  const [accountError, setAccountError] = useState("");
  const { user, reason, setReason, ticket, setTicket, refresh } =
    useContext(Auth);
  if (!user) return <Navigate to="/ingreso" replace />;
  if (user.debe_cambiar_clave)
    return (
      <div className="password-page">
        <ChangePassword />
      </div>
    );
  const clinical = user.rol_app !== "ADMISION";
  const manager = ["DOCENTE", "SUPERADMINISTRADOR"].includes(user.rol_app);
  return (
    <div className={presentation ? "app presentation" : "app"}>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <div className="mobile-toolbar">
        <Link to="/inicio" className="mobile-brand">
          <img src="/favicon.svg" alt="" width="32" height="32" /> Valle Andino
        </Link>
        <button
          className="ghost"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Cerrar menú" : "Menú ☰"}
        </button>
      </div>
      <aside
        id="main-menu"
        className={menuOpen ? "menu-open" : ""}
        aria-label="Navegación principal"
        onKeyDown={(e) => {
          if (e.key === "Escape") setMenuOpen(false);
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setMenuOpen(false);
        }}
      >
        <Link className="brand" to="/inicio">
          <img
            className="brand-mark"
            src="/favicon.svg"
            alt=""
            width="42"
            height="42"
          />
          <span>
            Valle Andino<small>Historia clínica electrónica</small>
          </span>
        </Link>
        <div className="nav-label">ESPACIO DE TRABAJO</div>
        <nav>
          <NavLink to="/inicio">
            ◫ <span>Inicio</span>
          </NavLink>
          <NavLink to="/admision">
            ⌕ <span>Admisión y pacientes</span>
          </NavLink>
          {clinical && (
            <NavLink to="/laboratorio">
              ◉ <span>Laboratorio</span>
            </NavLink>
          )}
          {user.rol_app !== "ADMISION" && (
            <NavLink to="/bitacora">
              ≡ <span>Bitácora de auditoría</span>
            </NavLink>
          )}
          {!["ADMISION", "SOPORTE"].includes(user.rol_app) && (
            <NavLink to="/fhir">
              {"{ }"} <span>Vista FHIR</span>
            </NavLink>
          )}
          {clinical && (
            <>
              <NavLink to="/farmacia">
                ▤ <span>Farmacia</span>
              </NavLink>
              <NavLink to="/hospitalizacion">
                ▦ <span>Hospitalización</span>
              </NavLink>
              <NavLink to="/documentos">
                ▧ <span>Documentos</span>
              </NavLink>
            </>
          )}
          {manager && (
            <>
              <NavLink to="/docente">
                ◈ <span>Panel docente</span>
              </NavLink>
              <NavLink to="/usuarios">
                ♙ <span>Cuentas</span>
              </NavLink>
            </>
          )}
          <NavLink to="/ayuda">
            ? <span>Ayuda y guías</span>
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          Universidad Continental
          <br />
          <strong>PSMA01469</strong>
          <br />
          Datos de prueba · Uso docente
        </div>
      </aside>
      <div className="workspace">
        <header>
          <span>
            <i className="dot" /> Entorno seguro
          </span>
          <div>
            {presentation && (
              <label className="compact-nav">
                Ir a módulo
                <select
                  aria-label="Ir a módulo"
                  defaultValue=""
                  onChange={(e) =>
                    navigate(
                      presentationPath(e.target.value, "?presentacion=1"),
                    )
                  }
                >
                  <option value="" disabled>
                    Seleccione
                  </option>
                  <option value="/inicio">Inicio</option>
                  <option value="/admision">Pacientes</option>
                  {clinical && (
                    <>
                      <option value="/farmacia">Farmacia</option>
                      <option value="/hospitalizacion">Hospitalización</option>
                      <option value="/documentos">Documentos</option>
                      <option value="/bitacora">Bitácora</option>
                    </>
                  )}
                  {manager && <option value="/docente">Panel docente</option>}
                </select>
              </label>
            )}
            <button
              className="ghost mode-toggle"
              aria-pressed={presentation}
              onClick={() => {
                const p = new URLSearchParams(modeParams);
                if (presentation) p.delete("presentacion");
                else p.set("presentacion", "1");
                setModeParams(p);
              }}
            >
              {presentation ? "Salir de presentación" : "Modo presentación"}
            </button>
            {user.docente_id && (
              <button
                className="ghost"
                onClick={async () => {
                  try {
                    await api("/docente/perfil", {
                      usuario_id: user.docente_id,
                    });
                    setReason("");
                    setTicket("");
                    await refresh();
                    navigate(
                      presentationPath("/docente", modeParams.toString()),
                    );
                  } catch (e) {
                    setAccountError((e as Error).message);
                  }
                }}
              >
                Volver a mi perfil docente
              </button>
            )}
            <strong>{user.nombre_mostrado}</strong>
            <span className="role">
              {user.rol_app} · {user.usuario_id}
            </span>
            {!user.docente_id && <Link to="/clave">Cambiar contraseña</Link>}
            <button
              className="ghost"
              onClick={async () => {
                await api("/auth/salir", {});
                await refresh();
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </header>
        <main className="content" id="contenido" tabIndex={-1}>
          {user.docente_id && (
            <p className="notice demo-banner">
              Demostración de perfil · {user.rol_app} · Docente responsable:{" "}
              {user.docente_id}
            </p>
          )}
          {accountError && <ErrorBox message={accountError} />}
          {["CALIDAD", "SOPORTE"].includes(user.rol_app) && (
            <section className="access-context">
              <label>
                Motivo de consulta
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                >
                  <option value="">Seleccione un motivo</option>
                  <option value="REVISION">Revisión</option>
                  <option value="AUDITORIA">Auditoría</option>
                  <option value="SOPORTE">Soporte</option>
                </select>
              </label>
              {user.rol_app === "SOPORTE" && (
                <label>
                  Ticket de soporte
                  <input
                    maxLength={200}
                    value={ticket}
                    onChange={(e) => setTicket(e.target.value)}
                  />
                </label>
              )}
              <small>La justificación queda en la bitácora.</small>
            </section>
          )}
          <Outlet />
        </main>
        <footer>
          Centro Médico Valle Andino · Datos de prueba del curso PSMA01469{" "}
          <span>Hora de Lima (UTC−05)</span>
        </footer>
      </div>
    </div>
  );
}
function Home() {
  const { user } = useContext(Auth);
  const reason = useReason();
  const recent = useData(`/inicio?${reason}`);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">HISTORIA CLÍNICA ELECTRÓNICA</p>
          <h1>Inicio</h1>
          <p className="muted">
            Información clínica y evidencia para la auditoría.
          </p>
        </div>
        <Tag tone="neutral">{user?.rol_app}</Tag>
      </div>
      <section
        className="welcome-banner"
        aria-label="Bienvenida a Valle Andino"
      >
        <div>
          <p className="eyebrow">CENTRO MÉDICO VALLE ANDINO</p>
          <h2>Una mirada integral a la atención.</h2>
          <p>
            Explora la historia clínica, conecta la información y revisa su
            evidencia.
          </p>
          <span className="welcome-chip">
            Tu espacio de aprendizaje y auditoría
          </span>
        </div>
        <img src="/valle-andino.svg" alt="" width="960" height="560" />
      </section>
      <section className="notice">
        Datos de prueba del curso PSMA01469. Cada consulta y acción queda
        registrada.
      </section>
      <div className="home-grid">
        <Link className="card shortcut" to="/admision">
          <span className="shortcut-icon">⌕</span>
          <h2>Buscar un paciente</h2>
          <p>
            Consulte su ficha administrativa y las atenciones permitidas para su
            perfil.
          </p>
          <strong>Abrir admisión →</strong>
        </Link>
        {user?.rol_app !== "ADMISION" && (
          <>
            <Link className="card shortcut" to="/laboratorio">
              <span className="shortcut-icon">◉</span>
              <h2>Resultados de laboratorio</h2>
              <p>
                Revise resultados críticos y el tiempo transcurrido hasta el
                aviso.
              </p>
              <strong>Abrir laboratorio →</strong>
            </Link>
            <Link className="card shortcut" to="/bitacora">
              <span className="shortcut-icon">≡</span>
              <h2>Evidencia de acceso</h2>
              <p>Explore los eventos que deja cada consulta y sus controles.</p>
              <strong>Abrir bitácora →</strong>
            </Link>
          </>
        )}
      </div>
      <section className="card">
        <h2>Últimos pacientes consultados</h2>
        <Status data={recent.data} error={recent.error} />
        {recent.data && !recent.data.recientes.length && (
          <p className="muted">
            Aún no ha consultado pacientes con esta cuenta.
          </p>
        )}
        {recent.data?.recientes.map((p: Row) => (
          <p key={p.paciente_id}>
            <Link to={`/pacientes/${p.paciente_id}`}>
              {p.nombre_mostrado} · <code>{p.paciente_id}</code>
            </Link>
          </p>
        ))}
      </section>
      <section className="card">
        <h2>Recorrido de la sesión 1</h2>
        <p>
          Busque al paciente <code>P003433</code>, abra la atención{" "}
          <code>A0015667</code> y revise el resultado crítico{" "}
          <code>R0007171</code>.
        </p>
        <Link to="/ayuda">Consultar las guías del estudiante →</Link>
      </section>
    </>
  );
}
function Admission() {
  const [params, setParams] = useSearchParams();
  const [term, setTerm] = useState(params.get("q") || "");
  const [query, setQuery] = useState(params.get("q") || "P003433");
  const [page, setPage] = useState(1);
  const reason = useReason();
  const { data, error } = useData(
    `/pacientes?q=${encodeURIComponent(query)}&pagina=${page}&${reason}`,
  );
  const { user } = useContext(Auth);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMISIÓN</p>
          <h1>Pacientes</h1>
          <p className="muted">
            Busque por identificador o nombre. Mínimo 3 caracteres.
          </p>
        </div>
      </div>
      <form
        className="toolbar"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(term);
          setPage(1);
          setParams({ q: term });
        }}
      >
        <label className="grow">
          Buscar paciente
          <input
            placeholder="Ej. P003433 o nombre del paciente"
            minLength={3}
            maxLength={80}
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            required
          />
        </label>
        <button>Buscar</button>
      </form>
      <Status data={data} error={error} />
      {data && (
        <section className="card table-card">
          <table>
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Documento de prueba</th>
                <th>Año de nacimiento</th>
                <th>Sexo</th>
                <th>Zona</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {data.pacientes.map((p: Row) => (
                <tr key={p.paciente_id}>
                  <td>
                    <strong>{p.nombre_mostrado}</strong>
                    <small>
                      <code>{p.paciente_id}</code>
                    </small>
                  </td>
                  <td>{p.documento_demo}</td>
                  <td>{p.anio_nacimiento}</td>
                  <td>{p.sexo_registrado}</td>
                  <td>{p.zona}</td>
                  <td>
                    <Link to={`/pacientes/${p.paciente_id}`}>
                      {user?.rol_app === "ADMISION"
                        ? "Ver ficha"
                        : "Ver historia"}{" "}
                      →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.pacientes.length && (
            <p className="empty">
              No se encontraron pacientes. Pruebe otro nombre o identificador.
            </p>
          )}
          <Pagination page={page} next={data.siguiente} setPage={setPage} />
        </section>
      )}
    </>
  );
}
function Patient() {
  const { id } = useParams();
  const { user } = useContext(Auth);
  const [tab, setTab] = useState("Atenciones");
  const reason = useReason();
  const admin = user?.rol_app === "ADMISION";
  const { data, error } = useData(
    `/pacientes/${id}${admin ? "" : "/historia"}?${reason}`,
  );
  return (
    <>
      <Link className="back" to="/admision">
        ← Volver a pacientes
      </Link>
      <Status data={data} error={error} />
      {data && (
        <>
          <Banner p={data.paciente} clinical={!admin} />
          {admin ? (
            <section className="card">
              <h1>Ficha administrativa</h1>
              <p>
                Año de nacimiento: {data.paciente.anio_nacimiento} · Zona:{" "}
                {data.paciente.zona}
              </p>
              <p className="muted">
                Perfil de admisión: acceso a información administrativa.
              </p>
            </section>
          ) : (
            <>
              <div className="tabs">
                {[
                  "Atenciones",
                  "Resultados",
                  "Medicación",
                  "Hospitalización",
                  "Documentos",
                ].map((t) => (
                  <button
                    key={t}
                    className={tab === t ? "selected" : "ghost"}
                    onClick={() => setTab(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              {tab === "Atenciones" ? (
                <section className="card table-card">
                  <h2>Atenciones del paciente</h2>
                  <table>
                    <thead>
                      <tr>
                        <th>Atención / fecha</th>
                        <th>Servicio</th>
                        <th>Profesional</th>
                        <th>Estado</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {data.atenciones.map((t: Row) => (
                        <tr key={t.atencion_id}>
                          <td>
                            <code>{t.atencion_id}</code>
                            <small>{date(t.inicio)}</small>
                          </td>
                          <td>{t.servicio}</td>
                          <td>{t.profesional}</td>
                          <td>
                            <Tag tone={t.completa ? "good" : "warn"}>
                              {t.completa ? "Completa" : "Incompleta"}
                            </Tag>
                          </td>
                          <td>
                            <Link to={`/atenciones/${t.atencion_id}`}>
                              Abrir atención →
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!data.atenciones.length && (
                    <p className="empty">Sin atenciones registradas.</p>
                  )}
                </section>
              ) : tab === "Resultados" ? (
                <ResultTable results={data.resultados} />
              ) : tab === "Medicación" ? (
                <Pharmacy patientId={id} />
              ) : tab === "Hospitalización" ? (
                <Hospitalization patientId={id} />
              ) : (
                <Documents patientId={id} />
              )}
            </>
          )}
        </>
      )}
    </>
  );
}
function ResultTable({
  results,
  onNotify,
}: {
  results: Row[];
  onNotify?: (id: string) => void;
}) {
  return (
    <section className="card table-card results">
      <table>
        <thead>
          <tr>
            <th>Resultado / prueba</th>
            <th>Atención</th>
            <th>Validado</th>
            <th>Aviso / receptor</th>
            <th>Oportunidad</th>
            {onNotify && <th />}
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.resultado_id}>
              <td>
                <strong>{r.prueba_nombre}</strong>{" "}
                {r.es_critico && <Tag tone="bad">CRÍTICO</Tag>}
                <small>
                  <code>{r.resultado_id}</code> · <code>{r.prueba}</code> ·
                  LOINC {r.loinc}
                </small>
              </td>
              <td>
                <Link to={`/atenciones/${r.atencion_id}`}>
                  <code>{r.atencion_id}</code>
                </Link>
              </td>
              <td>{date(r.validado)}</td>
              <td>
                {date(r.aviso_momento)}
                <small>
                  {r.receptor_nombre || r.aviso_receptor || "Sin receptor"}
                </small>
              </td>
              <td>
                <Tag
                  tone={
                    !r.aviso_momento
                      ? "bad"
                      : Number(r.minutos) <= 60
                        ? "good"
                        : "warn"
                  }
                >
                  {!r.aviso_momento
                    ? "Sin aviso"
                    : `${Math.round(Number(r.minutos))} min · ${Number(r.minutos) <= 60 ? "A tiempo" : "Tardío"}`}
                </Tag>
              </td>
              {onNotify && (
                <td>
                  {r.es_critico && (
                    <button
                      className="ghost"
                      onClick={() => onNotify(r.resultado_id)}
                    >
                      Registrar aviso
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!results.length && (
        <p className="empty">Sin resultados para estos filtros.</p>
      )}
    </section>
  );
}
function Attention() {
  const { id } = useParams();
  const { user } = useContext(Auth);
  const reason = useReason();
  const { data, error, reload } = useData(`/atenciones/${id}?${reason}`);
  const [note, setNote] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <>
      <Link
        className="back"
        to={data ? `/pacientes/${data.paciente.paciente_id}` : "/admision"}
      >
        ← Historia del paciente
      </Link>
      <Status data={data} error={error} />
      {data && (
        <>
          <Banner p={data.paciente} />
          <div className="page-heading compact">
            <div>
              <h1>
                Atención <code>{id}</code>
              </h1>
              <p className="muted">
                Consulta externa · {data.atencion.servicio}
              </p>
            </div>
            <div className="actions">
              <Link to={`/bitacora?atencion=${id}`}>Ver bitácora</Link>
              <Tag tone={data.atencion.completa ? "good" : "warn"}>
                {data.atencion.completa ? "Completa" : "Incompleta"}
              </Tag>
              <Tag tone={data.atencion.cierre_24h ? "good" : "warn"}>
                {data.atencion.cierre_24h
                  ? "Cierre oportuno"
                  : "Cierre pendiente o tardío"}
              </Tag>
            </div>
          </div>
          <section className="card details">
            <dl>
              <div>
                <dt>Inicio</dt>
                <dd>{date(data.atencion.inicio)}</dd>
              </div>
              <div>
                <dt>Cierre</dt>
                <dd>{date(data.atencion.cierre)}</dd>
              </div>
              <div>
                <dt>Profesional / firmante</dt>
                <dd>
                  {data.atencion.profesional}{" "}
                  <code>{data.atencion.firma_usuario_id || "Sin firma"}</code>
                </dd>
              </div>
              <div>
                <dt>Canal</dt>
                <dd>{data.atencion.canal}</dd>
              </div>
              <div>
                <dt>Diagnóstico</dt>
                <dd>
                  {data.atencion.diagnostico || "No registrado"}
                  <small>
                    <code>{data.atencion.diagnostico_codigo}</code>
                  </small>
                </dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd>
                  {data.atencion.plan_registrado
                    ? "Registrado"
                    : "No registrado"}
                </dd>
              </div>
            </dl>
          </section>
          <h2 className="section-title">Resultados de laboratorio</h2>
          <ResultTable results={data.resultados} />
          <section className="card notes">
            <div>
              <h2>Notas de evolución</h2>
              <div className="note-list">
                {!data.notas.length ? (
                  <p className="muted">No hay notas adicionales registradas.</p>
                ) : (
                  data.notas.map((n: Row) => (
                    <article key={n.nota_id}>
                      <strong>{n.autor}</strong>
                      <small>{date(n.creada)}</small>
                      <p>{n.texto}</p>
                    </article>
                  ))
                )}
              </div>
            </div>
            {["ASISTENCIAL", "DOCENTE", "SUPERADMINISTRADOR"].includes(
              user?.rol_app || "",
            ) && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setBusy(true);
                  setMessage("");
                  try {
                    await api(`/atenciones/${id}/notas?${reason}`, {
                      texto: note,
                    });
                    setNote("");
                    setMessage(
                      "Nota registrada. La acción quedó en la bitácora.",
                    );
                    reload();
                  } catch (e) {
                    setMessage((e as Error).message);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label>
                  Nota de evolución de prueba
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={10000}
                    required
                    rows={2}
                  />
                </label>
                <div className="actions">
                  <button disabled={busy}>Guardar nota</button>
                  <span role="status">{message}</span>
                </div>
              </form>
            )}
          </section>
        </>
      )}
    </>
  );
}
function Laboratory() {
  const reason = useReason();
  const { user } = useContext(Auth);
  const [params] = useSearchParams();
  const [critical, setCritical] = useState(params.get("criticos") === "1"),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [service, setService] = useState(""),
    [page, setPage] = useState(1),
    [notify, setNotify] = useState(""),
    [recipient, setRecipient] = useState(""),
    [message, setMessage] = useState("");
  const cats = useData("/catalogos");
  const { data, error, reload } = useData(
    `/laboratorio?criticos=${critical ? "1" : "0"}&desde=${from}&hasta=${to}&servicio=${service}&pagina=${page}&${reason}`,
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">APOYO AL DIAGNÓSTICO</p>
          <h1>Laboratorio</h1>
          <p className="muted">
            Resultados, avisos y oportunidad de notificación.
          </p>
        </div>
      </div>
      <div className="toolbar">
        <label>
          Desde
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <label>
          Hasta
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <label>
          Servicio
          <select
            value={service}
            onChange={(e) => {
              setService(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Todos</option>
            {cats.data?.servicios.map((s: Row) => (
              <option key={s.servicio_id} value={s.servicio_id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={critical}
            onChange={(e) => {
              setCritical(e.target.checked);
              setPage(1);
            }}
          />
          Solo críticos
        </label>
      </div>
      <Status data={data} error={error} />
      {message && (
        <p role="status" className="notice">
          {message}
        </p>
      )}
      {notify && (
        <form
          className="card toolbar"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api(`/laboratorio/${notify}/aviso?${reason}`, {
                receptor_id: recipient,
              });
              setNotify("");
              setMessage("Aviso registrado. La acción quedó en la bitácora.");
              reload();
            } catch (e) {
              setMessage((e as Error).message);
            }
          }}
        >
          <strong>Registrar aviso · {notify}</strong>
          <label>
            Receptor
            <select
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
            >
              <option value="">Seleccione</option>
              {cats.data?.receptores.map((r: Row) => (
                <option key={r.usuario_id} value={r.usuario_id}>
                  {r.nombre_mostrado} · {r.usuario_id}
                </option>
              ))}
            </select>
          </label>
          <button>Confirmar aviso</button>
          <button type="button" className="ghost" onClick={() => setNotify("")}>
            Cancelar
          </button>
        </form>
      )}
      {data && (
        <>
          <ResultTable
            results={data.resultados}
            onNotify={
              [
                "ASISTENCIAL",
                "CALIDAD",
                "DOCENTE",
                "SUPERADMINISTRADOR",
              ].includes(user?.rol_app || "")
                ? setNotify
                : undefined
            }
          />
          <Pagination page={page} next={data.siguiente} setPage={setPage} />
        </>
      )}
    </>
  );
}
function AuditLog() {
  const [params] = useSearchParams();
  const [filters, setFilters] = useState<Record<string, string>>({
    atencion: params.get("atencion") || "",
    actor: "",
    rol: "",
    accion: "",
    resultado: "",
    origen: params.get("origen") || "",
    desde: "",
    hasta: "",
  });
  const [page, setPage] = useState(1);
  const { data, error } = useData(
    "/bitacora?" + new URLSearchParams({ ...filters, pagina: String(page) }),
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">EVIDENCIA Y TRAZABILIDAD</p>
          <h1>Bitácora de auditoría</h1>
          <p className="muted">
            Accesos históricos y eventos de la aplicación. Su perfil determina
            qué eventos puede consultar.
          </p>
        </div>
      </div>
      <ExportButton filters={filters} />
      <div className="toolbar audit-filters">
        {Object.entries({
          atencion: "Atención",
          actor: "Actor",
          rol: "Rol",
          accion: "Acción",
          resultado: "Resultado",
          origen: "Origen",
          desde: "Desde",
          hasta: "Hasta",
        }).map(([key, label]) => (
          <label key={key}>
            {label}
            <input
              type={["desde", "hasta"].includes(key) ? "date" : "text"}
              value={filters[key]}
              placeholder={key === "atencion" ? "A0015667" : ""}
              onChange={(e) => {
                setFilters({ ...filters, [key]: e.target.value });
                setPage(1);
              }}
              maxLength={50}
            />
          </label>
        ))}
      </div>
      <Status data={data} error={error} />
      {data && (
        <section className="card table-card">
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>Evento / momento</th>
                  <th>Actor / rol</th>
                  <th>Acción / recurso</th>
                  <th>Resultado</th>
                  <th>IP / sesión</th>
                  <th>Origen</th>
                </tr>
              </thead>
              <tbody>
                {data.eventos.map((e: Row) => (
                  <tr
                    key={e.evento_id}
                    className={e.resultado === "DENEGADO" ? "denied" : ""}
                  >
                    <td>
                      <code>{e.evento_id}</code>
                      <small>{date(e.momento)}</small>
                    </td>
                    <td>
                      {e.nombre_mostrado}
                      <small>
                        <code>{e.actor}</code> · {e.rol}
                      </small>
                      {e.fecha_baja && <Tag tone="warn">Cuenta cesada</Tag>}
                    </td>
                    <td>
                      {e.accion}
                      <small>
                        {e.recurso_tipo} · <code>{e.recurso_id}</code>
                      </small>
                    </td>
                    <td>
                      <Tag
                        tone={
                          e.resultado === "EXITO"
                            ? "good"
                            : e.resultado === "DENEGADO"
                              ? "warn"
                              : "bad"
                        }
                      >
                        {e.resultado}
                      </Tag>
                    </td>
                    <td>
                      <span className={!e.ip ? "missing" : ""}>
                        {e.ip || "Sin registro de IP"}
                      </span>
                      <small className={!e.sesion ? "missing" : ""}>
                        <code>{e.sesion || "Sin registro de sesión"}</code>
                      </small>
                    </td>
                    <td>
                      <small>
                        {e.origen === "HISTORICO_2022_2025"
                          ? "Histórico 2022–2025"
                          : "Aplicación"}
                        <br />
                        {e.atencion_id}
                      </small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!data.eventos.length && (
            <p className="empty">
              Sin eventos para los filtros y permisos seleccionados.
            </p>
          )}
          <Pagination page={page} next={data.siguiente} setPage={setPage} />
        </section>
      )}
    </>
  );
}
function fhirField(key: string, value: any) {
  const labels: Record<string, string> = {
    resourceType: "Tipo de recurso",
    id: "Identificador",
    status: "Estado",
    code: "Prueba",
    subject: "Paciente",
    encounter: "Atención",
    issued: "Validado",
    interpretation: "Interpretación",
    dataAbsentReason: "Valor del resultado",
    name: "Nombre",
    gender: "Sexo",
    birthDate: "Año de nacimiento",
    recipient: "Receptor",
    about: "Resultado notificado",
    sent: "Aviso enviado",
    period: "Periodo de atención",
  };
  let text = typeof value === "string" ? value : JSON.stringify(value);
  if (key === "code" && value.coding)
    text = value.coding
      .map((v: Row) => `${v.display || v.code} · LOINC ${v.code}`)
      .join(", ");
  if (key === "subject" || key === "encounter") text = value.reference;
  if (key === "interpretation")
    text = value.some((v: Row) => v.coding?.some((c: Row) => c.code === "AA"))
      ? "Resultado crítico"
      : text;
  if (key === "dataAbsentReason") text = value.text;
  if (key === "name") text = value.map((v: Row) => v.text).join(", ");
  if (["issued", "sent"].includes(key)) text = date(value);
  return { label: labels[key] || key, text };
}
function jsonLine(line: string) {
  return line
    .split(
      /("(?:\\.|[^"\\])*"(?:\s*:)?|\b(?:true|false|null|-?\d+(?:\.\d+)?)\b)/g,
    )
    .map((part, i) => (
      <span
        key={i}
        className={
          part.startsWith('"')
            ? part.endsWith(":")
              ? "json-key"
              : "json-string"
            : /^(true|false|null|-?\d)/.test(part)
              ? "json-value"
              : undefined
        }
      >
        {part}
      </span>
    ));
}
function Fhir() {
  const [type, setType] = useState("Observation"),
    [id, setId] = useState("R0007171"),
    [selected, setSelected] = useState(""),
    [copied, setCopied] = useState(false);
  const reason = useReason();
  const path =
    type === "Communication"
      ? `Communication?about=${id}&${reason}`
      : type === "AuditEvent"
        ? `AuditEvent?entity=${id}&${reason}`
        : `${type}/${id}?${reason}`;
  const { data, error } = useData("/fhir/" + path);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">INTEROPERABILIDAD</p>
          <h1>Vista FHIR</h1>
          <p className="muted">Vista de demostración en formato HL7 FHIR R4</p>
        </div>
        <Tag tone="neutral">Solo lectura</Tag>
      </div>
      <div className="toolbar">
        <label>
          Recurso
          <select
            aria-label="Recurso"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setId(
                e.target.value === "Patient"
                  ? "P003433"
                  : ["Encounter", "AuditEvent"].includes(e.target.value)
                    ? "A0015667"
                    : "R0007171",
              );
            }}
          >
            {[
              "Patient",
              "Encounter",
              "Observation",
              "Communication",
              "AuditEvent",
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Identificador
          <input
            value={id}
            onChange={(e) => setId(e.target.value)}
            maxLength={40}
          />
        </label>
        <button
          className="ghost"
          disabled={!data}
          onClick={async () => {
            await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
            setCopied(true);
          }}
        >
          {copied ? "Copiado" : "Copiar JSON"}
        </button>
      </div>
      <Status data={data} error={error} />
      {data && (
        <div className="fhir-grid">
          <section className="card">
            <h2>Ficha del recurso</h2>
            <p className="muted">
              Pase por un campo para ubicar su representación en el JSON.
            </p>
            <dl className="fhir-fields">
              {Object.entries(data).map(([key, value]) => (
                <div
                  key={key}
                  onMouseEnter={() => setSelected(key)}
                  onMouseLeave={() => setSelected("")}
                  onFocus={() => setSelected(key)}
                  onBlur={() => setSelected("")}
                  tabIndex={0}
                >
                  <dt>
                    {fhirField(key, value).label} · <code>{key}</code>
                  </dt>
                  <dd>{fhirField(key, value).text}</dd>
                </div>
              ))}
            </dl>
            <p className="notice">
              Los resultados no incluyen valores biológicos en los datos de
              prueba.
            </p>
          </section>
          <section className="json-panel">
            <div>JSON · application/fhir+json</div>
            <pre aria-label="Recurso FHIR JSON">
              {JSON.stringify(data, null, 2)
                .split("\n")
                .map((line, i) => (
                  <span
                    key={i}
                    className={
                      selected && line.includes('"' + selected + '"')
                        ? "highlight"
                        : ""
                    }
                  >
                    {jsonLine(line)}
                    {"\n"}
                  </span>
                ))}
            </pre>
          </section>
        </div>
      )}
    </>
  );
}
function Help() {
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MATERIAL DEL ESTUDIANTE</p>
          <h1>Ayuda y guías</h1>
          <p className="muted">
            Prepare el recorrido y registre sus observaciones.
          </p>
        </div>
      </div>
      <section className="card">
        <h2>Guías para la sesión 1</h2>
        <ul className="guide-list">
          <li>
            <a
              href="/guias/G1_Acceso_y_uso_de_la_HCE.pdf"
              target="_blank"
              rel="noreferrer"
            >
              G1 · Acceso y uso de la HCE (PDF)
            </a>
            <p>
              Ingreso, cambio de contraseña y recorrido inicial del aplicativo.
            </p>
          </li>
          <li>
            <a
              href="/guias/G2_Leer_un_recurso_FHIR.pdf"
              target="_blank"
              rel="noreferrer"
            >
              G2 · Leer un recurso FHIR (PDF)
            </a>
            <p>
              Comparación entre la pantalla y la representación del mismo dato.
            </p>
          </li>
          <li>
            <a
              href="/guias/G3_Taller_recorrido_y_matriz.pdf"
              target="_blank"
              rel="noreferrer"
            >
              G3 · Taller de recorrido y matriz (PDF)
            </a>
            <p>Recorrido del caso y revisión de su evidencia de auditoría.</p>
          </li>
        </ul>
        <p>
          Si no puede ingresar, consulte al docente. Tras cinco intentos
          fallidos, la cuenta se bloquea durante 15 minutos.
        </p>
      </section>
      <section className="card">
        <h2>Sesión 2</h2>
        <ul className="guide-list">
          {[
            ["G4_Ingenieria_social", "G4 · Ingeniería social"],
            ["G5_Ficha_laboratorio", "G5 · Ficha del laboratorio"],
            [
              "G6_Instrumento_seguridad",
              "G6 · Instrumento de evaluación de seguridad",
            ],
          ].map(([file, title]) => (
            <li key={file}>
              <a href={`/guias/${file}.pdf`} target="_blank" rel="noreferrer">
                {title} (PDF)
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Unidad II</h2>
        <ul className="guide-list">
          {[
            ["G8_Plan_y_matriz_de_pruebas", "G8 · Plan y matriz de pruebas"],
            [
              "G9_Consulta_comentada_y_papel_de_trabajo",
              "G9 · Consulta comentada y papel de trabajo",
            ],
            ["G10_Ficha_de_trazabilidad", "G10 · Ficha de trazabilidad"],
            [
              "G11_Verificar_lo_que_propone_la_IA",
              "G11 · Verificar lo que propone la IA",
            ],
          ].map(([file, title]) => (
            <li key={file}>
              <a href={`/guias/${file}.pdf`} target="_blank" rel="noreferrer">
                {title} (PDF)
              </a>
            </li>
          ))}
        </ul>
      </section>
      <HistoricalAccountEvidence />
    </>
  );
}
function App() {
  const [user, setUser] = useState<User | null>(null),
    [loading, setLoading] = useState(true),
    [reason, setReason] = useState(""),
    [ticket, setTicket] = useState("");
  const refresh = async () => {
    try {
      setUser(await api("/auth/sesion"));
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void refresh();
    const ended = () => {
      setUser(null);
      setReason("");
      setTicket("");
    };
    const focused = () => void refresh();
    window.addEventListener("hce:session-ended", ended);
    window.addEventListener("focus", focused);
    return () => {
      window.removeEventListener("hce:session-ended", ended);
      window.removeEventListener("focus", focused);
    };
  }, []);
  if (loading)
    return (
      <p className="loading" role="status">
        Abriendo la HCE…
      </p>
    );
  return (
    <Auth.Provider
      value={{ user, refresh, reason, setReason, ticket, setTicket }}
    >
      <Routes
        key={
          user
            ? [user.usuario_id, user.rol_app, user.docente_id || ""].join(":")
            : "anonimo"
        }
      >
        <Route path="/ingreso" element={<Login />} />
        <Route element={<Layout />}>
          <Route path="/inicio" element={<Home />} />
          <Route
            path="/clave"
            element={
              !user?.docente_id ? (
                <ChangePassword />
              ) : (
                <Navigate to="/inicio" replace />
              )
            }
          />
          <Route path="/admision" element={<Admission />} />
          <Route path="/pacientes/:id" element={<Patient />} />
          <Route path="/atenciones/:id" element={<Attention />} />
          <Route path="/laboratorio" element={<Laboratory />} />
          <Route path="/bitacora" element={<AuditLog />} />
          <Route path="/fhir" element={<Fhir />} />
          <Route path="/farmacia" element={<Pharmacy />} />
          <Route path="/hospitalizacion" element={<Hospitalization />} />
          <Route path="/documentos" element={<Documents />} />
          <Route path="/docente" element={<TeacherPanel />} />
          <Route path="/usuarios" element={<Accounts />} />
          <Route path="/ayuda" element={<Help />} />
          <Route path="*" element={<Navigate to="/inicio" replace />} />
        </Route>
      </Routes>
    </Auth.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
