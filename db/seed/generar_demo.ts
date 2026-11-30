import type pg from 'pg';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from '../../scripts/db.js';
export async function demo(c:pg.Client) {
 // Elegir exactamente 30 % de las atenciones elegibles; 1-3 prescripciones y 80 % dispensadas.
 await c.query(`WITH eligible AS (SELECT *,row_number() OVER(ORDER BY md5('1469:'||atencion_id)) AS n,count(*) OVER() AS total
 FROM ipress_sim.atenciones WHERE inicio>='2024-01-01' AND inicio<'2026-01-01'),
 items AS (SELECT e.*,g,row_number() OVER(ORDER BY n,g) AS item FROM eligible e CROSS JOIN LATERAL generate_series(1,1+(n%3)::int) g WHERE n<=round(total*.30)),
 numbered AS (SELECT *,count(*) OVER() AS item_total FROM items)
 INSERT INTO hce_app.prescripcion(prescripcion_id,atencion_id,medicamento_id,dosis,via,frecuencia,estado,prescrito_por,dispensado_por,dispensado_en,dataset_id)
 SELECT 'RX-'||atencion_id||'-'||g,atencion_id,'MED'||lpad((1+(item%15))::text,2,'0'),
 'Dosis de prueba','ORAL','Frecuencia de prueba',CASE WHEN item<=round(item_total*.8) THEN 'DISPENSADA' ELSE 'PRESCRITA' END,
 profesional_id,CASE WHEN item<=round(item_total*.8) THEN profesional_id END,
 CASE WHEN item<=round(item_total*.8) THEN (inicio AT TIME ZONE 'America/Lima')+interval '1 hour' END,'DEMO_SEMILLA' FROM numbered ON CONFLICT DO NOTHING`);
 await c.query(`WITH patients AS (SELECT paciente_id,min(inicio) AS primera FROM ipress_sim.atenciones
 WHERE inicio>='2024-01-01' AND inicio<'2026-01-01' GROUP BY paciente_id),
 chosen AS (SELECT *,row_number() OVER(ORDER BY (paciente_id='P003433') DESC,md5('1469:'||paciente_id)) AS n FROM patients),
 prepared AS (SELECT *,CASE WHEN n<=8 THEN '2025-12-28 08:00'::timestamp ELSE primera+interval '1 day' END AS ingreso FROM chosen WHERE n<=120)
 INSERT INTO hce_app.hospitalizacion(hosp_id,paciente_id,servicio_id,cama,ingreso,alta,estado,dataset_id)
 SELECT 'HOSP-'||lpad(n::text,3,'0'),paciente_id,'S0'||(1+((n-1)%4)),(1+((n-1)/4)%10)::int,
 ingreso AT TIME ZONE 'America/Lima',CASE WHEN n>8 THEN (ingreso+interval '2 days') AT TIME ZONE 'America/Lima' END,
 CASE WHEN n<=8 THEN 'ACTIVA' ELSE 'ALTA' END,'DEMO_SEMILLA' FROM prepared ON CONFLICT DO NOTHING`);
 const {rows}=await c.query(`SELECT DISTINCT a.atencion_id FROM ipress_sim.atenciones a JOIN ipress_sim.resultados r USING(atencion_id)
 WHERE r.es_critico ORDER BY a.atencion_id`);
 const ids=['A0015667',...rows.map(r=>r.atencion_id).filter(id=>id!=='A0015667')].slice(0,20);
 await mkdir(resolve('artifacts/documentos'),{recursive:true});
 for(const id of ids) {
  const pdf=await PDFDocument.create();pdf.setCreationDate(new Date('2026-01-31T12:00:00Z'));pdf.setModificationDate(new Date('2026-01-31T12:00:00Z'));
  const font=await pdf.embedFont(StandardFonts.Helvetica);const page=pdf.addPage([595,842]);
  page.drawText('Centro Médico Valle Andino',{x:50,y:780,size:18,font});page.drawText('Informe de laboratorio - Datos de prueba',{x:50,y:740,size:14,font});
  page.drawText(`Atención: ${id}`,{x:50,y:700,size:12,font});page.drawText('Uso docente. Valores biológicos no incluidos.',{x:50,y:660,size:12,font});
  const bytes=await pdf.save();const hash=createHash('sha256').update(bytes).digest('hex');
  await writeFile(resolve('artifacts/documentos',`${id}.pdf`),bytes);
  await c.query(`INSERT INTO hce_app.documento(documento_id,atencion_id,tipo,nombre_archivo,blob_key,sha256,subido_por,subido_en,dataset_id)
  VALUES($1,$2,'INFORME_LABORATORIO',$3,$4,$5,'DOC01','2026-01-31T12:00:00Z','DEMO_SEMILLA') ON CONFLICT DO NOTHING`,
  ['DOC-'+id,id,id+'.pdf','demo/'+id+'.pdf',hash]);
 }
}
