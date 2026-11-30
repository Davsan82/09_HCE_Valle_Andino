import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import type pg from 'pg';
import {connect,migrate,resolve} from '../scripts/db.js';
import {loadHistory} from '../scripts/historico.js';
import {seed} from '../scripts/sembrar.js';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
let c:pg.Client;
beforeAll(async()=>{c=await connect();});
afterAll(async()=>{await c?.end();});
async function scalar(sql:string) {return Object.values((await c.query(sql)).rows[0])[0];}
async function snapshot() {
 const result:Record<string,string>={};
 for(const schema of ['ipress_sim','hce_app','hce_audit']){
  const {rows}=await c.query('SELECT tablename FROM pg_tables WHERE schemaname=$1 ORDER BY tablename',[schema]);
  for(const {tablename} of rows) result[`${schema}.${tablename}`]=String(await scalar(`SELECT md5(coalesce(string_agg(row_to_json(t)::text,'' ORDER BY row_to_json(t)::text),'')) FROM ${schema}.${tablename} t`));
 }return result;
}
describe('Fase 1 · histórico',()=>{
 it('conserva los cinco recuentos de aceptación',async()=>{
  for(const [table,n] of Object.entries({pacientes:8500,atenciones:26000,accesos:78000,autorizaciones:567,resultados:11770}))
   expect(Number(await scalar(`SELECT count(*) FROM ipress_sim.${table}`))).toBe(n);
 });
 it('conserva el recorrido S1 y sus tres accesos trazables',async()=>{
  const {rows:[r]}=await c.query(`SELECT a.paciente_id,a.servicio_id,a.profesional_id,a.firma_usuario_id,
  to_char(a.inicio,'YYYY-MM-DD HH24:MI') inicio,to_char(a.cierre,'YYYY-MM-DD HH24:MI') cierre,
  r.es_critico,to_char(r.validado,'YYYY-MM-DD HH24:MI') validado,to_char(r.notificado,'YYYY-MM-DD HH24:MI') notificado,r.receptor_id
  FROM ipress_sim.atenciones a JOIN ipress_sim.resultados r USING(atencion_id) WHERE a.atencion_id='A0015667' AND r.resultado_id='R0007171'`);
  expect(r).toEqual({paciente_id:'P003433',servicio_id:'S04',profesional_id:'U027',firma_usuario_id:'U027',inicio:'2024-03-03 08:07',cierre:'2024-03-03 18:07',es_critico:true,validado:'2024-03-03 13:07',notificado:'2024-03-03 13:39',receptor_id:'U027'});
  expect(Number(await scalar("SELECT count(*) FROM ipress_sim.accesos WHERE atencion_id='A0015667' AND usuario_id='U027' AND origen_ip IS NOT NULL AND sesion_id IS NOT NULL"))).toBe(3);
 });
 it('conserva U060 y los 78 accesos del histórico 2022–2024 posteriores a su baja',async()=>{
  expect((await c.query("SELECT rol,fecha_baja::text FROM ipress_sim.usuarios WHERE usuario_id='U060'")).rows[0]).toEqual({rol:'SOPORTE',fecha_baja:'2024-06-30'});
  const {rows:[r]}=await c.query(`SELECT count(*)::int n,min(e.momento)::date::text primero,max(e.momento)::date::text ultimo
  FROM ipress_sim.accesos e JOIN ipress_sim.atenciones a USING(atencion_id)
  WHERE e.usuario_id='U060' AND e.resultado='EXITO' AND e.momento::date>'2024-06-30' AND a.inicio<'2025-01-01'`);
  expect(r).toEqual({n:78,primero:'2024-07-01',ultimo:'2024-12-15'});
 });
 it('conserva el aviso tardío de 184 minutos y las ocho atenciones del taller',async()=>{
  const {rows:[r]}=await c.query(`SELECT a.atencion_id,a.servicio_id,a.canal,to_char(a.inicio,'YYYY-MM-DD') fecha,
  to_char(r.validado,'YYYY-MM-DD HH24:MI') validado,to_char(r.notificado,'YYYY-MM-DD HH24:MI') notificado,r.receptor_id,
  extract(epoch FROM r.notificado-r.validado)/60 AS minutos FROM ipress_sim.resultados r JOIN ipress_sim.atenciones a USING(atencion_id) WHERE resultado_id='R0006992'`);
  expect(r).toMatchObject({atencion_id:'A0015230',servicio_id:'S03',canal:'TELECONSULTA',fecha:'2024-01-01',validado:'2024-01-01 23:58',notificado:'2024-01-02 03:02',receptor_id:'U004'});expect(Number(r.minutos)).toBe(184);
  expect(Number(await scalar("SELECT count(*) FROM ipress_sim.atenciones WHERE atencion_id IN ('A0000003','A0000039','A0005001','A0005014','A0005022','A0005026','A0011021','A0011023')"))).toBe(8);
 });
});
describe('Fase 1 · repetibilidad y semilla',()=>{
 it('repite dos veces las cinco migraciones sin errores ni cambios en los datos',async()=>{
  const before=await snapshot();await migrate(c);await migrate(c);expect(await snapshot()).toEqual(before);
 });
 it('repite la carga y la semilla sin duplicar ni modificar datos',async()=>{
  const before=await snapshot();await loadHistory(c);await seed(c);expect(await snapshot()).toEqual(before);
 });
 it('crea 8.500 perfiles, 12 % con alergias y P003433 sin alergias',async()=>{
  expect(Number(await scalar('SELECT count(*) FROM hce_app.paciente_perfil'))).toBe(8500);
  expect(Number(await scalar('SELECT count(*) FROM hce_app.paciente_perfil WHERE cardinality(alergias)>0'))).toBe(1020);
  expect(await scalar("SELECT alergias FROM hce_app.paciente_perfil WHERE paciente_id='P003433'")).toEqual([]);
 });
 it('crea 101 cuentas con bcrypt y conserva roles y bajas',async()=>{
  expect(Number(await scalar("SELECT count(*) FROM hce_app.cuenta WHERE dataset_id='DEMO_SEMILLA'"))).toBe(101);
  expect(Number(await scalar("SELECT count(*) FROM hce_app.cuenta WHERE password_hash NOT LIKE '$2b$12$%' AND password_hash NOT LIKE 'bcrypt-sha256-v1$$2b$12$%'"))).toBe(0);
  expect(Number(await scalar('SELECT count(*) FROM hce_app.cuenta c JOIN ipress_sim.usuarios u USING(usuario_id) WHERE c.rol_app<>u.rol OR c.fecha_baja IS DISTINCT FROM u.fecha_baja'))).toBe(0);
  expect(await scalar("SELECT activa FROM hce_app.cuenta WHERE usuario_id='U060'")).toBe(false);
 });
 it('crea medicación para 30 %, 80 % dispensada y 120 hospitalizaciones con ocho activas',async()=>{
  const eligible=Number(await scalar("SELECT count(*) FROM ipress_sim.atenciones WHERE inicio>='2024-01-01' AND inicio<'2026-01-01'"));
  expect(Number(await scalar('SELECT count(DISTINCT atencion_id) FROM hce_app.prescripcion'))).toBe(Math.round(eligible*.3));
  const total=Number(await scalar('SELECT count(*) FROM hce_app.prescripcion'));
  expect(Number(await scalar("SELECT count(*) FROM hce_app.prescripcion WHERE estado='DISPENSADA'"))).toBe(Math.round(total*.8));
  expect(Number(await scalar('SELECT count(*) FROM hce_app.hospitalizacion'))).toBe(120);
  expect(Number(await scalar("SELECT count(*) FROM hce_app.hospitalizacion WHERE estado='ACTIVA'"))).toBe(8);
  expect(Number(await scalar("SELECT count(*) FROM hce_app.hospitalizacion WHERE servicio_id='S05'"))).toBe(0);
 });
 it('genera 20 documentos PDF con hashes válidos e incluye A0015667',async()=>{
  const {rows}=await c.query('SELECT * FROM hce_app.documento');expect(rows).toHaveLength(20);
  expect(rows.some(r=>r.atencion_id==='A0015667')).toBe(true);
  for(const r of rows){const bytes=await readFile(resolve('artifacts/documentos',r.nombre_archivo));expect(bytes.subarray(0,4).toString()).toBe('%PDF');expect(createHash('sha256').update(bytes).digest('hex')).toBe(r.sha256);}
 });
});
describe('Fase 1 · permisos efectivos',()=>{
 async function asRole(role:string,sql:string,code?:string){
  await c.query('BEGIN');try{await c.query(`SET LOCAL ROLE ${role}`);
   if(code) await expect(c.query(sql)).rejects.toMatchObject({code});else await c.query(sql);
  }finally{await c.query('ROLLBACK');}
 }
 it('permite leer el histórico y crear una nota y un evento',async()=>{
  await asRole('hce_app','SELECT paciente_id FROM ipress_sim.pacientes LIMIT 1');
  await asRole('hce_app',"INSERT INTO hce_app.nota(atencion_id,autor_id,texto,dataset_id) VALUES('A0015667','U027','Prueba transaccional','TEST')");
  await asRole('hce_app',"INSERT INTO hce_audit.evento(ocurrido_en,dataset_id,entorno,actor_id,rol,accion,recurso_tipo,recurso_id,resultado,request_id,regla) VALUES(now(),'TEST','SEGURO','DOC01','DOCENTE','LECTURA','CUENTA','DOC01','EXITO','test','test')");
 });
 it('niega INSERT, UPDATE, DELETE, TRUNCATE y DDL en todas las tablas históricas',async()=>{
  for(const {tablename} of (await c.query("SELECT tablename FROM pg_tables WHERE schemaname='ipress_sim'")).rows){
   for(const sql of [`INSERT INTO ipress_sim.${tablename} DEFAULT VALUES`,`UPDATE ipress_sim.${tablename} SET ${tablename==='servicios'?'nombre=nombre':tablename==='usuarios'?'alias=alias':tablename==='pacientes'?'alias=alias':tablename==='atenciones'?'canal=canal':tablename==='accesos'?'accion=accion':tablename==='autorizaciones'?'justificacion=justificacion':'prueba=prueba'} WHERE false`,`DELETE FROM ipress_sim.${tablename} WHERE false`,`TRUNCATE ipress_sim.${tablename} CASCADE`,`ALTER TABLE ipress_sim.${tablename} ADD COLUMN test_denegado text`]) await asRole('hce_app',sql,'42501');
  }
 });
 it('niega borrar, actualizar, truncar y alterar la bitácora',async()=>{
  for(const sql of ["DELETE FROM hce_audit.evento WHERE false","UPDATE hce_audit.evento SET motivo='x' WHERE false",'TRUNCATE hce_audit.evento','ALTER TABLE hce_audit.evento ADD COLUMN test_denegado text']) await asRole('hce_app',sql,'42501');
 });
 it('permite consultar las vistas como auditor y le niega escritura y cuentas',async()=>{
  await asRole('auditor_lectura','SELECT * FROM hce_audit.v_bitacora_unificada LIMIT 1');
  await asRole('auditor_lectura','SELECT * FROM hce_app.cuenta','42501');
  await asRole('auditor_lectura','DELETE FROM ipress_sim.pacientes WHERE false','42501');
 });
});
