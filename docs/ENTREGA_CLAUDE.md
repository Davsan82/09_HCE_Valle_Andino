# Entrega visual a Claude · 30/11/2026

**Mensaje de trabajo para Claude:** [ENCARGO_CLAUDE_MATERIALES.md](ENCARGO_CLAUDE_MATERIALES.md). Contiene el encargo completo para corregir manuales, guías y capturas de los materiales.

Aplicativo publicado: https://hce-valle-andino.netlify.app. Las cinco fases están implementadas y la renovación UX/UI incorpora identidad propia, ilustraciones originales, navegación móvil y adaptación de los módulos. Estado funcional y resultados completos en [ESTADO.md](ESTADO.md); pedidos en [CAMBIOS.md](CAMBIOS.md); identidad en [12_Guia_visual.md](12_Guia_visual.md).

## Capturas para los materiales

Imágenes obtenidas directamente del sitio publicado, con escala 1 y captura de página completa. Computadora: ventana de 1366 × 900; celular: 390 × 844. La altura del PNG puede superar la ventana porque incluye todo el contenido. El inicio usa un docente de demostración temporal, eliminado después de capturar; no es la cuenta personal del usuario.

### Login · computadora

![Login en computadora](capturas/ux/login-computadora.png)

### Inicio · computadora

![Inicio en computadora](capturas/ux/inicio-computadora.png)

### Login · celular

![Login en celular](capturas/ux/login-celular.png)

### Inicio · celular

![Inicio en celular](capturas/ux/inicio-celular.png)

## Continuidad

- Las cuatro imágenes y `capturas.json` están versionados para que también estén disponibles desde GitHub; las capturas técnicas anteriores de `artifacts/` siguen siendo locales.
- Para regenerarlas: configurar las variables locales privadas y Chromium, y ejecutar `npm run capturas:ux`. El script crea y elimina su propia cuenta y sesiones; no cambia claves de usuarios reales.
- G1 recibida e incorporada con C12; G2/G3 permanecen sin cambios. No publicar los archivos de `.hce-private`.
- Las últimas pruebas de UX/UI fueron 34/34 Playwright y 36 comprobaciones de publicación, documentadas en ESTADO. Esta entrega añade capturas y documentación, sin cambiar la interfaz ni sus permisos.

C11: usar ahora las 14 capturas de capturas/c02/ para reemplazar las anteriores de C02 en PPT y guías. Conservan nombres y escala 2; procedencia y hashes en capturas/c02/capturas.json. Capturadas en validación con el código actual y sin datos de alumnos.

## C13 completado · 30/11/2026

Capturas actuales de seguridad y pares L01/L03/L06/L07 (seguro/laboratorio) en `docs/capturas/s2/`, con URLs y hashes en `capturas.json`. Incluye DENEGADO, U051, rechazo U060 y exportación CSV con SHA-256 verificado. Solo comportamiento visible y bitácora, sin cadenas de ataque, credenciales ni datos de alumnos. Se abrió una ventana protegida del laboratorio para la captura y se volvió a pausar (401 aun con autenticación básica válida). No se reinició la base. Las cuentas docentes temporales y sus sesiones fueron eliminadas; se conservan los eventos de auditoría. L02/L04/L05 sin capturas. L07 prueba ausencia de lecturas auditadas en lab frente a lecturas registradas en seguro, con login presente como control.

## C14 completado · 30/11/2026

Informe `docs/REVISION_MANUALES_U2.md` y evidencia `docs/revision-manuales-u2-resultados.json`: 18 SELECT del manual ejecutados contra main con auditor_lectura en transacción de solo lectura; 4 controles de 2022 exactos (93,84 %, 87,04 %, 95,86 %, 75,26 %). Se documentan diferencias de conexión, permisos y universo con 2025. Power BI contrastado mediante SQL equivalente, sin afirmar ejecución del PBIX. Originales sin cambios.

## C15 completado · 30/11/2026

Informe `docs/REVISION_GUIAS_UX.md`: G2/G3/G4/G6 y los dos guiones docentes leídos íntegramente; frases y reemplazos exactos para menús/rutas, filtros, FHIR, U060 y L01/L03/L06/L07. No se modificaron materiales externos. Claude debe aplicar las correcciones editoriales propuestas.

