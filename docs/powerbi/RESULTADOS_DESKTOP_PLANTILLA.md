# Plantilla · Resultados observados en Power BI Desktop

**PLANTILLA SIN EJECUTAR.** No acredita aprobación del PBIX. Proyecto de referencia disponible: `08_Claude/05_PowerBI/Modelos/ValleAndino.pbip` (C24, 10/12/2026). Completar en Desktop una copia por origen: Excel y PostgreSQL.

## Identificación de la prueba

| Campo | Valor observado |
|---|---|
| Responsable y fecha | Pendiente |
| Archivo y versión del tablero | Pendiente |
| SHA-256 del PBIX antes de la revisión | Pendiente |
| Versión de Power BI Desktop | Pendiente |
| Fuente: Neon o Excel | Pendiente |
| Fecha de actualización de datos / alcance | Pendiente |
| Resultado de actualización | Pendiente |
| Copia de trabajo utilizada | Pendiente |

## Indicadores de control

Seleccionar **2022**, sin filtro de servicio. Registrar numeradores y denominadores, no solo las tarjetas porcentuales.

| ID | Indicador | Referencia SQL | Observado en Desktop | Estado / evidencia |
|---|---|---|---|---|
| P01 | Completitud | 4.692 / 5.000 = 93,84 % | — | NO EJECUTADO |
| P02 | Cierre oportuno | 4.352 / 5.000 = 87,04 % | — | NO EJECUTADO |
| P03 | Trazabilidad | 14.379 / 15.000 = 95,86 % | — | NO EJECUTADO |
| P04 | Notificación oportuna | 219 / 291 = 75,26 % | — | NO EJECUTADO |

## Modelo, alertas y visualizaciones

| ID | Prueba | Esperado | Observado | Estado / evidencia |
|---|---|---|---|---|
| P05 | Apertura y actualización | Sin errores; fuentes identificadas | — | NO EJECUTADO |
| P06 | Modelo | Relaciones 1:N y filtros en una dirección; sin unir directamente accesos con resultados | — | NO EJECUTADO |
| P07 | Año analítico | Calendario filtra por inicio de atención y se propaga a accesos/resultados | — | NO EJECUTADO |
| P08 | Totales con 2025 | 26.000 atenciones, 78.000 accesos, 11.770 resultados, 8.500 pacientes, 567 autorizaciones | — | NO EJECUTADO |
| P09 | Integridad del modelo | Cero claves duplicadas, cero accesos huérfanos, sin anexado doble de 2025 | — | NO EJECUTADO |
| P10 | U060 | 78 en atenciones 2022–2024; 176 incluyendo 2025 | — | NO EJECUTADO |
| P11 | Fuera de horario | Sin autorización: 266 / 376; con autorización: 389 / 567 (histórico / completo) | — | NO EJECUTADO |
| P12 | Críticos | Histórico: 1.032 = 772 + 260; completo: 1.424 = 1.112 + 312 | — | NO EJECUTADO |
| P13 | Excepciones de completitud | Filtro de fila completa FALSE y registros verificables | — | NO EJECUTADO |
| P14 | Críticos no oportunos | Filtrar la condición completa; conservar ausencias como nulos | — | NO EJECUTADO |
| P15 | Servicio | Numeradores de los cinco servicios suman el total sin filtro | — | NO EJECUTADO |
| P16 | Sin críticos | Porcentaje sin denominador queda en blanco | — | NO EJECUTADO |
| P17 | Límites de tiempo | Incluye exactamente 24 h y 60 min; excluye tiempos negativos y exige receptor en notificación | — | NO EJECUTADO |
| P18 | Visuales | Cuatro páginas legibles; porcentajes con denominadores; filtros y alcance visibles | — | NO EJECUTADO |

Si no existe en los datos un caso que pruebe un límite concreto, registrar la limitación. Cualquier caso adicional de prueba debe mantenerse separado del histórico de main; no modificarlo para forzar resultados.

## Discrepancias y cierre

| ID | Valor SQL / regla | Valor Desktop | Causa comprobada o hipótesis | Corrección / segunda prueba |
|---|---|---|---|---|
| — | — | — | — | — |

Resultado global: **NO EJECUTADO**.

Anotar qué se comprobó, qué quedó pendiente y las evidencias. No sustituir valores observados por los esperados para completar la tabla.
