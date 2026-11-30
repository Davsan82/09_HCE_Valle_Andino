import 'dotenv/config';
import pg from 'pg';
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
export const root = fileURLToPath(new URL('../', import.meta.url));
export const resolve = (...parts: string[]) => path.join(root,...parts);
export async function connect() {
 if(process.env.DB_TARGET && !['destino','validacion'].includes(process.env.DB_TARGET)) throw new Error('DB_TARGET debe ser destino o validacion');
 const url = process.env.DB_TARGET==='validacion' ? process.env.VALIDATION_DATABASE_URL : process.env.MIGRATION_DATABASE_URL;
 if (!url) throw new Error('Falta la conexión de migraciones para el destino seleccionado');
 if (new URL(url).hostname.includes('-pooler')) throw new Error('Las migraciones requieren conexión directa');
 const client = new pg.Client({connectionString:url, connectionTimeoutMillis:20000});
 await client.connect(); await client.query("SET TIME ZONE 'America/Lima'"); return client;
}
export async function migrate(client: pg.Client) {
 for (const file of (await readdir(resolve('db/migrations'))).filter(f=>f.endsWith('.sql')).sort()) {
  await client.query('BEGIN');
  try { await client.query(await readFile(resolve('db/migrations',file),'utf8')); await client.query('COMMIT'); }
  catch(e) { await client.query('ROLLBACK'); throw e; }
  console.log('Migración aplicada:',file);
 }
 // Los objetos pertenecen al rol de migraciones, nunca al rol de la aplicación.
 for (const schema of ['ipress_sim','hce_app','hce_audit']) {
  const {rows}=await client.query('SELECT c.relname,c.relkind FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname=$1 AND c.relkind IN (\'r\',\'v\')',[schema]);
  for (const r of rows) await client.query(`ALTER ${r.relkind==='v'?'VIEW':'TABLE'} ${schema}."${r.relname}" OWNER TO hce_owner`);
  await client.query(`ALTER SCHEMA ${schema} OWNER TO hce_owner`);
 }
}
export async function run(task: (client: pg.Client)=>Promise<void>) {
 const client=await connect(); try { await task(client); } finally { await client.end(); }
}
