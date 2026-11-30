-- Separa el año de la atención del momento del acceso.
SELECT b.evento_id,b.momento,b.momento AT TIME ZONE 'America/Lima' AS momento_lima,
 b.actor,b.rol,b.accion,b.atencion_id,a.inicio AS inicio_atencion,b.resultado,b.ip,b.sesion,b.origen,b.fecha_baja
FROM hce_audit.v_cuentas_cesadas_con_actividad b
LEFT JOIN ipress_sim.atenciones a USING(atencion_id)
WHERE ($1::text IS NULL OR b.actor=$1::text)
ORDER BY b.momento,b.evento_id;
