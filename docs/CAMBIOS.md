# Cambios y pedidos para revisar

Registro de ajustes que llegan del docente o de la preparación de materiales del curso (guías, diapositivas, infografías). Codex los revisa al empezar cada tarea, los aplica en la fase que corresponda y marca su estado.

Estados: PENDIENTE · EN CURSO · HECHO (fase y commit) · RECHAZADO (motivo en `PREGUNTAS.md`).

Pedido documental del 30/11/2026: **HECHO**. El mensaje para que Claude aplique las correcciones de C14/C15 y renueve las capturas de sus materiales quedó guardado en [ENCARGO_CLAUDE_MATERIALES.md](ENCARGO_CLAUDE_MATERIALES.md), enlazado desde CLAUDE.md y ENTREGA_CLAUDE.md. La creación del encargo no implica que Claude ya haya corregido los originales.

| ID | Fecha | Pedido | Motivo | Fase | Estado |
|---|---|---|---|---|---|
| C01 | 29/11/2026 | Los recursos FHIR de la demo deben conservar exactamente estos identificadores y referencias: `Patient/P003433`, `Encounter/A0015667`, `Observation/R0007171`, `Communication/N-R0007171` (`about` → `Observation/R0007171`, `recipient` → `Practitioner/U027`). En `Observation.code` usar LOINC 2823-3 con `display` «Potasio en suero o plasma». Pueden añadirse campos (`system`, `meta`), pero no cambiar ids ni referencias. | La guía del estudiante G2 reproduce estos JSON. | 2 | HECHO (fase 2; commit 3695dba) |
| C02 | 29/11/2026 | Script `scripts/capturas.ts` (Playwright) que genere PNG de las pantallas clave a 1600 × 900 y escala 2: ingreso, panel, búsqueda de P003433, ficha de A0015667, laboratorio filtrado en críticos, bitácora de A0015667, vista FHIR de R0007171, acceso denegado de U051, ingreso rechazado de U060. Guardar en `artifacts/capturas/AAAAMMDD/` con nombres fijos. | Las guías, diapositivas e infografías usan capturas reales y deben poder regenerarse. | 2 y 3 | HECHO (fase 2; 3695dba; ampliado a 14 capturas en fase 3; 62cfe82) |
| C03 | 29/11/2026 | Modo presentación: parámetro `?presentacion=1` que aumenta el tamaño de letra un 15 %, oculta el panel lateral y fija el banner del entorno. Sin cambios de permisos. | Lectura cómoda al compartir pantalla en clase. | 3 | HECHO (fase 3; commit 62cfe82) |
| C04 | 29/11/2026 | Cuenta `EST01` con rol ESTUDIANTE disponible desde la fase 2 y una página de ayuda breve (`/ayuda`) que enlace a las guías G1, G2 y G3. | La guía G1 de acceso describe esa cuenta y esa página. | 2 | HECHO (EST01 y ayuda; G1 incorporada con C12); commit ffa6589 |
| C05 | 29/11/2026 | La bitácora debe mostrar, para A0015667, los 3 eventos históricos de U027 (E00046999 lectura 08:07, E00047000 edición 08:12, E00047001 firma 08:17) con IP y sesión. | Lo usa el taller de la sesión 1 y la guía G3. | 2 | HECHO (fase 2; commit 3695dba) |
| C06 | 29/11/2026 | En la interfaz no mostrar los alias `PACIENTE_SIM_*` ni `PERSONAL_SIM_*`; mostrar `nombre_mostrado`. Los códigos `SIM_D0x` y `LAB_SIM_x` se muestran con su etiqueta de catálogo y el código en texto secundario. | Evitar términos que confundan en clase. | 2 | HECHO (fase 2; commit 3695dba) |
| C07 | 29/11/2026 | Al iniciar la fase 2, actualizar `docs/10_Despliegue.md` con el destino real (Neon `neondb`, AWS us-east-2, PostgreSQL 18, Node 22 en Functions) y conectar el sitio ya creado `hce-valle-andino.netlify.app` al repositorio con `netlify.toml`. Hoy el sitio responde 404 porque aún no hay build. | El sitio ya está publicado y la documentación debe reflejar el entorno real. | 2 | HECHO (fase 2; commit 3695dba) |
| C08 | 30/11/2026 | Crear cuenta del docente como SUPERADMINISTRADOR y nueve alumnos del Excel; usar CORREO 2 y la excepción autorizada de CORREO 1. Entregar Markdown privado de claves. | Pedido explícito en el chat. | 3 | HECHO (fase 3; 62cfe82; credenciales fuera de Git) |
| C09 | 30/11/2026 | Revisar integralmente las cinco fases y corregir frases largas, cambios simultáneos de clave, sesión vencida/cambio de cuenta, perfil bloqueado, filtros e aislamiento SQL de lab. | Revisión final del aplicativo solicitada en el chat. | 1–5 | HECHO (revisión integral; e9af409) |
| C10 | 30/11/2026 | Renovar UX/UI con identidad propia, más color e imágenes, incluido el login, y adaptación responsive de todos los módulos. | Pedido del docente en el chat. | UX/UI | HECHO (bea88e4; paleta, ilustración original, navegación móvil y pruebas en cinco anchuras) |
| C11 | 30/11/2026 | Regenerar con la interfaz renovada (C10) las 14 capturas de C02, con los mismos nombres, a 1600 × 900 y escala 2, y versionarlas en `docs/capturas/c02/` con su `capturas.json` (fecha, URL, tamaño). Sin credenciales ni datos de alumnos visibles. | Las capturas de `artifacts/capturas/20261130/` son de la interfaz anterior y ya están en el PPT de la sesión 1 y en las guías; deben coincidir con lo que verán los alumnos. | UX/UI | HECHO (14 PNG y manifiesto en docs/capturas/c02/); commit ffa6589 |
| C12 | 30/11/2026 | Guía G1 «Acceso a la HCE»: Claude la entrega en `08_Claude/08_Sesiones_sincronicas/U1_S1_Sistemas_y_arquitectura/Guias_alumno/PSMA01469_U1_S1_G1_Acceso_y_uso_de_la_HCE.pdf` (entregado el 30/11/2026). Cuando el archivo exista, enlazarla desde `/ayuda` junto a G2 y G3 (copiar el PDF a la carpeta pública del sitio) y cerrar C04. Si aún no existe, dejar el enlace preparado y C12 EN CURSO. | Cierra C04. | 2 | HECHO (G1 de Claude publicada en /guias y enlazada en /ayuda); commit ffa6589 |
| C13 | 30/11/2026 | Capturas para la sesión 2 (seguridad), con la interfaz renovada y versionadas en `docs/capturas/s2/` con `capturas.json`: (a) bitácora filtrada por eventos DENEGADO; (b) acceso denegado de U051 a datos clínicos; (c) ingreso rechazado de U060 por cuenta cesada; (d) evento de exportación con su CSV y SHA-256; (e) laboratorio: para L01, L03, L06 y L07, un par de capturas «escenario activo / versión segura» desde el sitio de laboratorio en una ventana de clase. Mostrar solo el comportamiento observable y el evento de bitácora; no mostrar cadenas de ataque, código vulnerable ni credenciales. L02, L04 y L05 sin captura. | Presentación de la sesión 2 y guía G5 (ficha del laboratorio). | 4 | HECHO (capturas y evidencia en docs/capturas/s2/; lab pausado); commit ffa6589 |
| C14 | 30/11/2026 | Revisión de solo lectura, sin modificar los manuales: ejecutar contra la base real con el usuario auditor las consultas de `08_Claude/02_Unidad_2/Manuales/PSMA01469_U2_T1_Manual_SQL_v03_alumno.docx` y los recuentos de comprobación de `PSMA01469_U2_T2_Manual_PowerBI_v03_alumno.docx` (control 2022: 93,84 %, 87,04 %, 95,86 %, 75,26 %). Informar en `docs/REVISION_MANUALES_U2.md` cada diferencia de esquema, nombres de tablas o vistas, permisos o resultados, con la corrección sugerida. Indicar también cómo se conecta el alumno (host, base, usuario de lectura) sin escribir secretos. | Los manuales se escribieron antes de la fase 5; deben coincidir con la conexión real. | 5 | HECHO (Revisión de manuales Unidad II; informe en docs/); commit e7fe306 |
| C15 | 30/11/2026 | Revisión de solo lectura de las guías G2, G3, G4 y G6 (`08_Claude/08_Sesiones_sincronicas/**/Guias_alumno/*.pdf`) y del archivo `03_Demo_docente.md` de cada sesión contra la interfaz renovada: nombres de menús, rutas, botones, filtros y textos de pantalla. Informar en `docs/REVISION_GUIAS_UX.md` qué frase cambiar y por cuál; no editar las guías. | Las guías describen la interfaz anterior. | UX/UI | HECHO (Revisión de guías UX; informe en docs/); commit e7fe306 |
| C16 | 30/11/2026 | Unificar la cifra de U060 en la documentación: 176 accesos exitosos posteriores a la baja en todo el histórico (incluido 2025) y 78 en atenciones de 2022–2024. Verificar que el panel docente y la ayuda usen la misma redacción, y anotar en `docs/ENTREGA_CLAUDE.md` cuál cifra corresponde a cada material (Unidad 1 usa 78; Unidad 2 con 2025, 176). | Evitar cifras distintas entre materiales y aplicativo. | 5 | HECHO (176 total / 78 en atenciones 2022–2024; ayuda y panel unificados); commit ffa6589 |
| C17 | 30/11/2026 | Comprobar el PBIX del caso en Power BI Desktop y documentar resultados observados. | Pedido del docente tras la conciliación SQL. | Material Power BI | EN CURSO (preparación lista; ejecución en espera por indicación del docente; ver docs/powerbi/README.md y REVISION_PBIX_DESKTOP.md) |