## C16 completado · 30/11/2026

U060: **176** accesos históricos exitosos posteriores a la baja en todo el histórico, incluido 2025; **78** en atenciones de 2022–2024. **Unidad 1 usa 78; Unidad 2 con 2025 usa 176.** Ayuda y Panel docente comparten el mismo componente de explicación, sin contar eventos actuales como histórico. Datos de prueba, aceptación y operación SQL actualizados. Recuento corroborado en main por el lector durante C14: 78 + 98 = 176.

## C12 y C04 completados · 30/11/2026

G1 entregada por Claude: `PSMA01469_U1_S1_G1_Acceso_y_uso_de_la_HCE.pdf`. Copia exacta en `web/public/guias/G1_Acceso_y_uso_de_la_HCE.pdf`, enlace junto a G2/G3 en `/ayuda`. SHA-256: `854af568cdfee964c85f98fbfdf30eb0847687bde35ade2ac8f2f7720d34daa8`. No se redactó ni modificó la guía. Esta entrega cierra la dependencia G1 anotada en estados anteriores.

## Validación y próxima acción editorial

C11–C16 cerrados y publicados (código `ffa6589`, revisión `e7fe306`). 34/34 Vitest, 34/34 Playwright, builds seguro/lab, 36 comprobaciones de producción y 7 verificaciones de materiales/lab aprobadas. G1/G2/G3 funcionan en Ayuda; U060 usa la misma explicación en Ayuda y Panel docente. Lab quedó pausado; las cuentas temporales se eliminaron. Detalle y comandos en ESTADO.

Claude: reemplazar capturas antiguas por `capturas/c02/`, usar el índice `capturas/s2/README.md` para seguridad y aplicar las propuestas de ambos informes de revisión a los materiales externos. Codex no editó los manuales, las guías ni los guiones originales. Para Power BI, los recuentos se verificaron mediante SQL; queda fuera de esta revisión ejecutar un PBIX en Desktop.

## C17 · Comprobación PBIX/Desktop pendiente · 30/11/2026

Se realizó la búsqueda del tablero del caso y de Power BI Desktop. No se encontró PBIX/PBIP/PBIT del caso en el curso; se revisaron también ubicaciones adicionales. No se detectó Desktop en el inventario y rutas consultadas (la consulta Appx tuvo una limitación técnica). El manual Power BI v04 ya declara esta validación pendiente. No se ejecutó un PBIX ni se validó DAX: no hay nuevos resultados aprobados de Desktop.

Evidencia, limitaciones y pruebas que faltan en [REVISION_PBIX_DESKTOP.md](REVISION_PBIX_DESKTOP.md). Se solicitó al docente el nombre/ruta del archivo correcto. Sigue pendiente identificar el tablero y disponer de Desktop; la validación SQL anterior se conserva y no sustituye esta prueba. No se modificaron el aplicativo, las bases ni los manuales originales.

## C17 · Preparación lista; ejecución en espera · 30/11/2026

El docente indicó esperar para decidir si Codex o Claude construye el tablero y preparar lo necesario. Se dejó el paquete [powerbi/README.md](powerbi/README.md), las consultas `db/auditoria/04_control_pbix.sql` y la plantilla [RESULTADOS_DESKTOP_PLANTILLA.md](powerbi/RESULTADOS_DESKTOP_PLANTILLA.md). Las consultas se ejecutaron contra main con auditor_lectura y BEGIN READ ONLY: **21 controles de datos aprobados**, más confirmación de identidad del lector y solo lectura. Evidencia en [CONTROL_SQL_RESULTADOS.json](powerbi/CONTROL_SQL_RESULTADOS.json).

La comprobación del PBIX continúa **NO EJECUTADA**: no se creó tablero, no se instaló Desktop ni se modificaron los originales. Pendiente definir responsable, disponer del PBIX y Desktop, y ejecutar las pruebas P01–P18 de la plantilla. Esto corresponde al material Power BI, sin cambios funcionales al aplicativo.
