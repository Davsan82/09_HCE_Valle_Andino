ALTER TABLE hce_app.sesion ADD COLUMN IF NOT EXISTS docente_id text REFERENCES hce_app.cuenta(usuario_id);
CREATE INDEX IF NOT EXISTS ix_sesion_docente ON hce_app.sesion(docente_id) WHERE docente_id IS NOT NULL;
ALTER TABLE hce_audit.evento ADD COLUMN IF NOT EXISTS docente_id text;
ALTER TABLE hce_app.nota ADD COLUMN IF NOT EXISTS reiniciada_en timestamptz;
ALTER TABLE hce_app.notificacion ADD COLUMN IF NOT EXISTS reiniciada_en timestamptz;
CREATE TABLE IF NOT EXISTS hce_app.dispensacion (
 dispensacion_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 prescripcion_id text NOT NULL REFERENCES hce_app.prescripcion,
 dispensado_por text NOT NULL REFERENCES hce_app.cuenta,
 dispensado_en timestamptz NOT NULL DEFAULT now(),
 dataset_id text NOT NULL CHECK (dataset_id<>'DEMO_SEMILLA'),
 reiniciada_en timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_dispensacion_activa ON hce_app.dispensacion(prescripcion_id) WHERE reiniciada_en IS NULL;
GRANT SELECT,INSERT,UPDATE ON hce_app.dispensacion TO hce_app;
GRANT ALL ON hce_app.dispensacion TO hce_owner;
CREATE OR REPLACE VIEW hce_audit.v_contexto_docente AS SELECT evento_id,docente_id FROM hce_audit.evento WHERE docente_id IS NOT NULL;
GRANT SELECT ON hce_audit.v_contexto_docente TO hce_app,auditor_lectura;
