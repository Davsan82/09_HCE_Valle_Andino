# C19 · Manual SQL v04 comprobado contra main

30/11/2026. Documento original: `08_Claude/02_Unidad_2/Manuales/PSMA01469_U2_T1_Manual_SQL_v04_alumno.docx`, leído sin modificarlo. **Las 18 consultas coinciden con sus resultados esperados**: pasos 1–16 y las dos de la sección 5.

## Ejecución y conexión

- Usuario real: `auditor_lectura`; base `neondb`; PostgreSQL 18.7; zona `America/Lima`.
- Host directo: `ep-shiny-salad-bege1wjf.c-9.us-east-2.aws.neon.tech`.
- Conexión con `sslmode=verify-full`: cifrado TLS activo y certificado autorizado por el cliente.
- Ejecución completa dentro de `BEGIN READ ONLY`, comprobando `transaction_read_only=on` y cerrando con ROLLBACK.
- Se ejecutaron los SELECT extraídos del DOCX **sin agregar ni retirar filtros**. No se ejecutaron ejercicios opcionales, instrucciones administrativas o cargas de datos.
- Comparación automatizada contra cada tabla «Resultado esperado». Orden de filas irrelevante en UNION ALL sin ORDER BY; fechas contrastadas en Lima; celdas `?` preservadas como incógnitas del ejercicio.

Repetición: `npx tsx scripts/revisar-manuales-v04.ts`, con las variables privadas locales. Evidencia sin secretos y con resultados reservados omitidos: [revision-manuales-u2-v04-resultados.json](revision-manuales-u2-v04-resultados.json). Incluye hash del manual y de cada consulta. No se publican valores calculados de 2024.

## Comparación por paso

| Paso | Comparación con «Resultado esperado» | Resultado |
|---|---|---|
| 1 | Las siete tablas de ipress_sim, con los mismos nombres | Conforme |
| 2 | Atenciones 26.000; accesos 78.000; resultados 11.770; pacientes 8.500; usuarios 60 | Conforme |
| 3 | Las cinco filas de muestra: identificadores, servicio, inicio y cierre | Conforme |
| 4 | Recuento del periodo escrito en el manual, sin publicar su valor en este informe | Conforme |
| 5 | Las cinco atenciones sin cierre, fechas y valores NULL | Conforme |
| 6 | Filtro de inicio 2022–2024: 18.000 filas; 17.532 con cierre; 17.526 con diagnóstico; 6.097 pacientes distintos | Conforme |
| 7 | Solo los tres años del histórico; 2022 = 5.000 y 2023 = 6.000. Fila del año reservado contrastada sin publicarla | Conforme |
| 8 | Ginecologia 3.714; Medicina interna 3.641; Odontologia 3.611; Pediatria 3.558; Medicina general 3.476 | Conforme |
| 9 | Join filtrado: 54.000 filas combinadas y 18.000 atenciones únicas | Conforme |
| 10 | LEFT JOIN filtrado: 9.807 atenciones sin resultado | Conforme |
| 11 | 2022: 4.692/5.000 = 93,84 %; 2023: 5.680/6.000 = 94,67 %. Sin fila 2025; incógnitas del ejercicio no divulgadas | Conforme |
| 12 | 2022: 14.379/15.000 = 95,86 %; 2023: 17.189/18.000 = 95,49 %. Sin fila 2025; incógnitas del ejercicio no divulgadas | Conforme |
| 13 | Las cinco muestras de actividad posterior a la baja, con actor, rol, fechas y acción | Conforme |
| 14 | Con el JOIN y filtro del manual: 78 eventos, una cuenta | Conforme |
| 15 | Con el filtro `anio BETWEEN 2022 AND 2024`: 266 sin autorización y 389 autorizados, EXITO en ambos grupos | Conforme |
| 16 | Cinco resultados críticos no oportunos: IDs, validación, notificación, receptor y NULL | Conforme |
| §5, primera | Atenciones 26.000; accesos 78.000; resultados 11.770; pacientes 8.500; filas iguales a claves distintas | Conforme |
| §5, segunda | Cero accesos huérfanos | Conforme |

## Conclusión

Los filtros añadidos en v04 resuelven las diferencias de alcance identificadas en C14: la base completa incluye 2025, mientras los ejercicios filtrados reproducen el histórico 2022–2024. No se detectaron diferencias de esquema, permisos, sintaxis ni resultados frente a lo impreso. No se necesitan correcciones de esos 18 SELECT a partir de esta ejecución.

La comparación de las incógnitas del ejercicio se limita a las celdas publicadas en el manual; no certifica como «respuesta esperada» un valor que el material deja al alumno. Esta revisión tampoco valida el PBIX ni sus medidas DAX.
