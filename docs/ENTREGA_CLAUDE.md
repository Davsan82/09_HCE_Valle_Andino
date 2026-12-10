# Entrega a Claude · actualización 10/12/2026

**Estado actual · 10/12/2026:** tercera tanda ejecutada en orden C25 → C22 → C24 → C23 → C17. C25/C22/C24/C23 HECHOS; C17 CERRADO el 10/12/2026: PostgreSQL validado en Desktop y PBIX final `05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` (ver docs/powerbi/REVISION_DOCENTE_DESKTOP.md). C21: Neon rechazó el ajuste de suspensión autorizado para diciembre (HTTP 412, restricción de cuenta). El detalle de cada entrega y sus límites está al final de este documento.

Entregas revisables: [PBIP de referencia](powerbi/ValleAndino_PBIP_v01.zip), [preparación C17](powerbi/C17_MANUAL_V04.md), [A1](artefactos/A1_Detras_de_la_pantalla.html), [A2](artefactos/A2_Tabla_a_FHIR.html), [A5](artefactos/A5_Linea_de_tiempo_A0015667.html), [capturas opción B](capturas/opcion-b/capturas.json). Demo opción B: https://app-opcion-b-valle-andino.netlify.app. Los informes anteriores conservan su contexto histórico.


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

## C21 · Autorización de diciembre y límite de cuenta · 10/12/2026

El docente autorizó mantener exclusivamente main activo todo diciembre de 2026 y restaurar la configuración al terminar el mes. Se programó la restauración para el 01/01/2027 a las 00:00 de Lima (automatización `e1d3e7a9-4ba9-4c8c-a8ea-b84fdf938307`), pero Neon rechazó aplicar suspend_timeout_seconds=-1: **HTTP 412, modifying the suspend interval is not permitted on this account**. Se confirmó que el endpoint conserva suspend_timeout_seconds=0 y se pausó la automatización porque no hay ajuste que restaurar. No se cambió el plan ni se activaron cargos. La autorización ya está concedida; el impedimento actual es la capacidad de la cuenta, no falta de permiso del docente.

## C25 · Guías Unidad II · 10/12/2026

Nueva sección Unidad II en Ayuda con G8/G9/G10/G11; copias exactas sin modificar originales.

| Original | Copia pública | SHA-256 |
|---|---|---|
| `PSMA01469_U2_S3_G8_Plan_y_matriz_de_pruebas.pdf` | `G8_Plan_y_matriz_de_pruebas.pdf` | `d07d434713c35ef12cbc6303f940b9c192bfd907c792dc575c67abc2f954b8b8` |
| `PSMA01469_U2_S3_G9_Consulta_comentada_y_papel_de_trabajo.pdf` | `G9_Consulta_comentada_y_papel_de_trabajo.pdf` | `289df0d5fa77b870c835b55b53fb61a927873b0368281825d6ee7bfb3034d9ee` |
| `PSMA01469_U2_S4_G10_Ficha_de_trazabilidad.pdf` | `G10_Ficha_de_trazabilidad.pdf` | `3d4ced0374518af649682a189b46817fe50a0581854f7a28058ca1f151a681a0` |
| `PSMA01469_U2_S4_G11_Verificar_lo_que_propone_la_IA.pdf` | `G11_Verificar_lo_que_propone_la_IA.pdf` | `034a2b50feafb4fd63d2d9c5af02bbc86035fe1f8e00633f781395e4fb6b21c0` |

## C22 · Opción B entregada · 10/12/2026

Repositorio privado independiente: https://github.com/Davsan82/PSMA01469_App_Auditoria_OpcionB (main, 2d19d0c). Demostración publicada y verificada HTTP 200: https://app-opcion-b-valle-andino.netlify.app (deploy 6b1ae7a0c51805d15cc4e534, ready).

ZIP para el aula: `08_Claude/11_Aplicacion_opcion_B/PSMA01469_App_OpcionB_v01.zip`, 17 archivos, SHA-256 `68b6c309598ceaca9cf45e87700fb730fec0d3f21ab6071ea8eaed8464b1f49a`. Sin Excel, credenciales ni carpeta docente. Doble clic en index.html; las bibliotecas están incluidas y las cargas quedan en el navegador. Para registrar la huella real de reglas.js el usuario selecciona ese archivo en el control de evidencia.

