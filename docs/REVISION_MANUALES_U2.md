# C14 · Revisión de manuales de Unidad II

Fecha: 30/11/2026. Originales revisados sin modificarlos: `PSMA01469_U2_T1_Manual_SQL_v03_alumno.docx` y `PSMA01469_U2_T2_Manual_PowerBI_v03_alumno.docx`, en `08_Claude/02_Unidad_2/Manuales/`.

Se ejecutaron los 18 SELECT del manual SQL contra **main real**, dentro de `BEGIN READ ONLY`, con `auditor_lectura`; todos funcionaron. No se ejecutaron CREATE ROLE, GRANT ni cargas del docente. Los recuentos de Power BI se contrastaron mediante las reglas SQL equivalentes; no se abrió ni ejecutó un archivo PBIX ni se validó el motor DAX. Evidencia completa, consultas y resultados: [revision-manuales-u2-resultados.json](revision-manuales-u2-resultados.json). Repetición: `npx tsx scripts/revisar-manuales.ts`, con secretos locales configurados.

## Conexión del alumno

| Campo | Valor comprobado |
|---|---|
| Servidor directo | `ep-shiny-salad-bege1wjf.c-9.us-east-2.aws.neon.tech` |
| Puerto / base | `5432` / `neondb` |
| Usuario | `auditor_lectura` |
| TLS | Obligatorio; validar certificado (`verify-full`) |
| Zona | `America/Lima` |
| PostgreSQL real | `18.7` |
| Permisos | SELECT en las siete tablas y cuatro vistas de `ipress_sim`, y vistas `hce_audit.v_*`; sin escritura ni lectura de cuentas/sesiones del aplicativo ni de `hce_audit.evento` |

La contraseña se entrega por el canal privado del docente, nunca en el manual, Git o código M. En DBeaver configure SSL con validación de certificado. Para una variante de Power BI conectada a Neon: Obtener datos → Base de datos PostgreSQL, servidor y base anteriores, autenticación de base de datos, conexión cifrada. Seleccione solo las tablas de `ipress_sim`; no importe además sus vistas como hechos duplicados. La ruta Excel del manual continúa siendo válida.

## Diferencias y correcciones sugeridas

| Ubicación | Texto o supuesto del material | Comprobado / corrección sugerida |
|---|---|---|
| Ambos, ficha «Versión» | El nombre es v03 pero el interior dice v02 y PostgreSQL 16 | Actualizar ficha a v03 y distinguir comprobación original de nueva comprobación en PostgreSQL 18.7. Las consultas no requieren cambios de sintaxis. |
| SQL §3.1 | Crear proyecto `psma01469-caso`, AWS São Paulo, cargar histórico | Para este curso la base ya está aprovisionada en AWS us-east-2. Sustituir por «Use la conexión de solo lectura entregada; no cree ni recargue main». Mantener instrucciones de carga solo para una base docente independiente. |
| SQL §3.1, paso 6 | Crear rol y GRANT | El alumno no dispone de esos permisos. `auditor_lectura` ya existe; no ejecutar este bloque en la conexión del alumno. |
| SQL §3.2 SSL | Modo `require` | Recomendar validación de certificado/host (`verify-full`); el acceso comprobado la utiliza. |
| SQL §4 | Resultados con histórico 2022–2024 | Main contiene también 2025. Declarar el universo en cada consulta. Filtrar por inicio de la atención desde 2022-01-01 inclusive hasta 2025-01-01 exclusivo para reproducir el histórico. |
| SQL paso 2 | 18.000 / 54.000 / 8.193 / 6.500 / 60 | Sin filtro: atenciones 26.000, accesos 78.000, resultados 11.770, pacientes 8.500, usuarios 60. Autorizaciones 567, frente a 389 históricas. No interpretar la diferencia como fallo de carga. Para pacientes use la base histórica original: contar pacientes atendidos no reproduce el padrón de 6.500. |
| SQL paso 6 | 18.000 / 17.532 / 17.526 / 6.097 | Sin filtro: 26.000 filas, 25.330 con cierre, 25.410 con diagnóstico, 7.559 pacientes atendidos distintos. Añadir filtro de periodo en atenciones si se esperan las cifras históricas. |
| SQL paso 7 | Tres años | Aparece una cuarta fila: 2025 = 8.000. Filtrar periodo para actividad previa a 2025. |
| SQL paso 8 | Servicios: 3.714 / 3.641 / 3.611 / 3.558 / 3.476 | Sin filtro: Ginecologia 5.322, Odontologia 5.207, Pediatria 5.183, Medicina interna 5.168, Medicina general 5.120. Agregar WHERE sobre `a.inicio` antes de GROUP BY para comparación histórica. |
| SQL paso 9 | 54.000 combinadas / 18.000 únicas | Actual: 78.000 / 26.000. Sigue siendo relación 3:1; filtrar `a.inicio` para el histórico. |
| SQL paso 10 | 9.807 sin resultados | Actual: 14.230. Añadir filtro de `a.inicio` junto a `r.resultado_id IS NULL` para el histórico. |
| SQL pasos 11–12 | Indicadores de tres años | Mantienen los resultados de 2022/2023 y añaden 2025. No hay diferencia de definición ni de nombres. 2024 conserva su carácter de ejercicio en el material; resultados técnicos en JSON. |
| SQL paso 14 y papel de trabajo §6 | 78 eventos, una cuenta | Consulta sin filtro: **176**, una cuenta U060. Para reproducir 78, unir atenciones y filtrar su inicio a 2022–2024. El periodo se define por la atención, no por el año de momento. |
| SQL paso 15 | 266 no autorizados / 389 autorizados | Sin filtro: 376 / 567, todos EXITO. Añadir `AND anio BETWEEN 2022 AND 2024` a `WHERE fuera_horario` para reproducir 266/389. |
| SQL §5 | Cargar incremento 2025 y luego verificar | Ya está incorporado. El alumno ejecuta únicamente las dos consultas de verificación: 26.000/78.000/11.770/8.500, claves distintas iguales a filas y cero accesos huérfanos. No recargar main. |
| Power BI §2 y §7 | Abrir Excel histórico y anexar Excel 2025 | Válido para Excel. Si se usa PostgreSQL actual, los datos ya incluyen 2025: omitir anexado o se duplicará evidencia. El filtro de año debe propagarse desde atenciones hacia accesos/resultados. |
| Power BI paso 6 | Columna `autorizado_previo` | Es una columna creada por el alumno, no una columna física de accesos. En `ipress_sim.v_accesos` la bandera equivalente se llama **autorizado**. Mantener Merge por acceso_id o renombrar autorizado a autorizado_previo al usar la vista. No importar ambas rutas. |
| Power BI paso 9 | `usuarios_acceso`, `usuarios_profesional` | Son referencias creadas en Power Query, no tablas de Neon. La tabla física es `ipress_sim.usuarios`; crear las dos referencias antes de usar RELATED. |
| Power BI paso 15 | Filtrar `Atenciones Completas` «está en blanco» | Sugerir columna booleana por atención y filtrar FALSE (o importar `v_atenciones.completa`). Una medida agregada no es un filtro explícito de fila tan verificable. No se comprobó este comportamiento en Power BI Desktop. |
| Power BI §6 y §8 | Post Baja = 78, sin autorización = 266, autorizado = 389 | Correcto exclusivamente para atenciones de 2022–2024. Con 2025: **176 / 376 / 567**. Añadir cifras en columna «Con 2025» y explicitar filtro en la alerta final. |

