ALTER TABLE hce_app.cuenta DROP CONSTRAINT IF EXISTS cuenta_rol_app_check;
ALTER TABLE hce_app.cuenta ADD CONSTRAINT cuenta_rol_app_check CHECK (rol_app IN ('ASISTENCIAL','CALIDAD','ADMISION','SOPORTE','DOCENTE','ESTUDIANTE','SUPERADMINISTRADOR'));
ALTER TABLE hce_app.cuenta ADD COLUMN IF NOT EXISTS correo text;
ALTER TABLE hce_app.cuenta ADD COLUMN IF NOT EXISTS codigo_alumno text;
CREATE UNIQUE INDEX IF NOT EXISTS ux_cuenta_login_normalizado ON hce_app.cuenta(lower(login));
