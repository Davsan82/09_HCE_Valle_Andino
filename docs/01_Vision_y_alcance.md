# 01 · Visión y alcance

## Propósito

Una HCE pequeña pero creíble, construida sobre los datos del caso Centro Médico Valle Andino, para que estudiantes de auditoría en salud vean en una misma herramienta:

1. La historia clínica tal como la usa el personal (pantallas).
2. Lo que hay detrás (API, base de datos, archivos, bitácora).
3. Los datos expresados en un estándar de interoperabilidad (HL7 FHIR R4).
4. La diferencia entre un control presente y un control ausente (entorno de laboratorio).

No es un sistema clínico. No debe usarse con pacientes reales.

## Usuarios

| Usuario | Qué necesita |
|---|---|
| Docente | Demostrar en vivo, cambiar de perfil, reiniciar el laboratorio, exportar la bitácora. |
| Estudiante | Navegar con un perfil de solo lectura, ver la vista FHIR y su propia bitácora. No accede al entorno de laboratorio. |
| Perfiles del caso | Asistencial, Calidad, Admisión y Soporte, con los permisos del expediente del caso (MAT-ROL-06). |

## Casos de uso que deben funcionar

| ID | Caso de uso | Sesión |
|---|---|---|
| CU01 | Buscar al paciente P003433 y abrir la atención A0015667 con su resultado crítico R0007171 y el aviso registrado | S1 |
| CU02 | Ver medicación y hospitalización de un paciente de demostración | S1 |
| CU03 | Ver la bitácora de una atención (3 accesos con IP y sesión para A0015667) | S1 |
| CU04 | Ver el paciente y la observación como JSON FHIR R4 | S1 |
| CU05 | Registrar una nota de evolución de prueba y verla en la bitácora | S1 |
| CU06 | Iniciar sesión con perfil ADMISION e intentar abrir datos clínicos: denegado y registrado | S2 |
| CU07 | Intentar ingresar con la cuenta cesada U060: denegado y registrado | S2 |
| CU08 | Comparar los escenarios L01–L07 entre entorno seguro y laboratorio | S2 |
| CU09 | Exportar la bitácora filtrada a CSV | S2, U2 |
| CU10 | Consultar las vistas de auditoría desde SQL o Power BI con un usuario de solo lectura | U2 |

## Fuera de alcance

- Diagnóstico o tratamiento automático, alertas clínicas inteligentes.
- Integración con sistemas reales (SIS, RENHICE, laboratorios externos).
- Servidor FHIR conforme: solo una vista de lectura.
- Firma digital con certificados reales.
- Imágenes médicas (PACS); se representa con un documento adjunto de prueba.