## Cómo agregar un pedido

Revisión de fase 1 (29/11/2026): C01–C06 leídos y conservados PENDIENTES para sus fases 2 y 3. La infraestructura ya incluye EST01, perfiles de presentación y los tres accesos históricos; las pantallas, los JSON FHIR y las capturas aún no están implementados.

Una fila nueva con el siguiente ID, la fecha, el pedido concreto, el motivo y la fase. Si un pedido contradice la especificación de `docs/01` a `docs/12`, gana el pedido y se actualiza el documento afectado en el mismo commit.

## Cierre de implementación de fase 2

C01, C02, C05, C06 y C07 implementados. C02 dispone de las nueve capturas solicitadas; las ampliaciones para futuras pantallas corresponden a fase 3. C04 tiene cuenta EST01 de lectura y ayuda con G2/G3; no se creó G1 por indicación expresa del docente y su enlace espera el material de Claude. C03 sigue pendiente para fase 3.

## Cierre de implementación de fase 3

C03 implementado con aumento de letra del 15 %, lateral oculto, banner fijo y permisos verificados. C02 se amplió a 14 capturas. C08 tiene un superadministrador y nueve estudiantes activos, con cambio de clave inicial obligatorio. C04 sigue pendiente únicamente del material G1 de Claude.

## Revisión de fase 4

