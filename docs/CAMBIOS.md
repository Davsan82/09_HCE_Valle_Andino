# Cambios y pedidos para revisar

Registro de ajustes que llegan del docente o de la preparación de materiales del curso (guías, diapositivas, infografías). Codex los revisa al empezar cada tarea, los aplica en la fase que corresponda y marca su estado.

Estados: PENDIENTE · EN CURSO · HECHO (fase y commit) · RECHAZADO (motivo en `PREGUNTAS.md`).

| ID | Fecha | Pedido | Motivo | Fase | Estado |
|---|---|---|---|---|---|
| C01 | 29/11/2026 | Los recursos FHIR de la demo deben conservar exactamente estos identificadores y referencias: `Patient/P003433`, `Encounter/A0015667`, `Observation/R0007171`, `Communication/N-R0007171` (`about` → `Observation/R0007171`, `recipient` → `Practitioner/U027`). En `Observation.code` usar LOINC 2823-3 con `display` «Potasio en suero o plasma». Pueden añadirse campos (`system`, `meta`), pero no cambiar ids ni referencias. | La guía del estudiante G2 reproduce estos JSON. | 2 | HECHO (fase 2; commit 3695dba) |
| C02 | 29/11/2026 | Script `scripts/capturas.ts` (Playwright) que genere PNG de las pantallas clave a 1600 × 900 y escala 2: ingreso, panel, búsqueda de P003433, ficha de A0015667, laboratorio filtrado en críticos, bitácora de A0015667, vista FHIR de R0007171, acceso denegado de U051, ingreso rechazado de U060. Guardar en `artifacts/capturas/AAAAMMDD/` con nombres fijos. | Las guías, diapositivas e infografías usan capturas reales y deben poder regenerarse. | 2 y 3 | HECHO (fase 2; 3695dba; ampliado a 14 capturas en fase 3; 62cfe82) |
| C03 | 29/11/2026 | Modo presentación: parámetro `?presentacion=1` que aumenta el tamaño de letra un 15 %, oculta el panel lateral y fija el banner del entorno. Sin cambios de permisos. | Lectura cómoda al compartir pantalla en clase. | 3 | HECHO (fase 3; commit 62cfe82) |
| C04 | 29/11/2026 | Cuenta `EST01` con rol ESTUDIANTE disponible desde la fase 2 y una página de ayuda breve (`/ayuda`) que enlace a las guías G1, G2 y G3. | La guía G1 de acceso describe esa cuenta y esa página. | 2 | EN CURSO (EST01 y ayuda implementados; G1 pendiente de archivo de Claude) |
| C05 | 29/11/2026 | La bitácora debe mostrar, para A0015667, los 3 eventos históricos de U027 (E00046999 lectura 08:07, E00047000 edición 08:12, E00047001 firma 08:17) con IP y sesión. | Lo usa el taller de la sesión 1 y la guía G3. | 2 | HECHO (fase 2; commit 3695dba) |
| C06 | 29/11/2026 | En la interfaz no mostrar los alias `PACIENTE_SIM_*` ni `PERSONAL_SIM_*`; mostrar `nombre_mostrado`. Los códigos `SIM_D0x` y `LAB_SIM_x` se muestran con su etiqueta de catálogo y el código en texto secundario. | Evitar términos que confundan en clase. | 2 | HECHO (fase 2; commit 3695dba) |
| C07 | 29/11/2026 | Al iniciar la fase 2, actualizar `docs/10_Despliegue.md` con el destino real (Neon `neondb`, AWS us-east-2, PostgreSQL 18, Node 22 en Functions) y conectar el sitio ya creado `hce-valle-andino.netlify.app` al repositorio con `netlify.toml`. Hoy el sitio responde 404 porque aún no hay build. | El sitio ya está publicado y la documentación debe reflejar el entorno real. | 2 | HECHO (fase 2; commit 3695dba) |
| C08 | 30/11/2026 | Crear cuenta del docente como SUPERADMINISTRADOR y nueve alumnos del Excel; usar CORREO 2 y la excepción autorizada de CORREO 1. Entregar Markdown privado de claves. | Pedido explícito en el chat. | 3 | HECHO (fase 3; 62cfe82; credenciales fuera de Git) |
| C09 | 30/11/2026 | Revisar integralmente las cinco fases y corregir frases largas, cambios simultáneos de clave, sesión vencida/cambio de cuenta, perfil bloqueado, filtros e aislamiento SQL de lab. | Revisión final del aplicativo solicitada en el chat. | 1–5 | HECHO (revisión integral; e9af409) |
| C10 | 30/11/2026 | Renovar UX/UI con identidad propia, más color e imágenes, incluido el login, y adaptación responsive de todos los módulos. | Pedido del docente en el chat. | UX/UI | HECHO (bea88e4; paleta, ilustración original, navegación móvil y pruebas en cinco anchuras) |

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