Aceptación: 22 casos, una falla sembrada por regla; corregir cada regla deja las otras cinco fallas; todas corregidas: 22/22. Control 2022: 93,84 / 87,04 / 95,86 / 75,26 %, U060 histórico 78 y completo 176. Conciliación de siete tablas con/sin incremento, duplicado rechazado, denominador cero Sin datos, evidencia JSON y CSV verificados. Sin publicar respuestas de indicadores 2024/2025.

Pruebas reales file:// sin conexión: Chrome for Testing 149.0.7827.55 (3.731 ms), Firefox 159.0 (6.666 ms), Edge 158.0.4370.61 (5.205 ms), histórico y cálculo <10 s en esta computadora. Cero HTTP y cero errores JS; anchuras 390, 1366 y 1920, sin desborde. Versiones concretas registradas: no se afirma una certificación para futuras versiones. Pruebas de terminal equivalentes a las del botón.

Clave y asignación quedan exclusivamente fuera del repositorio/ZIP/demo, en `11_Aplicacion_opcion_B/docente/CLAVE_DOCENTE.md` y `ASIGNACION.md`. No incorporarlas al aula. Capturas para Claude: `11_Aplicacion_opcion_B/capturas/capturas.json` y cinco PNG (panel, tarjetas 2022, excepciones R2 y pruebas antes/después de ajustar R2). Actualizar sesión 4, G11 y forma de acceso del trabajo aplicativo usando estas evidencias; no se editaron sus originales.

## C24 · Proyecto de referencia Power BI · 10/12/2026

Entregado `08_Claude/05_PowerBI/Modelos/ValleAndino.pbip` con TMDL, consultas Excel/PostgreSQL, siete relaciones, quince medidas, columnas de alertas y `completa` del paso 15. Cuatro páginas PBIR con tarjetas, filtros de excepciones y matriz. Sin credenciales, caché ni datos cargados. Instrucciones y huellas en LEEME.md y SHA256.json del mismo directorio.

Formato comprobado con el deserializador oficial TMDL de Microsoft 19.84.1 (10 tablas/7 relaciones/15 medidas) y 37 JSON contra esquemas oficiales. La ruta PostgreSQL no anexa Excel; la ruta Excel tiene incremento opcional una sola vez y detiene duplicados. No se ejecutó el motor M/DAX ni Desktop; la prueba funcional y el renderizado permanecen para C17. La plantilla de resultados está copiada junto al PBIP, sin declarar pruebas aprobadas. No se editaron los manuales.

## C23 · A1, A2 y A5 · 10/12/2026

Entregados los tres HTML autocontenidos en `08_Sesiones_sincronicas/Artefactos/`: A1_Detras_de_la_pantalla.html, A2_Tabla_a_FHIR.html y A5_Linea_de_tiempo_A0015667.html. No requieren servidor, fuentes externas ni red. Se conservaron paleta y estilo de A3/A4 con tipografías locales; A3/A4 y las guías no fueron modificados.

A1 permite explorar capas y recorrer ida/respuesta; A2 reproduce el JSON de G2, relaciona campos al enfocar/pasar el cursor y conserva las cuatro referencias; A5 conserva los tres eventos, IP/sesión exactas y plazos 32 min / 10 h. Distingue eventos de accesos de los campos validado/notificado/cierre, sin inventar eventos históricos adicionales. Incluye preguntas con retroalimentación.

Aceptación: nueve recorridos file:// offline (Chrome 149, Firefox 159, Edge 158); cero solicitudes HTTP y errores JS; teclado, controles y JSON comprobados; anchuras 390/1366/1920 sin desborde. Axe-core 4.10.3: cero violaciones detectadas WCAG A/AA en claro/oscuro; comprobación automatizada que no sustituye una evaluación humana integral. Capturas revisadas visualmente y resultados conservados para continuidad.

## C17 · Preparación final para el docente · 10/12/2026

HECHA la preparación de esta tanda: existe el PBIP de C24, con LEEME, inventario SHA-256 y RESULTADOS_DESKTOP_PLANTILLA.md junto al proyecto. Procedimiento actualizado en docs/powerbi/C17_MANUAL_V04.md. El docente dispone de dos rutas separadas (Excel con/sin incremento y PostgreSQL sin anexado), controles 2022, `completa` del paso 15 y conciliación por alcance.

**C17 global permanece EN CURSO: actualización y validación en Desktop NO EJECUTADAS.** No se rellenaron resultados observados con valores de referencia. No se encontró proceso ni ejecutable en las dos rutas estándar comprobadas. La falta anterior del archivo quedó resuelta; queda la comprobación humana del motor y sus visuales. No se modificaron los manuales.

### Evidencias versionadas de la tercera tanda

