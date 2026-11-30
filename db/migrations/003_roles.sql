DO $$ BEGIN
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='hce_owner') THEN CREATE ROLE hce_owner NOLOGIN; END IF;
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='hce_app') THEN CREATE ROLE hce_app NOLOGIN; END IF;
 IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname='auditor_lectura') THEN CREATE ROLE auditor_lectura NOLOGIN; END IF;
 EXECUTE format('GRANT hce_owner, hce_app, auditor_lectura TO %I', session_user);
END $$;
DO $$ BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname IN ('hce_app','auditor_lectura')
 AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)) THEN
 RAISE EXCEPTION 'Un rol de aplicación o auditoría tiene privilegios elevados'; END IF;
END $$;
REVOKE ALL ON SCHEMA ipress_sim,hce_app,hce_audit FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA ipress_sim,hce_app,hce_audit FROM PUBLIC;
GRANT USAGE,CREATE ON SCHEMA ipress_sim,hce_app,hce_audit TO hce_owner;
GRANT ALL ON ALL TABLES IN SCHEMA ipress_sim,hce_app,hce_audit TO hce_owner;
REVOKE ALL ON ALL TABLES IN SCHEMA ipress_sim,hce_app,hce_audit FROM hce_app,auditor_lectura;
REVOKE CREATE ON SCHEMA ipress_sim,hce_app,hce_audit FROM hce_app,auditor_lectura;
GRANT USAGE ON SCHEMA ipress_sim,hce_app,hce_audit TO hce_app;
GRANT SELECT ON ALL TABLES IN SCHEMA ipress_sim TO hce_app;
GRANT SELECT,INSERT,UPDATE ON ALL TABLES IN SCHEMA hce_app TO hce_app;
GRANT INSERT ON hce_audit.evento TO hce_app;
GRANT USAGE ON SCHEMA ipress_sim,hce_audit TO auditor_lectura;
GRANT SELECT ON ALL TABLES IN SCHEMA ipress_sim TO auditor_lectura;
ALTER DEFAULT PRIVILEGES IN SCHEMA ipress_sim GRANT SELECT ON TABLES TO hce_app,auditor_lectura;
ALTER DEFAULT PRIVILEGES IN SCHEMA hce_app GRANT SELECT,INSERT,UPDATE ON TABLES TO hce_app;
