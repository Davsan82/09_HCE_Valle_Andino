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

## C18 · Guías actualizadas · 30/11/2026

G2/G3 reemplazadas por los PDF del 30/11/2026; G4/G5/G6 agregadas en la nueva sección «Sesión 2» de Ayuda. Copias exactas, sin edición de originales.

| Original | Copia pública | SHA-256 |
|---|---|---|
| `PSMA01469_U1_S1_G2_Leer_un_recurso_FHIR.pdf` | `G2_Leer_un_recurso_FHIR.pdf` | `71305827316faade793e0505e9e7dac01f3fea771a05d331295cd8e0cbcf038d` |
| `PSMA01469_U1_S1_G3_Taller_recorrido_y_matriz.pdf` | `G3_Taller_recorrido_y_matriz.pdf` | `592a52c9d181f48ca58088c9f929d873f187ddb28105b1e93d8d43c03e43c2cf` |
| `PSMA01469_U1_S2_G4_Ingenieria_social.pdf` | `G4_Ingenieria_social.pdf` | `5f666025bac1941f171626187e2986ae04cb6f2a31ffc809b4c9161dde519c21` |
| `PSMA01469_U1_S2_G5_Ficha_laboratorio.pdf` | `G5_Ficha_laboratorio.pdf` | `83eebfd833e9bbf0fe44d5285c67717ec93a75f318f7911578a145e03fd32301` |
| `PSMA01469_U1_S2_G6_Instrumento_seguridad.pdf` | `G6_Instrumento_seguridad.pdf` | `3e2009bac952ebf0d70f7b0b70c0f7032ac6e84f1066ae8eea0aa36fea826653` |

## C20 · Ruta real de Medicación · 30/11/2026

Comprobado en Netlify seguro con perfiles temporales DOCENTE y ESTUDIANTE: `/atenciones/A0015667` no contiene pestaña ni sección Medicación. La ruta real es `/pacientes/P003433` → **Medicación**, donde se comprobó la fila de **A0015667** con ambos perfiles. No se crea `15_atencion_medicacion.png` ni una entrada de captura atribuida a una pantalla inexistente. Evidencia de perfiles en `docs/capturas/c02/verificacion-medicacion.json`; capturas técnicas locales en `artifacts/c20/`. Las cuentas temporales se eliminaron con sus sesiones. Para el guion de Demo 1, cambiar «En la atención, abrir Medicación» por «En la historia del paciente P003433, abrir Medicación y localizar A0015667».

## C19 · Manual SQL v04 conforme · 30/11/2026

Se ejecutaron los 18 SELECT originales contra main con auditor_lectura, BEGIN READ ONLY y sslmode=verify-full (TLS y certificado autorizados). Comparación con las tablas Resultado esperado: **18/18 conformes**, incluidos los filtros de los pasos 6–12, 14 y 15. Informe en [REVISION_MANUALES_U2_v04.md](REVISION_MANUALES_U2_v04.md); evidencia en `revision-manuales-u2-v04-resultados.json`. No se publican valores calculados de 2024 ni se modifican originales.

## C21 · Acceso concurrente comprobado; suspensión pendiente · 30/11/2026

Host recomendado: **ep-shiny-salad-bege1wjf-pooler.c-9.us-east-2.aws.neon.tech**, puerto 5432, neondb, auditor_lectura, TLS verify-full. Clave existente por mensaje privado individual del aula; nunca en Git, foros, código M o capturas. Timeout persistente de **60 s** ya configurado y verificado, sin cambios de datos ni permisos de escritura. Prueba de 40 conexiones simultáneas: **40/40 conformes**; evidencia `c21-concurrencia.json`. Detalles de capacidad y límites en [CLASES_U2_CONEXION.md](CLASES_U2_CONEXION.md).

**Pendiente de C21:** no se garantiza ausencia de suspensión durante una clase futura. La revisión automática rechazó cambiar persistentemente la suspensión de main a indefinida (-1), por su impacto potencial en costos/disponibilidad y falta de autorización específica para ese cambio. No se aplicó. Se necesita autorización y definir la ventana de clase/restauración; el estado active observado no equivale a una garantía de disponibilidad.

## C17 · Segunda tanda: alcance v04 revisado, Desktop pendiente · 30/11/2026

Se renovó la búsqueda de PBIX/PBIP/PBIT en 08_Claude y el inventario de aplicaciones: no se localizó tablero del caso ni Power BI Desktop disponible. Se leyó el manual Power BI v04: fuentes Excel presentes; variante PostgreSQL sin anexar 2025; regla lógica de completa del paso 15 contrastada con SQL; alcance de conciliación histórico/completo revisado. **No se ejecutó Power Query, DAX ni un PBIX.** Informe [powerbi/C17_MANUAL_V04.md](powerbi/C17_MANUAL_V04.md). C17 sigue EN CURSO por falta del archivo y del motor, no se declara HECHO. No se modificaron los originales.

## Segunda tanda · Resultado y validación · 30/11/2026

| Pedido, en orden | Resultado | Commit |
|---|---|---|
| C18 | HECHO: G2/G3 actuales y Sesión 2 con G4/G5/G6; PDF exactos y hashes registrados | 5331123 |
| C20 | HECHO: ambos perfiles comprobados; Medicación está en la historia del paciente, no en la ficha de atención; ruta corregida | 4f7a2cc |
| C19 | HECHO: 18/18 SELECT originales v04 conformes; BEGIN READ ONLY y TLS verify-full; sin publicar respuestas reservadas | 129e4aa |
| C21 | EN CURSO: 40/40 clientes con pooling y timeout 60 s conformes; suspensión requiere autorización específica tras rechazo automático | bb1814a |
| C17 | EN CURSO: alcance del manual v04 revisado; falta PBIX del caso y Desktop para ejecutar las dos rutas | ea27b9c |

Validación de esta tanda: TypeScript aprobado; build seguro sin secretos ni escenarios LAB; integridad de las cinco copias de C18 confirmada entre originales, carpeta pública y build; prueba de Ayuda/Panel docente a 320/390/1600 px, sin desbordamiento, con descarga de G1–G6 y verificación SHA-256, aprobada en validación. C20 se comprobó en el sitio seguro publicado con DOCENTE y ESTUDIANTE temporales; cuentas y sesiones eliminadas. No se repitió la regresión completa de fases anteriores porque no se cambió la API ni sus permisos. Lab permanece pausado.

Para las clases: host pooled y entrega privada de contraseña descritos en CLASES_U2_CONEXION.md. No se aplicó el cambio de suspensión rechazado ni se modificaron datos históricos o permisos de escritura. Los resultados SQL y las verificaciones de disponibilidad no certifican la ejecución de Power BI Desktop.

## Publicación comprobada de la segunda tanda · 30/11/2026

Código `d41cece` publicado en Netlify: seguro `6b0df41635e82236b02bb4fe` y laboratorio `6b0df416d0ae95120effe344`, ambos ready. Verificación en producción aprobada: Ayuda/Panel docente a 320/390/1600 px; enlaces G1–G6 descargables, firma PDF y SHA-256 iguales a las copias públicas; sin desbordamiento. Lab devuelve 401 con Basic válido y permanece pausado. Evidencia local: `artifacts/verificacion-materiales.json` y `artifacts/segunda-tanda-despliegues.json`. C21 y C17 conservan los pendientes descritos; no se declara suspensión desactivada ni ejecución de Desktop.
