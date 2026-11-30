CREATE INDEX IF NOT EXISTS ix_sesion_usuario ON hce_app.sesion(usuario_id);
CREATE INDEX IF NOT EXISTS ix_evento_actor_fecha ON hce_audit.evento(actor_id,ocurrido_en DESC);
CREATE INDEX IF NOT EXISTS ix_atencion_paciente ON ipress_sim.atenciones(paciente_id,inicio DESC);
UPDATE hce_app.catalogo_prueba SET nombre='Potasio en suero o plasma' WHERE codigo='LAB_SIM_A';