- `docs/verificaciones/`: aceptación de reglas, navegadores y accesibilidad de la opción B; estructura Power BI.
- `docs/capturas/opcion-b/` y `docs/capturas/artefactos-c23/`: capturas y manifiestos/resultados. Opción B: axe AA sin violaciones detectadas antes y después de cargar histórico/probar reglas (Chrome), además del recorrido offline en tres navegadores.
- `docs/artefactos/`: copias exactas de A1/A2/A5 y SHA256.json.
- `docs/powerbi/ValleAndino_PBIP_v01.zip`: copia completa sin datos del proyecto externo de C24; SHA-256 `7d78015ed9974492aaf8e6c56e8eb02824224e84ac176a5bf35eefc5e780ca32`. Incluye instrucciones y plantilla no ejecutada.

No se publican la clave docente, datos de alumnos ni respuestas de los indicadores reservados de 2024/2025. Los modelos sin datos y las vistas de 2022 no resuelven esos ejercicios por adelantado.

## Publicación y comprobación final · 10/12/2026

Entrega HCE subida a GitHub en `152f270`. Netlify seguro `6b1aeb760842ca8f64f61476`: ready. Verificación real con docente temporal aprobada: /ayuda y /docente a 320/390/1600 px, sin desborde; sección Unidad II visible; diez PDF G1–G6/G8–G11 descargables, firma PDF y SHA-256 iguales a las copias públicas. G8–G11 también coinciden byte por byte con los originales y el build. La cuenta y sus sesiones temporales se eliminaron al terminar. Lab continúa pausado y responde 401 con Basic válido. Evidencia: docs/verificaciones/materiales-netlify.json.

La opción B tiene repositorio independiente sincronizado en `2d19d0c`, demo ready y comprobación de carga real sin envíos; docs/verificaciones/opcion-b-publicacion.json. Ninguna prueba cambió el histórico ni permisos de escritura. Pendientes efectivos: C17 (ejecución Desktop por el docente) y C21 (capacidad de la cuenta Neon para desactivar suspensión; autorización de diciembre ya concedida).

## C26 · Segunda revisión de opción B · 10/12/2026

**HECHO.** Repositorio independiente main `51139b0`, reglas versión 1.0.1. ZIP del aula `11_Aplicacion_opcion_B/PSMA01469_App_OpcionB_v01.zip`, 17 archivos, SHA-256 `98ce6f6162d27b9feb8a33abe58c5f441c1375eb85e2bf196b806d5e3a1b3ef6`. Demo https://app-opcion-b-valle-andino.netlify.app, deploy `6b1afe3805ac7c21e47ae653` ready; carga y reglas comprobadas en producción, sin envíos de archivos ni acceso público a la carpeta docente.

R2/R4 tienen efectos observables en los ejercicios 2022–2023 y R5/R6 en las alertas históricas. La explicación de cada desviación, correcciones y valores antes/después está exclusivamente en la clave docente local, fuera de Git, ZIP y demo. Clave recodificada a UTF-8. Se conservan una falla por regla y 22 casos; 16/22 iniciales, 22/22 corregidos, cuatro controles 2022 y U060 78/176 conformes. Lectura/cálculo local: Chrome 4,10 s, Firefox 5,82 s, Edge 5,64 s; cero HTTP, errores JS y desbordes en 390/1366/1920. Axe AA sin violaciones detectadas.

**Claude: cambiaron las cinco capturas de opción B.** Sustituir las usadas en G11 y sesión 4 por `docs/capturas/opcion-b/`, con su manifiesto. Usar la versión 1.0.1 del ejercicio; no conservar las antiguas cifras sembradas de las tarjetas. Las guías originales G11 y sesión 4 no se editaron para este cambio. La captura 05 usa una ventana más alta para mostrar la tabla completa; dimensiones y procedencia constan en capturas.json.

G11 actual de Claude, con la sección de acceso del 10/12, copiada exactamente en `/ayuda`: original `PSMA01469_U2_S4_G11_Verificar_lo_que_propone_la_IA.pdf` → `G11_Verificar_lo_que_propone_la_IA.pdf`, SHA-256 **`2afeff50fc285058ad42c62eef5a6afb68ede6ea5a5a936d8ba4c816df25be5a`**. Este hash sustituye para la entrega vigente al de la tercera tanda; los registros anteriores se conservan como histórico.

