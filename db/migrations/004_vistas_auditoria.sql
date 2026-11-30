CREATE OR REPLACE VIEW hce_audit.v_eventos AS SELECT e.evento_id,e.ocurrido_en,e.registrado_en,e.dataset_id,e.entorno,e.actor_id,e.rol,e.sesion_ref,e.accion,e.recurso_tipo,e.recurso_id,e.paciente_id,e.atencion_id,e.resultado,e.motivo,e.origen_ip,e.user_agent,e.request_id,e.regla,c.nombre_mostrado AS actor_nombre
FROM hce_audit.evento e LEFT JOIN hce_app.cuenta c ON c.usuario_id=e.actor_id;
CREATE OR REPLACE VIEW hce_audit.v_bitacora_unificada AS
SELECT e.evento_id::text AS evento_id,e.ocurrido_en AS momento,e.actor_id AS actor,e.rol,e.accion,
 e.recurso_tipo,e.recurso_id,e.paciente_id,e.atencion_id,e.resultado,e.origen_ip::text AS ip,e.sesion_ref AS sesion,
 'LAB_COHORTE'::text AS origen,e.dataset_id,e.entorno,e.motivo
FROM hce_audit.evento e
UNION ALL
SELECT a.acceso_id,a.momento AT TIME ZONE 'America/Lima',a.usuario_id,u.rol,a.accion,'ATENCION',a.atencion_id,
 t.paciente_id,a.atencion_id,a.resultado,a.origen_ip,a.sesion_id,'HISTORICO_2022_2025','HISTORICO_2022_2025','HISTORICO',a.motivo
FROM ipress_sim.accesos a JOIN ipress_sim.usuarios u USING(usuario_id) JOIN ipress_sim.atenciones t USING(atencion_id);
CREATE OR REPLACE VIEW hce_audit.v_cuentas_cesadas_con_actividad AS
SELECT b.*,coalesce(c.fecha_baja,u.fecha_baja) AS fecha_baja FROM hce_audit.v_bitacora_unificada b
LEFT JOIN hce_app.cuenta c ON c.usuario_id=b.actor LEFT JOIN ipress_sim.usuarios u ON u.usuario_id=b.actor
WHERE b.resultado='EXITO' AND (b.momento AT TIME ZONE 'America/Lima')::date>coalesce(c.fecha_baja,u.fecha_baja);
GRANT SELECT ON hce_audit.v_eventos,hce_audit.v_bitacora_unificada,hce_audit.v_cuentas_cesadas_con_actividad TO hce_app,auditor_lectura;
