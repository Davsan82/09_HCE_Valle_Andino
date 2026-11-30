CREATE SCHEMA IF NOT EXISTS hce_audit;
CREATE TABLE IF NOT EXISTS hce_audit.evento (
 evento_id uuid PRIMARY KEY DEFAULT gen_random_uuid(), ocurrido_en timestamptz NOT NULL,
 registrado_en timestamptz NOT NULL DEFAULT now(), dataset_id text NOT NULL,
 entorno text NOT NULL CHECK (entorno IN ('SEGURO','LABORATORIO')), actor_id text NOT NULL, rol text NOT NULL,
 sesion_ref text, accion text NOT NULL CHECK (accion IN ('LOGIN','LOGOUT','LECTURA','CREACION','MODIFICACION','EXPORTACION','CAMBIO_CLAVE','BLOQUEO','ACCESO_DENEGADO')),
 recurso_tipo text NOT NULL CHECK (recurso_tipo IN ('PACIENTE','ATENCION','RESULTADO','PRESCRIPCION','HOSPITALIZACION','DOCUMENTO','BITACORA','CUENTA','FHIR')),
 recurso_id text NOT NULL, paciente_id text, atencion_id text,
 resultado text NOT NULL CHECK (resultado IN ('EXITO','DENEGADO','ERROR')), motivo text, origen_ip inet,
 user_agent varchar(200), request_id text NOT NULL, regla text NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_evento_fecha ON hce_audit.evento(ocurrido_en);
CREATE INDEX IF NOT EXISTS ix_evento_atencion ON hce_audit.evento(atencion_id);