Guía del trabajo aplicativo v03: acceso al ZIP/doble clic y demo, carga única del incremento, evidencia y huella real de reglas, y prompt de revisión limitado a reglas.js actualizados en los originales DOCX/PDF locales. PDF de 16 páginas exportado con Word y revisado visualmente. Se corrigió también la referencia rápida a Medicación: `/pacientes/P003433`. Los manuales SQL/Power BI v04 se mantienen sin modificar.

## C17 · Ejecución parcial y correcciones del modelo · 10/12/2026

Excel histórico e incremento ejecutados en Desktop 2.160.1233.0; controles 2022, U060 78/176, alertas horarias, integridad, siete relaciones y límites DAX conformes. Detalle observado en `docs/powerbi/RESULTADOS_DESKTOP_EXCEL.md`. PostgreSQL no validado: el formulario remoto no registró la contraseña y la actualización falló por falta de clave. Faltan la revisión visual de cuatro páginas y el PBIX final. **C17 sigue EN CURSO.**

Modelo de referencia actualizado sin datos ni credenciales, con fuentes separadas para privacidad, normalización horaria, fechas de alta/baja y segmentaciones sincronizadas definidas. ZIP PBIP vigente SHA-256 `5abaf3ea60ca5d6ad8636891dc1881d8e85f302670d0c5ba005275c93c25f25e`. La plantilla no se ha rellenado con valores esperados. No presentar la validación parcial como cierre global.

## C21 · Resultado del nuevo intento · 10/12/2026

La autorización cubre diciembre. Además del HTTP 412 histórico de Neon, la revisión automática rechazó este intento de `suspend_timeout_seconds=-1` porque es persistente y no tiene caducidad nativa; también rechazó el intento con restauración programada. No se aplicó el ajuste. Automatización de enero nuevamente pausada; no hay cambio que restaurar. No se cambiaron datos, permisos de escritura ni plan. C21 permanece EN CURSO.

## Verificación de publicación y acceso · 10/12/2026

Entrega 94f2a8e publicada: Netlify seguro 6b1b00f7abd74f78114b8635 y laboratorio 6b1b00f7a1f7c873044f45d4, ambos ready. Prueba real de /ayuda y /docente a 320/390/1600 px aprobada; diez PDF descargables y hashes conformes, incluida la G11 vigente. La cuenta y las sesiones docentes temporales se eliminaron. Lab sigue pausado, respuesta 401. Evidencia renovada: docs/verificaciones/materiales-netlify.json.

La cuenta auditor_lectura del archivo privado conecta correctamente a main mediante el host pooled, con BEGIN READ ONLY y TLS verify-full/certificado validado. Evidencia sin secretos: docs/verificaciones/acceso-lector-main.json. Esta prueba independiente confirma la vigencia de la cuenta; no acredita la autenticación en el formulario de Power BI Desktop, que sigue pendiente. El control remoto no consiguió registrar su campo protegido. No se usaron credenciales del propietario ni se alteraron datos de main.

C26 queda HECHO; C17 y C21 conservan únicamente los pendientes detallados en esta revisión. Claude debe renovar las imágenes de opción B que usa en G11 y sesión 4 con las cinco capturas nuevas; no debe incluir la clave docente en el paquete del alumno.

Revalidación de C26 solicitada el 10/12/2026: aceptación repetida conforme (22 casos, una falla inicial por regla, 22/22 corregidos, controles 2022 y U060 78/176); R2/R4 con efecto en 2022–2023 y R5/R6 en alertas históricas. ZIP de 17 archivos idéntico al código vigente, sin clave docente ni Excel; clave privada UTF-8 comprobada. G11 original y copia pública siguen siendo idénticas, SHA-256 2afeff50fc285058ad42c62eef5a6afb68ede6ea5a5a936d8ba4c816df25be5a. No se cambian nuevamente las reglas ni las cinco capturas, ya renovadas en C26. Encargo listo para Claude: [PROMPT_CLAUDE_C26.md](PROMPT_CLAUDE_C26.md), con sustitución editorial de imágenes, revisión de instrucciones y separación de los pendientes C17/C21. C26 permanece HECHO.
Demo de opción B comprobada nuevamente: carga del histórico, 16/22 iniciales, reglas publicadas idénticas al ZIP, cero envíos tras cargar y carpeta docente/Excel inaccesibles (404). G11 de Netlify HTTP 200 y huella exacta; evidencia en docs/verificaciones/c26-entrega-final.json.

## C17 · PBIX final validado · 10/12/2026

