-- Datos totalmente sinteticos. PostgreSQL 14+. Ejecutar en una base docente.
CREATE SCHEMA IF NOT EXISTS ipress_sim;
SET search_path TO ipress_sim, public;
CREATE TABLE IF NOT EXISTS servicios (
  servicio_id text PRIMARY KEY,
  nombre text NOT NULL
);
CREATE TABLE IF NOT EXISTS usuarios (
  usuario_id text PRIMARY KEY,
  alias text NOT NULL,
  rol text NOT NULL,
  fecha_alta date NOT NULL,
  fecha_baja date
);
CREATE TABLE IF NOT EXISTS pacientes (
  paciente_id text PRIMARY KEY,
  alias text NOT NULL,
  anio_nacimiento integer NOT NULL,
  sexo_registrado text NOT NULL,
  zona text NOT NULL
);
CREATE TABLE IF NOT EXISTS atenciones (
  atencion_id text PRIMARY KEY,
  paciente_id text NOT NULL,
  servicio_id text NOT NULL,
  profesional_id text NOT NULL,
  inicio timestamp NOT NULL,
  cierre timestamp,
  diagnostico_codigo text,
  plan_registrado boolean NOT NULL,
  firma_usuario_id text,
  canal text NOT NULL,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(paciente_id),
  FOREIGN KEY (servicio_id) REFERENCES servicios(servicio_id),
  FOREIGN KEY (profesional_id) REFERENCES usuarios(usuario_id),
  FOREIGN KEY (firma_usuario_id) REFERENCES usuarios(usuario_id)
);
CREATE TABLE IF NOT EXISTS accesos (
  acceso_id text PRIMARY KEY,
  atencion_id text NOT NULL,
  usuario_id text NOT NULL,
  momento timestamp NOT NULL,
  accion text NOT NULL,
  resultado text NOT NULL,
  origen_ip text,
  motivo text NOT NULL,
  sesion_id text,
  FOREIGN KEY (atencion_id) REFERENCES atenciones(atencion_id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(usuario_id)
);
CREATE TABLE IF NOT EXISTS autorizaciones (
  autorizacion_id text PRIMARY KEY,
  acceso_id text NOT NULL,
  aprobador_id text NOT NULL,
  fecha_aprobacion timestamp NOT NULL,
  justificacion text NOT NULL,
  FOREIGN KEY (acceso_id) REFERENCES accesos(acceso_id),
  FOREIGN KEY (aprobador_id) REFERENCES usuarios(usuario_id),
  UNIQUE (acceso_id)
);
CREATE TABLE IF NOT EXISTS resultados (
  resultado_id text PRIMARY KEY,
  atencion_id text NOT NULL,
  prueba text NOT NULL,
  validado timestamp NOT NULL,
  es_critico boolean NOT NULL,
  notificado timestamp,
  receptor_id text,
  FOREIGN KEY (atencion_id) REFERENCES atenciones(atencion_id),
  FOREIGN KEY (receptor_id) REFERENCES usuarios(usuario_id)
);
CREATE INDEX IF NOT EXISTS ix_atenciones_inicio ON atenciones(inicio);
CREATE INDEX IF NOT EXISTS ix_accesos_atencion ON accesos(atencion_id);
CREATE INDEX IF NOT EXISTS ix_resultados_atencion ON resultados(atencion_id);