C01–C08 revisados: no existen pedidos adicionales aplicables al laboratorio. Se conservan las funcionalidades seguras de C01–C03 y C05–C08. C04 espera la guía G1 de Claude; no se redactan guías de estudiantes. El laboratorio no incorpora las cuentas personales de C08: las copias quedan inactivas, con datos personales anonimizados y claves exclusivas.

## Revisión de fase 5

C01–C08 revisados: no hay nuevos pedidos para esta fase. Se conservan los identificadores FHIR, las capturas, el modo presentación y las tres evidencias históricas de C05. El acceso SQL/Power BI no publica el padrón ni las credenciales de C08. C04 sigue pendiente únicamente del material G1 de Claude; se entrega documentación técnica de operación, sin redactar guías de estudiantes.

## Revisión integral final

C09 corregido y probado. C01–C03 y C05–C08 mantienen su comportamiento; se regeneraron las 14 capturas de C02. C04 conserva EST01 y ayuda operativos y únicamente espera G1 de Claude, ausente en los materiales revisados. La verificación de producción permite claves ya cambiadas y bloqueos legítimos de cuentas, sin restablecerlas para satisfacer una prueba de aprovisionamiento inicial.

## Entrega de capturas a Claude

Pedido del 30/11/2026: mostrar login e inicio en computadora y celular y actualizar los Markdown de estado y continuidad. HECHO: cuatro capturas reales de Netlify en docs/capturas/ux/, índice en docs/ENTREGA_CLAUDE.md, contexto en CLAUDE.md y actualización de README y ESTADO. Sin credenciales ni datos de alumnos en las imágenes.


Orden sugerido 30/11/2026: C11 → C13 → C14 → C15 → C16 → C12 (cuando G1 exista). Al terminar cada pedido, actualizar su estado aquí, `docs/ESTADO.md` y `docs/ENTREGA_CLAUDE.md`. Las revisiones C14 y C15 solo escriben informes en `docs/`; no modifican archivos de `08_Claude` fuera de `09_HCE_Valle_Andino`.
