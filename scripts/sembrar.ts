import type pg from 'pg';
import {pathToFileURL} from 'node:url';
import {run} from './db.js';
import {accounts} from './crear-cuentas.js';
import {profiles} from '../db/seed/generar_perfiles.js';
import {demo} from '../db/seed/generar_demo.js';
export async function seed(c:pg.Client) {
 await c.query('BEGIN');try{await accounts(c);await profiles(c);await demo(c);await c.query('COMMIT');console.log('Semilla de demostración lista.');}
 catch(e){await c.query('ROLLBACK');throw e;}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await run(seed);
