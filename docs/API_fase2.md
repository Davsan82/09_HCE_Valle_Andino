# Contrato de la API segura · Fase 2

Base: `/api`. Respuestas JSON y errores `{ "error": "mensaje" }`. Ninguna respuesta expone hashes de contraseña, tokens de sesión, claves de servicio o cadenas de conexión. Todas llevan `Cache-Control: no-store`. Las respuestas FHIR llevan `application/fhir+json`.

## Sesión y errores

La cookie `__Host-hce` es opaca, HttpOnly, Secure, SameSite=Lax y Path=/. La base guarda una referencia HMAC del token. Caduca tras 30 minutos sin actividad o a las ocho horas. Los POST requieren `Origin` igual al origen configurado y `Content-Type: application/json`.

Estados: 400 entrada inválida; 401 sesión o credenciales inválidas; 403 permiso, justificación u origen insuficiente; 404 recurso no encontrado; 405 método no permitido; 413 cuerpo demasiado grande; 415 tipo de contenido inválido; 428 cambio inicial de contraseña requerido; 500 operación no completada, sin detalles internos.

## Operaciones

| Método y ruta | Entrada / salida y permisos |
|---|---|
| POST `/auth/ingreso` | `{login,password}`. Devuelve usuario, nombre mostrado, rol y `debe_cambiar_clave`; establece cookie. Cinco fallos bloquean 15 minutos. U060 no ingresa. Error genérico para evitar enumerar cuentas. |
| GET `/auth/sesion` | Perfil de la sesión actual, sin identificador de sesión. |
| POST `/auth/salir` | `{}`. Revoca la sesión y elimina cookie. |
| POST `/auth/clave` | `{actual,nueva}`. Nueva frase de 15–128 caracteres, distinta de la actual y fuera de la lista corta de claves comunes. Revoca sesiones anteriores y entrega una nueva cookie. |
| GET `/pacientes?q=...&pagina=1` | Busca ID o nombre, 3–80 caracteres. Hasta 20 fichas administrativas y bandera `siguiente`. Todos los roles; Soporte debe justificar. |
| GET `/pacientes/:id` | Ficha administrativa de un paciente. |
| GET `/pacientes/:id/historia` | Paciente, hasta 100 atenciones y 100 resultados. Denegado a Admisión. |
| GET `/atenciones/:id` | Paciente, atención, resultados y notas. Denegado a Admisión. |
| POST `/atenciones/:id/notas` | `{texto}` de 1–10.000 caracteres. Asistencial o Docente. Nota y evento se confirman en la misma transacción. |
| GET `/laboratorio` | Filtros opcionales: `criticos=1`, `paciente`, `servicio`, `desde`, `hasta`, `pagina`. 20 resultados por página. Denegado a Admisión. |
| POST `/laboratorio/:id/aviso` | `{receptor_id}` activo y asistencial, para resultado crítico. Asistencial, Calidad o Docente; operación y evento atómicos. No modifica el histórico. |
| GET `/bitacora` | Filtros opcionales: `atencion`, `actor`, `rol`, `accion`, `resultado`, `origen`, `desde`, `hasta`, `pagina`. Hasta 50 eventos por página. Asistencial y Estudiante solo ven los propios; Calidad, Soporte y Docente, todos; Admisión, ninguno. |
| GET `/catalogos` | Servicios y receptores activos, sin credenciales. |
| GET `/inicio` | Últimos cinco pacientes consultados por la cuenta actual, con identificador y nombre de presentación. |
| GET `/fhir/Patient/:id` | Patient; nombre de presentación, género y año de nacimiento. |
| GET `/fhir/Encounter/:id` | Encounter; referencias del histórico. |
| GET `/fhir/Observation/:id` | Observation; LOINC, referencia y ausencia explícita de valor biológico. |
| GET `/fhir/Observation?patient=:id` | Bundle de hasta 100 resultados del paciente. |
| GET `/fhir/Communication?about=:resultado_id` | Communication con id `N-<resultado_id>`; 404 si no hay aviso. |
| GET `/fhir/AuditEvent?entity=:atencion_id` | Bundle de hasta 100 AuditEvent, limitado a eventos propios para Estudiante y Asistencial. |

Calidad requiere `motivo=REVISION|AUDITORIA|SOPORTE` al consultar datos clínicos/FHIR. Soporte requiere motivo y `ticket` para datos clínicos; no tiene acceso FHIR. Los motivos se añaden como parámetros de consulta y se registran en los eventos. El servidor vuelve a comprobar los permisos, aunque el botón o módulo esté oculto.

Los casos de aceptación ejecutables están en `tests/e2e/fase2.spec.ts`. La validación usa solicitudes HTTP reales al mismo manejador que exportan las funciones Netlify, conectadas al rol `hce_app` de una rama aislada de Neon. No se publica una colección ni se crea un workspace externo para esta fase.
