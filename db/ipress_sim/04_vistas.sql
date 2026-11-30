SET search_path TO ipress_sim, public;
CREATE OR REPLACE VIEW v_atenciones AS
SELECT a.*, inicio::date AS fecha_atencion, extract(year from inicio)::int AS anio,
 (diagnostico_codigo IS NOT NULL AND plan_registrado AND firma_usuario_id IS NOT NULL) AS completa,
 (cierre IS NOT NULL AND cierre>=inicio AND cierre<=inicio+interval '24 hours') AS cierre_24h
FROM atenciones a;
CREATE OR REPLACE VIEW v_accesos AS
SELECT e.*, a.inicio::date AS fecha_atencion, extract(year from a.inicio)::int AS anio,
 (e.origen_ip IS NOT NULL AND e.sesion_id IS NOT NULL) AS trazable,
 (z.acceso_id IS NOT NULL AND z.fecha_aprobacion<=e.momento) AS autorizado,
 (extract(hour from e.momento)<7 OR extract(hour from e.momento)>=20) AS fuera_horario,
 (e.resultado='EXITO' AND u.fecha_baja IS NOT NULL AND e.momento::date>u.fecha_baja) AS cuenta_baja
FROM accesos e JOIN atenciones a USING(atencion_id) JOIN usuarios u USING(usuario_id)
LEFT JOIN autorizaciones z USING(acceso_id);
CREATE OR REPLACE VIEW v_resultados AS
SELECT r.*, a.inicio::date AS fecha_atencion, extract(year from a.inicio)::int AS anio,
 (es_critico AND notificado IS NOT NULL AND receptor_id IS NOT NULL AND notificado>=validado AND notificado<=validado+interval '60 minutes') AS oportuno
FROM resultados r JOIN atenciones a USING(atencion_id);
CREATE OR REPLACE VIEW v_indicadores_anuales AS
WITH a AS (SELECT anio,count(*) atenciones,count(*) FILTER(WHERE completa) completas,count(*) FILTER(WHERE cierre_24h) cierre_24h FROM v_atenciones GROUP BY anio),
 e AS (SELECT anio,count(*) accesos,count(*) FILTER(WHERE trazable) trazables FROM v_accesos GROUP BY anio),
 r AS (SELECT anio,count(*) FILTER(WHERE es_critico) criticos,count(*) FILTER(WHERE oportuno) criticos_60min FROM v_resultados GROUP BY anio)
SELECT * FROM a JOIN e USING(anio) JOIN r USING(anio);
