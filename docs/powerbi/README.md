# Preparación de la comprobación del PBIX

> **Actualización 10/12/2026 · C17 CERRADO.** PostgreSQL validado en Desktop y PBIX final guardado: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` (SHA-256 `997cf52c…29d0`). Ver [REVISION_DOCENTE_DESKTOP.md](REVISION_DOCENTE_DESKTOP.md). Lo que sigue describe el estado anterior.

Estado al 10/12/2026: **proyecto PBIP/TMDL de referencia entregado por C24; preparación C17 completada; ejecución Desktop pendiente del docente**. Abrir `08_Claude/05_PowerBI/Modelos/ValleAndino.pbip` y seguir [C17_MANUAL_V04.md](C17_MANUAL_V04.md). La búsqueda sin archivo descrita en los informes del 30/11 es histórica.

## Archivos preparados

- [Informe de disponibilidad](../REVISION_PBIX_DESKTOP.md): búsqueda del tablero y de Desktop, limitaciones y pruebas pendientes.
- [Consultas de control](../../db/auditoria/04_control_pbix.sql): referencia de indicadores, totales, alertas, críticos, duplicados y huérfanos. Transacción de solo lectura.
- [Plantilla de resultados](RESULTADOS_DESKTOP_PLANTILLA.md): completar con resultados observados cuando se abra el tablero correcto.
- [Resultados del contraste SQL](CONTROL_SQL_RESULTADOS.json): 21 controles de datos aprobados en la base real con `auditor_lectura` y transacción de solo lectura. No son resultados de Desktop.
- [Revisión de manuales](../REVISION_MANUALES_U2.md): diferencias del material y evidencia SQL previa.

## Fuentes y conexión previstas

El manual vigente encontrado es `08_Claude/02_Unidad_2/Manuales/PSMA01469_U2_T2_Manual_PowerBI_v04_alumno.docx`. Sus fórmulas y preparación del modelo son la referencia para quien construya el tablero; este paquete no reemplaza ese manual.

| Campo | Configuración del curso |
|---|---|
| Servidor | `ep-shiny-salad-bege1wjf-pooler.c-9.us-east-2.aws.neon.tech` |
| Base / puerto | `neondb` / `5432` |
| Cuenta | `auditor_lectura` |
| Transporte | TLS, validando certificado |
| Autenticación | Base de datos; contraseña entregada por canal privado, fuera del código M y del repositorio |
| Modo del modelo previsto | Importar |
| Tablas | Las siete tablas de `ipress_sim`; no importar además sus vistas como hechos duplicados |

La base incluye 2025: **no anexar el incremento Excel sobre la importación de Neon**. Si se elige la ruta Excel, seguir el manual con histórico e incremento por separado y registrar las rutas de origen. El universo y el año analítico deben ser los mismos en SQL y en el tablero.

## Secuencia de trabajo cuando se defina el responsable

1. Identificar si existe un tablero del caso o si se construirá uno nuevo. Registrar esa decisión, sin presentar un archivo nuevo como revisión de uno preexistente.
2. Disponer de Power BI Desktop y registrar su versión. Abrir el PBIX correcto, preservando el original durante la comprobación.
3. Registrar origen, fecha, nombre del archivo y SHA-256. No publicar el PBIX ni sus credenciales en un servicio externo por esta comprobación.
4. Ejecutar las consultas de control con el lector. En cada conjunto, `coincide` debe ser TRUE; duplicados y huérfanos deben ser cero. Estos resultados establecen la referencia SQL, no validan Power BI.
5. Actualizar el modelo en Desktop. Comprobar relaciones, DAX, filtros, límites y cuatro páginas siguiendo la plantilla.
6. Completar la tabla con valores realmente observados, capturas legibles y discrepancias. Un caso sin ejecutar permanece **NO EJECUTADO**, nunca APROBADO.
7. Actualizar C17, ESTADO y ENTREGA_CLAUDE. Cerrar C17 solo cuando las pruebas Desktop necesarias hayan sido realizadas y no queden diferencias sin resolver.

No hace falta abrir el laboratorio de seguridad para esta tarea. La comprobación utiliza el histórico del entorno seguro con permisos de lectura.
