-- El dato de baja histórico se interpreta con el padrón histórico, sin depender
-- de cambios posteriores en las cuentas del aplicativo.
CREATE OR REPLACE VIEW hce_audit.v_cuentas_cesadas_con_actividad AS
SELECT b.*,CASE WHEN b.origen='HISTORICO_2022_2025' THEN u.fecha_baja ELSE c.fecha_baja END AS fecha_baja
FROM hce_audit.v_bitacora_unificada b
LEFT JOIN hce_app.cuenta c ON c.usuario_id=b.actor
LEFT JOIN ipress_sim.usuarios u ON u.usuario_id=b.actor
WHERE b.resultado='EXITO'
 AND (b.momento AT TIME ZONE 'America/Lima')::date >
 CASE WHEN b.origen='HISTORICO_2022_2025' THEN u.fecha_baja ELSE c.fecha_baja END;

REVOKE ALL ON SCHEMA hce_app FROM auditor_lectura;
REVOKE CREATE ON SCHEMA ipress_sim,hce_audit FROM auditor_lectura;
REVOKE ALL ON ALL TABLES IN SCHEMA hce_app,hce_audit FROM auditor_lectura;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA ipress_sim,hce_app,hce_audit FROM auditor_lectura;
REVOKE INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON ALL TABLES IN SCHEMA ipress_sim FROM auditor_lectura;
GRANT USAGE ON SCHEMA ipress_sim,hce_audit TO auditor_lectura;
GRANT SELECT ON ALL TABLES IN SCHEMA ipress_sim TO auditor_lectura;
DO $$ DECLARE item record; BEGIN
 FOR item IN SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
 WHERE n.nspname='hce_audit' AND c.relkind='v' AND left(c.relname,2)='v_' LOOP
  EXECUTE format('GRANT SELECT ON hce_audit.%I TO auditor_lectura',item.relname);
 END LOOP;
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='auditor_lectura' AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
 OR EXISTS (SELECT FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.member WHERE r.rolname='auditor_lectura') THEN
  RAISE EXCEPTION 'El auditor no debe tener privilegios elevados ni pertenecer a otros roles';
 END IF;
 EXECUTE format('GRANT CONNECT ON DATABASE %I TO auditor_lectura',current_database());
END $$;
ALTER DEFAULT PRIVILEGES FOR ROLE hce_owner IN SCHEMA ipress_sim GRANT SELECT ON TABLES TO auditor_lectura;
ALTER ROLE auditor_lectura SET default_transaction_read_only=on;
ALTER ROLE auditor_lectura SET timezone='America/Lima';
ALTER ROLE auditor_lectura SET search_path=pg_catalog,ipress_sim,hce_audit;
ALTER ROLE auditor_lectura SET statement_timeout='60s';