Power BI Desktop actualizó el origen PostgreSQL de Neon main. El PBIX quedó guardado y se reabrió en una instancia nueva. El modelo reabierto conserva Fuente=PostgreSQL y los datos importados. Conciliación conforme: 26.000 atenciones y 78.000 accesos, controles de 2022 93,84 / 87,04 / 95,86 / 75,26 %, y U060 78 en el histórico / 176 con el incremento. Se usó la conexión PostgreSQL existente.

Archivo local: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix`. SHA-256: `997cf52c1ec20616f3e1f9388c874846e0e4fd2ab622757ea3fc661fc31429d0`. El archivo contiene el modelo importado y se conserva localmente.

## G11 editorial publicada en Ayuda · 10/12/2026

La revisión final de Claude de la guía G11 «Verificar lo que propone la IA» está disponible en [Ayuda](https://hce-valle-andino.netlify.app/ayuda), bajo Unidad II. Se copió el original `PSMA01469_U2_S4_G11_Verificar_lo_que_propone_la_IA.pdf` sin editarlo. La copia del repositorio, la del build y la [descarga de Netlify](https://hce-valle-andino.netlify.app/guias/G11_Verificar_lo_que_propone_la_IA.pdf) coinciden con el original. HTTP 200, PDF de 521.604 bytes y SHA-256 `54027604ec5f45bbf5a609fef0982c6ea4902bcae89744cb45c70d3a525bcfc5`.

Commit del PDF `c529948`. Despliegue de producción `6b1b13c3bd4106010afd3867`. Esta huella reemplaza a la de la copia anterior para la entrega vigente de C26.

## C17 · Ajustes del cotejo editorial aplicados · 10/12/2026

PBIX local corregido y reabierto con Año = 2022 y Servicio sin selección en las cuatro páginas. Controles de 2022 conformes. Se ampliaron los subtítulos, se incorporaron las dos matrices del paso 18 con medidas en filas y sin columnas de totales, y la tarjeta «Accesos tras la baja» devuelve 0. La huella de la versión vigente está en [REVISION_DOCENTE_DESKTOP.md](powerbi/REVISION_DOCENTE_DESKTOP.md). Queda renovar las cuatro capturas de `05_PowerBI/capturas_2022/`.

C21 continúa abierto. Neon rechazó el cambio de suspensión con HTTP 412 por una restricción de la cuenta.

## Cierre editorial de Claude · C14/C15 y capturas C17 · 10/12/2026

Distinto del cierre del aplicativo realizado por Codex.

- Capturas Power BI renovadas desde `05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` (SHA-256 270d4998…82c0), Año = 2022 y Servicio sin selección: `05_PowerBI/capturas_2022/01_calidad_documental_2022.png`, `02_trazabilidad_y_accesos_2022.png`, `03_laboratorio_2022.png`, `04_seguimiento_2022.png`. Comprobado en pantalla: subtítulos legibles en las cuatro páginas, «Accesos tras la baja» = 0, Seguimiento con matriz de indicadores y matriz de recuentos (siete medidas), medidas en filas y sin totales. Controles 93,84 / 87,04 / 95,86 / 75,26 %. El PBIX no se modificó ni se guardó.
- Sustituida la figura de Calidad documental en el manual Power BI v04 (DOCX, PDF y copia del kit) y en la diapositiva «El tablero de referencia con 2022» de la sesión 4.
- C14/C15 cotejados: G2, G3, G4 y G6 ya contienen los reemplazos de REVISION_GUIAS_UX.md (Vista FHIR, Recurso, Identificador, Copiar JSON; Potasio en suero o plasma; Admisión y pacientes y Ver bitácora; origen HISTORICO_2022_2025 con E00046999–E00047001; Cambiar contraseña; U060 78 en 2022–2024 y 176 con 2025). Sus PDF locales son idénticos a los publicados en /ayuda (G1–G6); no requieren nueva publicación. Guiones U1 S1/S2: Medicación en la historia /pacientes/P003433, L07 como omisión de LECTURA de RESULTADO, mensaje genérico, pausa separada del reinicio. Manuales SQL y Power BI v04 conforme a REVISION_MANUALES_U2.md.
- Correcciones aplicadas en esta revisión: referencias a versiones de presentaciones en 00_LEEME.md y en los md de U1 S1, U1 S2 y U2 S4.
- Codex verificó los cuatro SHA-256 de las capturas vigentes y la huella del PBIX local. El registro y la observación menor del título están en [REVISION_DOCENTE_DESKTOP.md](powerbi/REVISION_DOCENTE_DESKTOP.md).
- Los diez PDF en `dist/guias` coinciden por nombre y SHA-256 con `web/public/guias`. También se cotejaron G1–G6 y G11 con los originales de Claude.
