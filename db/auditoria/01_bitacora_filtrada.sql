-- Parámetros: desde (incluido), hasta (excluido), actor opcional.
SELECT evento_id,momento,momento AT TIME ZONE 'America/Lima' AS momento_lima,
 actor,rol,accion,recurso_tipo,recurso_id,paciente_id,atencion_id,resultado,ip,sesion,origen,dataset_id,entorno,motivo
FROM hce_audit.v_bitacora_unificada
WHERE momento >= $1::timestamptz AND momento < $2::timestamptz
 AND ($3::text IS NULL OR actor=$3::text)
ORDER BY momento,evento_id;
