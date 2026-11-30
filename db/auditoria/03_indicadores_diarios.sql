-- Agregación con fecha de Lima; conserva separados los dos orígenes.
SELECT (momento AT TIME ZONE 'America/Lima')::date AS fecha_lima,origen,entorno,
 count(*) AS eventos,
 count(*) FILTER(WHERE resultado='EXITO') AS exitosos,
 count(*) FILTER(WHERE resultado='DENEGADO') AS denegados,
 count(*) FILTER(WHERE ip IS NOT NULL AND sesion IS NOT NULL) AS trazables
FROM hce_audit.v_bitacora_unificada
WHERE momento >= $1::timestamptz AND momento < $2::timestamptz
GROUP BY 1,2,3 ORDER BY 1,2,3;
