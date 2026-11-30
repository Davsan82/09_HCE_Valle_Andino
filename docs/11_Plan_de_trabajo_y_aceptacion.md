# 11 · Plan de trabajo y pruebas de aceptación

Codex trabaja una fase por tarea. Cada fase termina con sus pruebas en verde y `docs/ESTADO.md` actualizado.

| Fase | Entregable | Necesaria para |
|---|---|---|
| 1 | Base: repositorio, migraciones, carga del histórico, roles, semilla de demostración | Todo |
| 2 | HCE segura mínima: ingreso, admisión, historia del paciente, atención, laboratorio, bitácora, vista FHIR | Sesión 1 |
| 3 | Farmacia, hospitalización, documentos, panel docente, exportación de bitácora | Sesión 1 (completa) y 2 |
| 4 | Laboratorio de seguridad L01–L07 con aislamiento | Sesión 2 |
| 5 | Vistas de auditoría y usuario `auditor_lectura` para SQL y Power BI | Unidad II |

## Pruebas de aceptación

### Fase 1
- Recuentos del histórico: 8 500 / 26 000 / 78 000 / 567 / 11 770.
- Valores exactos de los casos de `09_Datos_de_prueba.md`.
- Las migraciones se ejecutan dos veces sin error.
- El rol `hce_app` no puede escribir en `ipress_sim` ni borrar en `hce_audit.evento`.

### Fase 2
- CU01, CU03, CU04 y CU05 de `01_Vision_y_alcance.md` en Playwright.
- CU06 y CU07 devuelven denegado y generan el evento esperado.
- Ningún secreto en el bundle (búsqueda de `postgres://`, `DATABASE_URL`, `SESSION_SECRET`).
- Cookie de sesión `httpOnly`, `Secure`, `SameSite=Lax`, valor opaco.
- JSON de FHIR válido contra los esquemas R4 para Patient, Encounter, Observation y Communication.
- La ficha de A0015667 se ve completa a 1366 × 768.

### Fase 3
- CU02 y CU09. El CSV exportado y su `.sha256` coinciden.
- El panel docente cambia de perfil y cada cambio queda en la bitácora.

### Fase 4
- Cada escenario Lxx tiene dos pruebas: comportamiento en laboratorio y en seguro.
- El build seguro no contiene marcadores `// LAB:`.
- El sitio de laboratorio exige autenticación básica y responde `noindex`.
- El reinicio deja la rama `lab` igual que `main`.

### Fase 5
- `auditor_lectura` puede consultar `ipress_sim.*` y `hce_audit.v_*` y no puede escribir.
- `v_bitacora_unificada` devuelve los 176 accesos exitosos de U060 posteriores a la baja con origen `HISTORICO_2022_2025`; 78 de ellos corresponden a atenciones de 2022–2024.

## Prompt sugerido para iniciar cada fase en Codex

```
Lee AGENTS.md y los documentos de docs/ que se indican. Implementa la fase N
del plan de trabajo (docs/11_Plan_de_trabajo_y_aceptacion.md). No avances a
otra fase. Escribe las pruebas de aceptación de la fase, ejecútalas y
actualiza docs/ESTADO.md con lo hecho, cómo probarlo y lo pendiente.
```
