import {run,root} from './db.js';
import pg from 'pg';
import {randomBytes} from 'node:crypto';
import {appendFile} from 'node:fs/promises';
import path from 'node:path';
// Aprovisionar solo en el destino principal. La rama de validación conserva roles sin LOGIN.
if(process.env.DB_TARGET==='validacion') throw new Error('Aprovisionar accesos solo en el destino principal');
await run(async c=>{
 const url=new URL(process.env.MIGRATION_DATABASE_URL!);
 const values:Record<string,string>={};
 for(const [role,key] of [['hce_app','APP_DB_PASSWORD'],['auditor_lectura','AUDITOR_DB_PASSWORD']]) {
  const secret=process.env[key]||randomBytes(32).toString('base64url');
  await c.query(`ALTER ROLE ${role} LOGIN PASSWORD '${secret.replaceAll("'","''")}'`);
  if(!process.env[key]) values[key]=secret;
  const target=new URL(url);target.username=role;target.password=secret;target.hostname=target.hostname.replace('.c-','-pooler.c-');
  const envKey=role==='hce_app'?'DATABASE_URL':'AUDITOR_DATABASE_URL';values[envKey]=target.toString();
  const probe=new pg.Client({connectionString:target.toString(),connectionTimeoutMillis:20000});await probe.connect();
  try{
   await probe.query('SELECT paciente_id FROM ipress_sim.pacientes LIMIT 1');
   try{await probe.query('DELETE FROM ipress_sim.pacientes WHERE false');throw new Error('El rol pudo escribir en el histórico');}
   catch(e){if((e as {code?:string}).code!=='42501')throw e;}
  }finally{await probe.end();}
 }
 await appendFile(path.join(root,'.env'),'\n'+Object.entries(values).map(([k,v])=>`${k}=${v}`).join('\n')+'\n');
 console.log('Accesos de aplicación y auditor verificados; secretos guardados en .env excluido de Git.');
});
