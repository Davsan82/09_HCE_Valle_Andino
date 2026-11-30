import type pg from 'pg';
import bcrypt from 'bcryptjs';
import {randomBytes} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {root} from './db.js';
export async function accounts(c:pg.Client) {
 const {rows}=await c.query("SELECT usuario_id,rol,fecha_baja::text FROM ipress_sim.usuarios ORDER BY usuario_id");
 const all=[...rows,{usuario_id:'DOC01',rol:'DOCENTE',fecha_baja:null},...Array.from({length:40},(_,i)=>({usuario_id:'EST'+String(i+1).padStart(2,'0'),rol:'ESTUDIANTE',fecha_baja:null}))];
 const existing=new Set((await c.query('SELECT usuario_id FROM hce_app.cuenta')).rows.map(r=>r.usuario_id));
 const missing=all.filter(r=>!existing.has(r.usuario_id)); if(!missing.length) return;
 const dest=process.env.CUENTAS_CSV_SALIDA;
 if(!dest || !path.isAbsolute(dest)) throw new Error('CUENTAS_CSV_SALIDA debe ser una ruta absoluta fuera del repositorio');
 const rel=path.relative(root,dest); if(!rel.startsWith('..') && !path.isAbsolute(rel)) throw new Error('El CSV de credenciales debe estar fuera del repositorio');
 const output=['usuario,rol,clave_temporal'];const data=[];
 for(const r of missing) {const password=randomBytes(24).toString('base64url');data.push({...r,hash:await bcrypt.hash(password,12)});output.push(`${r.usuario_id},${r.rol},${password}`);}
 await mkdir(path.dirname(dest),{recursive:true});
 await writeFile(dest,output.join('\n')+'\n',{flag:'wx',mode:0o600});
 for(const r of data) await c.query(`INSERT INTO hce_app.cuenta(usuario_id,login,password_hash,nombre_mostrado,rol_app,activa,fecha_baja)
 VALUES($1,$1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,[r.usuario_id,r.hash,`Personal de prueba ${r.usuario_id}`,r.rol,!r.fecha_baja,r.fecha_baja]);
 console.log('Cuentas creadas; CSV privado guardado fuera del repositorio.');
}
