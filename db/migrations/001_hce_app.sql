CREATE SCHEMA IF NOT EXISTS hce_app;
CREATE TABLE IF NOT EXISTS hce_app.paciente_perfil (
 paciente_id text PRIMARY KEY REFERENCES ipress_sim.pacientes, nombre_mostrado text NOT NULL,
 documento_demo text NOT NULL UNIQUE CHECK (documento_demo ~ '^99[0-9]{6}$'),
 grupo_sanguineo text NOT NULL, alergias text[] NOT NULL DEFAULT '{}', dataset_id text NOT NULL DEFAULT 'DEMO_SEMILLA'
);
CREATE TABLE IF NOT EXISTS hce_app.cuenta (
 usuario_id text PRIMARY KEY, login text NOT NULL UNIQUE, password_hash text NOT NULL,
 nombre_mostrado text NOT NULL, rol_app text NOT NULL CHECK (rol_app IN ('ASISTENCIAL','CALIDAD','ADMISION','SOPORTE','DOCENTE','ESTUDIANTE')),
 activa boolean NOT NULL DEFAULT true, fecha_baja date, intentos_fallidos integer NOT NULL DEFAULT 0 CHECK (intentos_fallidos>=0),
 bloqueada_hasta timestamptz, debe_cambiar_clave boolean NOT NULL DEFAULT true, dataset_id text NOT NULL DEFAULT 'DEMO_SEMILLA'
);
CREATE TABLE IF NOT EXISTS hce_app.sesion (
 sesion_id text PRIMARY KEY CHECK (sesion_id ~ '^[a-f0-9]{64}$'), usuario_id text NOT NULL REFERENCES hce_app.cuenta,
 creada timestamptz NOT NULL DEFAULT now(), ultima_actividad timestamptz NOT NULL DEFAULT now(), expira timestamptz NOT NULL,
 revocada boolean NOT NULL DEFAULT false, ip inet, user_agent varchar(200), dataset_id text NOT NULL,
 CHECK (expira>creada AND expira<=creada+interval '8 hours')
);
CREATE TABLE IF NOT EXISTS hce_app.catalogo_prueba (codigo text PRIMARY KEY, nombre text NOT NULL, loinc text NOT NULL, unidad text NOT NULL);
CREATE TABLE IF NOT EXISTS hce_app.catalogo_diagnostico (codigo text PRIMARY KEY, etiqueta text NOT NULL);
CREATE TABLE IF NOT EXISTS hce_app.nota (
 nota_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), atencion_id text NOT NULL REFERENCES ipress_sim.atenciones,
 autor_id text NOT NULL REFERENCES hce_app.cuenta, texto text NOT NULL CHECK (length(texto) BETWEEN 1 AND 10000),
 creada timestamptz NOT NULL DEFAULT now(), dataset_id text NOT NULL
);
CREATE TABLE IF NOT EXISTS hce_app.medicamento (medicamento_id text PRIMARY KEY, nombre text NOT NULL, presentacion text NOT NULL);
CREATE TABLE IF NOT EXISTS hce_app.prescripcion (
 prescripcion_id text PRIMARY KEY, atencion_id text NOT NULL REFERENCES ipress_sim.atenciones,
 medicamento_id text NOT NULL REFERENCES hce_app.medicamento, dosis text NOT NULL, via text NOT NULL, frecuencia text NOT NULL,
 estado text NOT NULL CHECK (estado IN ('PRESCRITA','DISPENSADA','ANULADA')), prescrito_por text NOT NULL REFERENCES hce_app.cuenta,
 dispensado_por text REFERENCES hce_app.cuenta, dispensado_en timestamptz, dataset_id text NOT NULL,
 CHECK (estado<>'DISPENSADA' OR (dispensado_por IS NOT NULL AND dispensado_en IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS hce_app.hospitalizacion (
 hosp_id text PRIMARY KEY, paciente_id text NOT NULL REFERENCES ipress_sim.pacientes, servicio_id text NOT NULL REFERENCES ipress_sim.servicios,
 cama integer NOT NULL CHECK (cama BETWEEN 1 AND 10), ingreso timestamptz NOT NULL, alta timestamptz,
 estado text NOT NULL CHECK (estado IN ('ACTIVA','ALTA')), dataset_id text NOT NULL,
 CHECK ((estado='ACTIVA' AND alta IS NULL) OR (estado='ALTA' AND alta>=ingreso))
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_cama_activa ON hce_app.hospitalizacion(servicio_id,cama) WHERE estado='ACTIVA';
CREATE TABLE IF NOT EXISTS hce_app.notificacion (
 notificacion_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), resultado_id text NOT NULL REFERENCES ipress_sim.resultados,
 notificado_por text NOT NULL REFERENCES hce_app.cuenta, receptor_id text NOT NULL REFERENCES hce_app.cuenta,
 momento timestamptz NOT NULL, dataset_id text NOT NULL
);
CREATE TABLE IF NOT EXISTS hce_app.documento (
 documento_id text PRIMARY KEY, atencion_id text NOT NULL REFERENCES ipress_sim.atenciones, tipo text NOT NULL,
 nombre_archivo text NOT NULL, blob_key text NOT NULL UNIQUE, sha256 text NOT NULL CHECK (sha256 ~ '^[a-f0-9]{64}$'),
 version integer NOT NULL DEFAULT 1 CHECK (version>0), subido_por text NOT NULL REFERENCES hce_app.cuenta,
 subido_en timestamptz NOT NULL DEFAULT now(), dataset_id text NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_nota_atencion ON hce_app.nota(atencion_id);
CREATE INDEX IF NOT EXISTS ix_prescripcion_atencion ON hce_app.prescripcion(atencion_id);
CREATE INDEX IF NOT EXISTS ix_hosp_paciente ON hce_app.hospitalizacion(paciente_id);
