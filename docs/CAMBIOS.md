# Cambios y pedidos para revisar

Registro de ajustes que llegan del docente o de la preparación de materiales del curso (guías, diapositivas, infografías). Codex los revisa al empezar cada tarea, los aplica en la fase que corresponda y marca su estado.

Estados: PENDIENTE · EN CURSO · HECHO (fase y commit) · RECHAZADO (motivo en `PREGUNTAS.md`).

| ID | Fecha | Pedido | Motivo | Fase | Estado |
|---|---|---|---|---|---|
| C01 | 29/11/2026 | Los recursos FHIR de la demo deben conservar exactamente estos identificadores y referencias: `Patient/P003433`, `Encounter/A0015667`, `Observation/R0007171`, `Communication/N-R0007171` (`about` → `Observation/R0007171`, `recipient` → `Practitioner/U027`). En `Observation.code` usar LOINC 2823-3 con `display` «Potasio en suero o plasma». Pueden añadirse campos (`system`, `meta`), pero no cambiar ids ni referencias. | La guía del estudiante G2 reproduce estos JSON. | 2 | PENDIENTE |
| C02 | 29/11/2026 | Script `scripts/capturas.ts` (Playwright) que genere PNG de las pantallas clave a 1600 × 900 y escala 2: ingreso, panel, búsqueda de P003433, ficha de A0015667, laboratorio filtrado en críticos, bitácora de A0015667, vista FHIR de R0007171, acceso denegado de U051, ingreso rechazado de U060. Guardar en `artifacts/capturas/AAAAMMDD/` con nombres fijos. | Las guías, diapositivas e infografías usan capturas reales y deben poder regenerarse. | 2 y 3 | PENDIENTE |
| C03 | 29/11/2026 | Modo presentación: parámetro `?presentacion=1` que aumenta el tamaño de letra un 15 %, oculta el panel lateral y fija el banner del entorno. Sin cambios de permisos. | Lectura cómoda al compartir pantalla en clase. | 3 | PENDIENTE |
| C04 | 29/11/2026 | Cuenta `EST01` con rol ESTUDIANTE disponible desde la fase 2 y una página de ayuda breve (`/ayuda`) que enlace a las guías G1, G2 y G3. | La guía G1 de acceso describe esa cuenta y esa página. | 2 | PENDIENTE |
| C05 | 29/11/2026 | La bitácora debe mostrar, para A0015667, los 3 eventos históricos de U027 (E00046999 lectura 08:07, E00047000 edición 08:12, E00047001 firma 08:17) con IP y sesión. | Lo usa el taller de la sesión 1 y la guía G3. | 2 | PENDIENTE |
| C06 | 29/11/2026 | En la interfaz no mostrar los alias `PACIENTE_SIM_*` ni `PERSONAL_SIM_*`; mostrar `nombre_mostrado`. Los códigos `SIM_D0x` y `LAB_SIM_x` se muestran con su etiqueta de catálogo y el código en texto secundario. | Evitar términos que confundan en clase. | 2 | PENDIENTE |

## Cómo agregar un pedido

Revisión de fase 1 (29/11/2026): C01–C06 leídos y conservados PENDIENTES para sus fases 2 y 3. La infraestructura ya incluye EST01, perfiles de presentación y los tres accesos históricos; las pantallas, los JSON FHIR y las capturas aún no están implementados.

Una fila nueva con el siguiente ID, la fecha, el pedido concreto, el motivo y la fase. Si un pedido contradice la especificación de `docs/01` a `docs/12`, gana el pedido y se actualiza el documento afectado en el mismo commit.
