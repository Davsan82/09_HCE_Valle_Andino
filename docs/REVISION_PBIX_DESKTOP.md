# Comprobación del PBIX en Power BI Desktop

> **Actualización 10/12/2026 · C17 CERRADO.** PostgreSQL validado en Desktop y PBIX final guardado: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` (SHA-256 `997cf52c…29d0`). Ver [REVISION_DOCENTE_DESKTOP.md](powerbi/REVISION_DOCENTE_DESKTOP.md). Lo que sigue describe el estado anterior.

Fecha: 30/11/2026. Estado: **PENDIENTE DE EJECUCIÓN**.

Tras la búsqueda, el docente indicó esperar para definir si el tablero lo construirá Codex o Claude y preparar lo necesario. No se creará un tablero como sustituto de la comprobación mientras esa decisión siga pendiente. Paquete preparado en [powerbi/README.md](powerbi/README.md), con consultas, 21 controles SQL de referencia aprobados y plantilla Desktop sin ejecutar.

## Resultado de la búsqueda del tablero

No se encontró un archivo `.pbix`, `.pbip` o `.pbit` del caso Valle Andino en la carpeta del curso `E:/Docencia/Continental/Auditoria en Salud/`, incluida `08_Claude/09_HCE_Valle_Andino/`. Se amplió la búsqueda a `E:/Docencia/` y a Documentos, Escritorio y Descargas del usuario.

Se encontraron archivos de otros trabajos. El candidato de nombre genérico `practica1.pbix` del escritorio es un contenedor ZIP válido, pero su definición `Report/Layout` no contiene las referencias buscadas: Valle, IPRESS, atenciones, completitud, U060 o trazabilidad. Esto **no acredita que sea el tablero del caso**; no se modificó ni se usó para validar los materiales. Los ejemplos de otros cursos tampoco se asumieron como el PBIX solicitado.

Se detectó el manual actualizado `08_Claude/02_Unidad_2/Manuales/PSMA01469_U2_T2_Manual_PowerBI_v04_alumno.docx`. Su ficha declara pendiente la validación del PBIX en Desktop y describe el archivo que construirá el alumno; el manual no sustituye al archivo del tablero.

## Disponibilidad de Power BI Desktop

No se detectó Power BI Desktop en el inventario de aplicaciones de Windows, en los procesos activos, en las rutas estándar de instalación ni en los registros consultados de App Paths y desinstalación. La consulta adicional `Get-AppxPackage` no pudo ejecutarse por una limitación del entorno, de modo que no se afirma una ausencia absoluta de instalaciones alternativas.

No se abrió Power BI Desktop, no se instaló software y no se ejecutó ni modificó un PBIX. Se solicitó al docente el nombre y la ruta del tablero para identificar el archivo correcto.

## Pruebas de aceptación que faltan

Todos los resultados de esta tabla están **NO EJECUTADOS EN DESKTOP**. Los valores son referencias de control, no nuevos resultados de esta revisión.

| Prueba | Resultado esperado | Estado |
|---|---|---|
| Abrir el tablero identificado | Apertura sin errores; registrar nombre, versión de Desktop, fecha y hash del archivo | No ejecutado |
| Actualizar las fuentes | Actualización completa; si usa Neon, conexión del lector, sin anexar otra vez 2025 | No ejecutado |
| Modelo y relaciones | Cardinalidades 1:N, filtros en una dirección, calendario por inicio de atención y ausencia de relación directa accesos–resultados | No ejecutado |
| Completitud, 2022, todos los servicios | 4.692 / 5.000 = 93,84 % | No ejecutado |
| Cierre oportuno, 2022 | 4.352 / 5.000 = 87,04 % | No ejecutado |
| Trazabilidad, 2022 | 14.379 / 15.000 = 95,86 % | No ejecutado |
| Notificación oportuna, 2022 | 219 / 291 = 75,26 % | No ejecutado |
| Conciliación con 2025 | Atenciones 26.000; accesos 78.000; resultados 11.770; pacientes 8.500; autorizaciones 567; sin duplicados | No ejecutado |
| Alertas y filtro de periodo | Post baja 78 en atenciones 2022–2024 y 176 en todo el histórico; fuera de horario sin autorización 266 / 376, respectivamente | No ejecutado |
| Críticos no oportunos | Histórico: 1.032 = 772 + 260; con 2025: 1.424 = 1.112 + 312 | No ejecutado |
| Filtros y excepciones | Año/servicio se propagan; completas FALSE muestra incompletas; críticos no oportunos filtra la condición completa | No ejecutado |
| Nulos y límites | Denominador vacío no produce un 0 % inventado; límites inclusivos de 24 h y 60 min; receptor obligatorio | No ejecutado |
| Revisión visual | Cuatro páginas legibles, tasas con denominadores y evidencia de filtros aplicados | No ejecutado |

## Qué se necesita para continuar

1. Identificar el PBIX real del caso mediante su nombre y ruta, o confirmar que todavía no se ha creado. No reemplazar su comprobación por la construcción de un tablero nuevo sin aclarar el alcance.
2. Disponer de Power BI Desktop en este equipo y localizar su instalación si es alternativa a las rutas consultadas.
3. Abrir el archivo correcto y ejecutar las pruebas anteriores. Cualquier diálogo de autenticación que requiera intervención del usuario se atenderá sin publicar credenciales.
4. Registrar resultados observados, diferencias, versión del tablero y evidencias. Solo entonces puede cerrarse la comprobación como aprobada.

Las conciliaciones previas de SQL continúan documentadas en [REVISION_MANUALES_U2.md](REVISION_MANUALES_U2.md) y [revision-manuales-u2-resultados.json](revision-manuales-u2-resultados.json). No prueban por sí solas las medidas DAX, el modelo, la actualización ni las visualizaciones de un PBIX.

El aplicativo HCE, sus bases y su despliegue no se modificaron en esta revisión. Los originales de los manuales permanecen intactos.

## Segunda tanda C17 · 30/11/2026

El nuevo pedido de comprobar el manual v04 se revisó en [powerbi/C17_MANUAL_V04.md](powerbi/C17_MANUAL_V04.md). La búsqueda renovada sigue sin localizar PBIX del caso ni Desktop disponible. Ruta Excel, variante PostgreSQL y regla completa revisadas como preparación; ejecución de ambas rutas, motor M/DAX y visualizaciones siguen sin realizarse.
