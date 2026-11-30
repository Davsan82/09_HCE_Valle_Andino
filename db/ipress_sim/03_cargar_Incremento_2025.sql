\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path TO ipress_sim, public;
CREATE TEMP TABLE stg_servicios (LIKE servicios INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_servicios FROM 'csv/Incremento_2025/servicios.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_servicios s JOIN servicios t USING (servicio_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en servicios; lote incompatible'; END IF; END $$;
INSERT INTO servicios (servicio_id,nombre) SELECT servicio_id,nombre FROM stg_servicios ON CONFLICT (servicio_id) DO NOTHING;
CREATE TEMP TABLE stg_usuarios (LIKE usuarios INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_usuarios FROM 'csv/Incremento_2025/usuarios.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_usuarios s JOIN usuarios t USING (usuario_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en usuarios; lote incompatible'; END IF; END $$;
INSERT INTO usuarios (usuario_id,alias,rol,fecha_alta,fecha_baja) SELECT usuario_id,alias,rol,fecha_alta,fecha_baja FROM stg_usuarios ON CONFLICT (usuario_id) DO NOTHING;
CREATE TEMP TABLE stg_pacientes (LIKE pacientes INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_pacientes FROM 'csv/Incremento_2025/pacientes.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_pacientes s JOIN pacientes t USING (paciente_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en pacientes; lote incompatible'; END IF; END $$;
INSERT INTO pacientes (paciente_id,alias,anio_nacimiento,sexo_registrado,zona) SELECT paciente_id,alias,anio_nacimiento,sexo_registrado,zona FROM stg_pacientes ON CONFLICT (paciente_id) DO NOTHING;
CREATE TEMP TABLE stg_atenciones (LIKE atenciones INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_atenciones FROM 'csv/Incremento_2025/atenciones.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_atenciones s JOIN atenciones t USING (atencion_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en atenciones; lote incompatible'; END IF; END $$;
INSERT INTO atenciones (atencion_id,paciente_id,servicio_id,profesional_id,inicio,cierre,diagnostico_codigo,plan_registrado,firma_usuario_id,canal) SELECT atencion_id,paciente_id,servicio_id,profesional_id,inicio,cierre,diagnostico_codigo,plan_registrado,firma_usuario_id,canal FROM stg_atenciones ON CONFLICT (atencion_id) DO NOTHING;
CREATE TEMP TABLE stg_accesos (LIKE accesos INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_accesos FROM 'csv/Incremento_2025/accesos.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_accesos s JOIN accesos t USING (acceso_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en accesos; lote incompatible'; END IF; END $$;
INSERT INTO accesos (acceso_id,atencion_id,usuario_id,momento,accion,resultado,origen_ip,motivo,sesion_id) SELECT acceso_id,atencion_id,usuario_id,momento,accion,resultado,origen_ip,motivo,sesion_id FROM stg_accesos ON CONFLICT (acceso_id) DO NOTHING;
CREATE TEMP TABLE stg_autorizaciones (LIKE autorizaciones INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_autorizaciones FROM 'csv/Incremento_2025/autorizaciones.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_autorizaciones s JOIN autorizaciones t USING (autorizacion_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en autorizaciones; lote incompatible'; END IF; END $$;
INSERT INTO autorizaciones (autorizacion_id,acceso_id,aprobador_id,fecha_aprobacion,justificacion) SELECT autorizacion_id,acceso_id,aprobador_id,fecha_aprobacion,justificacion FROM stg_autorizaciones ON CONFLICT (autorizacion_id) DO NOTHING;
CREATE TEMP TABLE stg_resultados (LIKE resultados INCLUDING DEFAULTS) ON COMMIT DROP;
\copy stg_resultados FROM 'csv/Incremento_2025/resultados.csv' WITH (FORMAT csv, HEADER true, ENCODING 'UTF8', NULL '')
DO $$ BEGIN IF EXISTS (SELECT 1 FROM stg_resultados s JOIN resultados t USING (resultado_id) WHERE ROW(s.*) IS DISTINCT FROM ROW(t.*)) THEN RAISE EXCEPTION 'Conflicto de contenido en resultados; lote incompatible'; END IF; END $$;
INSERT INTO resultados (resultado_id,atencion_id,prueba,validado,es_critico,notificado,receptor_id) SELECT resultado_id,atencion_id,prueba,validado,es_critico,notificado,receptor_id FROM stg_resultados ON CONFLICT (resultado_id) DO NOTHING;
COMMIT;