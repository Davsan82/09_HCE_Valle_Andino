# C17 · Resultados observados en Power BI Desktop · 10/12/2026

> **Actualización 10/12/2026 · C17 CERRADO.** PostgreSQL validado en Desktop y PBIX final guardado: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` (SHA-256 `997cf52c…29d0`). Ver [REVISION_DOCENTE_DESKTOP.md](REVISION_DOCENTE_DESKTOP.md). Lo que sigue describe el estado anterior.

**Resultado parcial: ruta Excel aprobada en el motor; C17 continúa EN CURSO.** PostgreSQL no está validado en Desktop. Tampoco se ha cerrado la revisión visual de las cuatro páginas ni guardado un PBIX final.

Power BI Desktop 2.160.1233.0, instalado desde el paquete oficial de Microsoft. Responsable: Codex, con intervención del docente para los avisos de Windows y privacidad. Copia local: `09_HCE_Valle_Andino/artifacts/powerbi-c17/Excel_base/ValleAndino.pbip`. El modelo se abrió en Desktop y se consultó su instancia local real de Analysis Services con TOM/ADOMD; no se sustituyó la ejecución del motor por resultados SQL.

## Controles 2022 sin servicio

| Prueba | Valor observado | Resultado |
|---|---|---|
| P01 Completitud | 4.692 / 5.000 = 93,84 % | CONFORME |
| P02 Cierre oportuno | 4.352 / 5.000 = 87,04 % | CONFORME |
| P03 Trazabilidad | 14.379 / 15.000 = 95,86 % | CONFORME |
| P04 Notificación oportuna | 219 / 291 = 75,26 % | CONFORME |

## Modelo y conciliación observados

| Prueba | Observación en el motor | Resultado |
|---|---|---|
| P05 Excel | Actualización con histórico y, después de corregir las consultas, con incremento | CONFORME |
| P06 Relaciones | Siete relaciones activas Many→One, OneDirection | CONFORME |
| P07 Año analítico | Calendario filtra el histórico por inicio de atención y propaga el alcance a accesos/resultados | CONFORME |
| P08 Incremento | 26.000 atenciones; 78.000 accesos; 11.770 resultados; 8.500 pacientes; 567 autorizaciones | CONFORME |
| P09 Integridad | Cero duplicados de accesos; cero accesos huérfanos; cero duplicados de atenciones | CONFORME |
| P10 U060 | 78 histórico; 176 completo | CONFORME |
| P11 Fuera de horario | Sin autorización 266 / 376; con autorización 389 / 567, histórico / completo | CONFORME |
| P12 Críticos | Histórico 1.032 = 772 + 260; completo 1.424 = 1.112 + 312 | CONFORME |
| P13 completa | Columna lógica importada y 1.403 incompletas históricas, igual a Total − Completas | CONFORME EN MOTOR; visual pendiente de cierre |
| P14 Críticos no oportunos | Recuentos concilian con Total − Oportunos y conservan nulos | CONFORME EN MOTOR |
| P15 Servicios | Diferencia cero al sumar los cinco servicios para los cuatro numeradores, filtro 2022 | CONFORME |
| P16 Sin denominador | Notificación devuelve BLANK | CONFORME |
| P17 Límites | Expresiones reales de las medidas aplicadas a tablas virtuales: incluyen 0/24 h y 60 min, excluyen 24 h + 1 s, 61 min, negativos, cierre vacío y crítico sin receptor | CONFORME |
| P18 Cuatro páginas, filtros sincronizados y PBIX | Definición preparada; revisión visual completa y guardado final pendientes | PENDIENTE |

Las pruebas virtuales son consultas de solo lectura; no se insertaron casos en main. Las filas de resultados y los indicadores anuales de 2024/2025 no se publican.

## Discrepancias corregidas y segunda prueba

1. Las fechas de alta/baja se importaban en blanco. Se incluyeron en la normalización; U060 dejó de quedar vacío.
2. Los Excel del kit contienen celdas ISO con sufijo Z. Excel.Workbook las entrega ajustadas al horario local; al tratarlas como hora de pared se desplazaban cinco horas las alertas. Se recupera el reloj codificado en el Excel mediante DateTimeZone.ToUtc/RemoveZone antes de tipar y redondear al segundo. La ruta PostgreSQL conserva sus horas sin ese ajuste. Segunda prueba histórica: alertas 266/389 conformes; con incremento: 376/567 conformes.
3. La combinación dinámica de fuentes privadas impedía actualizar el incremento. Se separaron las consultas de origen ExcelBase, ExcelIncremento y PostgreSQLCaso. La nueva actualización con ambos Excel concluyó correctamente sin desactivar la protección de privacidad.
4. Se desactivó la creación automática de tablas de fecha y se preparó la sincronización de segmentaciones en PBIR. Esta última debe verificarse visualmente, no se certifica aquí.

## Pendiente para cerrar

PostgreSQL en Desktop: se intentó introducir auditor_lectura desde el archivo privado; el formulario mostró la clave enmascarada, pero la actualización informó «No password has been provided». La entrada remota no quedó registrada por Power BI. No se usó neondb_owner. Hay que guardar correctamente las credenciales en Configuración de origen de datos, cifrado activado; abrir una copia independiente con Fuente=PostgreSQL, actualizar sin anexar Excel y repetir estos controles. Luego revisar las cuatro páginas con filtro 2022, sincronización de filtros y guardar/huellar el PBIX local. No incluir credenciales ni caché con datos en Git.

Evidencias: `../verificaciones/powerbi-excel-controles.json` y `../verificaciones/powerbi-motor-adicional.json`. La plantilla original sigue disponible para las comprobaciones no ejecutadas.
