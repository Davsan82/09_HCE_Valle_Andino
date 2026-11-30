# 07 · Vista FHIR R4 (solo lectura)

Objetivo didáctico: comparar la fila de la tabla, la pantalla y el recurso FHIR del mismo dato. No es un servidor FHIR conforme y la interfaz lo dice: «Vista de demostración en formato HL7 FHIR R4».

## Endpoints

Todos requieren sesión, registran un evento `FHIR` y responden `Content-Type: application/fhir+json`.

| Endpoint | Recurso | Origen |
|---|---|---|
| `GET /api/fhir/Patient/:id` | Patient | `ipress_sim.pacientes` + `hce_app.paciente_perfil` |
| `GET /api/fhir/Encounter/:id` | Encounter | `ipress_sim.atenciones` |
| `GET /api/fhir/Observation/:id` | Observation | `ipress_sim.resultados` + `catalogo_prueba` |
| `GET /api/fhir/Observation?patient=:id` | Bundle (searchset) | Resultados del paciente |
| `GET /api/fhir/Communication?about=:resultado_id` | Communication | Aviso del resultado crítico |
| `GET /api/fhir/AuditEvent?entity=:atencion_id` | Bundle de AuditEvent | `hce_audit.v_bitacora_unificada` |

## Correspondencias mínimas

| FHIR | Campo de origen |
|---|---|
| Patient.id / identifier | `paciente_id` (sistema `urn:valleandino:paciente`) |
| Patient.gender | `sexo_registrado` (F → female, M → male, NO_CONSIGNADO → unknown) |
| Patient.birthDate | Solo año: `anio_nacimiento` (formato `AAAA`) |
| Encounter.status | `finished` si hay cierre; `in-progress` si no |
| Encounter.class | `AMB`; canal TELECONSULTA → `VR` |
| Encounter.subject / participant | `Patient/paciente_id` / `Practitioner/profesional_id` |
| Encounter.period | `inicio`, `cierre` |
| Observation.code | LOINC de `catalogo_prueba` |
| Observation.subject / encounter | `Patient/…`, `Encounter/…` |
| Observation.issued | `validado` |
| Observation.interpretation | `AA` (critical abnormal) si `es_critico` |
| Observation.value | El caso no tiene valores biológicos: omitir `value[x]` y usar `dataAbsentReason` con el código `unknown` y el texto «Valor no incluido en los datos de prueba». |
| Communication.sent / recipient | `notificado` / `Practitioner/receptor_id` |

## Ejemplo que debe funcionar en la demo

`/api/fhir/Patient/P003433`, `/api/fhir/Encounter/A0015667`, `/api/fhir/Observation/R0007171`, `/api/fhir/Communication?about=R0007171`.

Pedido C01: los ids son `P003433`, `A0015667`, `R0007171` y `N-R0007171`. Communication conserva `about` → `Observation/R0007171` y `recipient` → `Practitioner/U027`. La observación usa LOINC `2823-3` con display «Potasio en suero o plasma».

Validar la estructura de los JSON contra los esquemas oficiales de FHIR R4 en las pruebas.