## Consultas sin discrepancia

SQL pasos 1, 3, 4, 5, 13 y 16: siete tablas correctas, muestras con los mismos IDs y horas de Lima, 7.000 atenciones en 2024. Pasos 17–18 (las dos verificaciones de §5): claves únicas y cero huérfanos, como se indicó. No faltan tablas, vistas ni columnas usadas por los 18 SELECT. El JSON serializa fechas en UTC (`Z`); su conversión a Lima conserva las horas impresas en el manual.

## Conciliación Power BI

| Control | 2022–2024 | Todo, con 2025 |
|---|---:|---:|
| Atenciones / accesos | 18.000 / 54.000 | 26.000 / 78.000 |
| Resultados / pacientes | 8.193 / 6.500 (padrón histórico del material) | 11.770 / 8.500 |
| Autorizaciones | 389 | 567 |
| Críticos = oportunos + no oportunos | 1.032 = 772 + 260 | 1.424 = 1.112 + 312 |
| Críticos no oportunos sin notificación | 42 | 57 |
| Críticos notificados fuera de ventana | 218 | 255 |
| U060 posterior a baja | 78 | 176 |
| Fuera de horario: sin / con autorización | 266 / 389 | 376 / 567 |

| Control 2022, sin filtro de servicio | Numerador / denominador | Obtenido | Esperado |
|---|---:|---:|---:|
| Completitud | 4.692 / 5.000 | 93,84 % | 93,84 % |
| Cierre en 24 h | 4.352 / 5.000 | 87,04 % | 87,04 % |
| Trazabilidad | 14.379 / 15.000 | 95,86 % | 95,86 % |
| Notificación en 60 min | 219 / 291 | 75,26 % | 75,26 % |

Para reproducir 78 desde main:

```sql
SELECT count(*)
FROM ipress_sim.v_accesos
WHERE usuario_id='U060' AND cuenta_baja
  AND anio BETWEEN 2022 AND 2024;
```

Los nombres físicos y las reglas de cuatro indicadores son compatibles. Los cambios necesarios en los manuales corresponden sobre todo a conexión, universo temporal y columnas derivadas. Claude puede aplicar estas correcciones; esta revisión no modifica los originales.

## Seguimiento de la ejecución en Desktop · C17

Se intentó localizar el tablero y Desktop el 30/11/2026. La comprobación no pudo ejecutarse con los archivos y aplicaciones identificados. Ver [REVISION_PBIX_DESKTOP.md](REVISION_PBIX_DESKTOP.md). Se encontró el manual Power BI v04; el informe anterior conserva su alcance sobre v03 y SQL equivalente, sin certificar un PBIX.
