import type pg from 'pg';
import {readFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {from} from 'pg-copy-streams';
import {resolve} from './db.js';
export async function loadHistory(c:pg.Client) {
 await c.query(await readFile(resolve('db/ipress_sim/01_esquema.sql'),'utf8'));
 // Ejecuta los SQL originales, sustituyendo únicamente las órdenes de psql por COPY streaming.
 for(const file of ['02_cargar_Base_2022_2024.sql','03_cargar_Incremento_2025.sql']) {
  const sql=await readFile(resolve('db/ipress_sim',file),'utf8');
  let pending='';
  try {
   for(const line of sql.split(/\r?\n/)) {
    if(line.startsWith('\\set')) continue;
    if(line.startsWith('\\copy')) {
     if(pending.trim()) await c.query(pending);pending='';
     const m=line.match(/^\\copy (\w+) FROM '([^']+)' (WITH .*)$/);
     if(!m) throw new Error('Orden COPY no reconocida');
     await pipeline(createReadStream(resolve('db/ipress_sim',m[2])),c.query(from(`COPY ${m[1]} FROM STDIN ${m[3]}`)));
    } else pending+=line+'\n';
   }
   if(pending.trim()) await c.query(pending);
  } catch(e){await c.query('ROLLBACK');throw e;}
  console.log('Histórico cargado:',file);
 }
 await c.query(await readFile(resolve('db/ipress_sim/04_vistas.sql'),'utf8'));
 await c.query('SET search_path TO public');
}
