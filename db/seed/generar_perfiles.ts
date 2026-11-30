import type pg from 'pg';
import {createHash} from 'node:crypto';
export function numberFor(id:string) {return createHash('sha256').update('1469:'+id).digest().readUInt32BE(0);}
export async function profiles(c:pg.Client) {
 const {rows}=await c.query('SELECT paciente_id FROM ipress_sim.pacientes ORDER BY paciente_id');
 const names=['María','José','Ana','Luis','Rosa','Carlos','Elena','Jorge'];
 const surnames=['Quispe','Flores','Sánchez','García','Rojas','Torres','Huamán','Vargas'];
 const allergies=['penicilina','AINE','látex','mariscos'];
 const selected=new Set(rows.filter(r=>r.paciente_id!=='P003433').sort((a,b)=>numberFor(a.paciente_id)-numberFor(b.paciente_id)).slice(0,Math.round(rows.length*.12)).map(r=>r.paciente_id));
 const data=rows.map(r=>{const n=numberFor(r.paciente_id);return {paciente_id:r.paciente_id,nombre_mostrado:`${names[n%8]} ${surnames[(n>>>4)%8]} ${surnames[(n>>>8)%8]}`,
 documento_demo:'99'+r.paciente_id.slice(1),grupo_sanguineo:['O+','O+','O+','O+','A+','B+','AB+','O-'][n%8],alergias:selected.has(r.paciente_id)?[allergies[n%4]]:[]};});
 await c.query(`INSERT INTO hce_app.paciente_perfil(paciente_id,nombre_mostrado,documento_demo,grupo_sanguineo,alergias)
 SELECT paciente_id,nombre_mostrado,documento_demo,grupo_sanguineo,alergias FROM jsonb_to_recordset($1::jsonb)
 AS x(paciente_id text,nombre_mostrado text,documento_demo text,grupo_sanguineo text,alergias text[]) ON CONFLICT DO NOTHING`,[JSON.stringify(data)]);
}
