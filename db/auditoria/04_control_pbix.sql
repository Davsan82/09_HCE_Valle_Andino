-- Referencia de contraste para el futuro PBIX. No valida DAX ni visualizaciones.
-- Ejecutar con auditor_lectura en la base del curso. Sin contraseñas embebidas.
BEGIN READ ONLY;

SELECT current_user AS usuario, current_database() AS base,
       current_setting('TimeZone') AS zona,
       current_setting('transaction_read_only') AS solo_lectura;

-- Cuatro indicadores: filtrar 2022 y todos los servicios también en el PBIX.
WITH obtenido AS (
 SELECT 'Completitud' AS indicador, completas AS numerador, atenciones AS denominador
 FROM ipress_sim.v_indicadores_anuales WHERE anio=2022
 UNION ALL SELECT 'Cierre oportuno',cierre_24h,atenciones
 FROM ipress_sim.v_indicadores_anuales WHERE anio=2022
 UNION ALL SELECT 'Trazabilidad',trazables,accesos
 FROM ipress_sim.v_indicadores_anuales WHERE anio=2022
 UNION ALL SELECT 'Notificacion oportuna',criticos_60min,criticos
 FROM ipress_sim.v_indicadores_anuales WHERE anio=2022
), esperado(indicador,numerador,denominador) AS (
 VALUES ('Completitud',4692,5000),('Cierre oportuno',4352,5000),
        ('Trazabilidad',14379,15000),('Notificacion oportuna',219,291)
)
SELECT o.*, round(100.0*o.numerador/nullif(o.denominador,0),2) AS porcentaje,
       o.numerador=e.numerador AND o.denominador=e.denominador AS coincide
FROM obtenido o JOIN esperado e USING(indicador) ORDER BY indicador;

-- Base actual con 2025: no anexar otra vez el incremento al importar Neon.
WITH obtenido(tabla,filas) AS (
 SELECT 'atenciones',count(*) FROM ipress_sim.atenciones
 UNION ALL SELECT 'accesos',count(*) FROM ipress_sim.accesos
 UNION ALL SELECT 'resultados',count(*) FROM ipress_sim.resultados
 UNION ALL SELECT 'pacientes',count(*) FROM ipress_sim.pacientes
 UNION ALL SELECT 'autorizaciones',count(*) FROM ipress_sim.autorizaciones
), esperado(tabla,filas) AS (
 VALUES ('atenciones',26000),('accesos',78000),('resultados',11770),
        ('pacientes',8500),('autorizaciones',567)
)
SELECT o.*,e.filas AS esperado,o.filas=e.filas AS coincide
FROM obtenido o JOIN esperado e USING(tabla) ORDER BY tabla;

-- Año analítico = inicio de atención, también para alertas de acceso.
WITH periodos(periodo,desde,hasta,post_baja,sin_autorizacion,con_autorizacion) AS (
 VALUES ('2022–2024',2022,2024,78,266,389),
        ('2022–2025',2022,2025,176,376,567)
), obtenido AS (
 SELECT p.periodo,p.post_baja,p.sin_autorizacion,p.con_autorizacion,
        count(*) FILTER(WHERE e.usuario_id='U060' AND e.cuenta_baja) AS baja_obtenido,
        count(*) FILTER(WHERE e.fuera_horario AND NOT e.autorizado) AS sin_obtenido,
        count(*) FILTER(WHERE e.fuera_horario AND e.autorizado) AS con_obtenido
 FROM periodos p JOIN ipress_sim.v_accesos e ON e.anio BETWEEN p.desde AND p.hasta
 GROUP BY p.periodo,p.post_baja,p.sin_autorizacion,p.con_autorizacion
)
SELECT *,baja_obtenido=post_baja AND sin_obtenido=sin_autorizacion
         AND con_obtenido=con_autorizacion AS coincide
FROM obtenido ORDER BY periodo;

WITH periodos(periodo,desde,hasta,criticos,oportunos,no_oportunos) AS (
 VALUES ('2022–2024',2022,2024,1032,772,260),
        ('2022–2025',2022,2025,1424,1112,312)
), obtenido AS (
 SELECT p.periodo,p.criticos,p.oportunos,p.no_oportunos,
        count(*) FILTER(WHERE r.es_critico) AS criticos_obtenido,
        count(*) FILTER(WHERE r.oportuno) AS oportunos_obtenido,
        count(*) FILTER(WHERE r.es_critico AND NOT r.oportuno) AS no_oportunos_obtenido
 FROM periodos p JOIN ipress_sim.v_resultados r ON r.anio BETWEEN p.desde AND p.hasta
 GROUP BY p.periodo,p.criticos,p.oportunos,p.no_oportunos
)
SELECT *,criticos_obtenido=criticos AND oportunos_obtenido=oportunos
         AND no_oportunos_obtenido=no_oportunos AS coincide
FROM obtenido ORDER BY periodo;

-- Unicidad de las siete claves antes de combinar tablas en Power Query.
SELECT 'atenciones' AS tabla,count(*)-count(DISTINCT atencion_id) AS duplicados FROM ipress_sim.atenciones
UNION ALL SELECT 'accesos',count(*)-count(DISTINCT acceso_id) FROM ipress_sim.accesos
UNION ALL SELECT 'resultados',count(*)-count(DISTINCT resultado_id) FROM ipress_sim.resultados
UNION ALL SELECT 'pacientes',count(*)-count(DISTINCT paciente_id) FROM ipress_sim.pacientes
UNION ALL SELECT 'autorizaciones',count(*)-count(DISTINCT autorizacion_id) FROM ipress_sim.autorizaciones
UNION ALL SELECT 'usuarios',count(*)-count(DISTINCT usuario_id) FROM ipress_sim.usuarios
UNION ALL SELECT 'servicios',count(*)-count(DISTINCT servicio_id) FROM ipress_sim.servicios;

SELECT count(*) AS accesos_huerfanos
FROM ipress_sim.accesos e LEFT JOIN ipress_sim.atenciones a USING(atencion_id)
WHERE a.atencion_id IS NULL;

COMMIT;
