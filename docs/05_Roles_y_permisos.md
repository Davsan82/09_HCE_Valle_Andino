# 05 · Roles y permisos

Basados en la matriz del expediente del caso (MAT-ROL-06) más dos roles del curso.

## Matriz

| Recurso / acción | ASISTENCIAL | CALIDAD | ADMISION | SOPORTE | DOCENTE | ESTUDIANTE |
|---|---|---|---|---|---|---|
| Buscar pacientes, ficha administrativa | Sí | Sí | Sí | Con motivo | Sí | Sí |
| Ver atención, resultados, medicación | Sí | Con motivo | **No** | Con motivo y ticket | Sí | Sí (solo lectura) |
| Agregar nota de evolución | Sí | No | No | No | Sí | No |
| Registrar aviso de resultado crítico | Sí | Sí | No | No | Sí | No |
| Dispensar medicación | Sí | No | No | No | Sí | No |
| Ver bitácora | Propia | Completa | No | Completa | Completa | Propia |
| Exportar bitácora | No | Sí | No | No | Sí | No |
| Gestionar cuentas | No | No | No | No | Sí | No |
| Vista FHIR | Sí | Sí | No | No | Sí | Sí |
| Panel docente | No | No | No | No | Sí | No |

«Con motivo»: la API exige el campo `motivo` (lista: REVISION, AUDITORIA, SOPORTE) y lo registra en el evento. «Ticket»: texto libre obligatorio.

## Reglas de cuenta (entorno seguro)

- Contraseña: mínimo 15 caracteres; se rechazan las de una lista de contraseñas filtradas (incluir una lista corta en el repositorio); se permiten frases.
- Bloqueo temporal de 15 minutos tras 5 intentos fallidos.
- Una cuenta con `fecha_baja` anterior a hoy no puede iniciar sesión; al darla de baja se revocan sus sesiones.
- Sesión: expira tras 30 minutos de inactividad y 8 horas en total.

La revisión integral conserva las claves iniciales existentes. Los cambios nuevos usan un formato versionado `bcrypt-sha256-v1`: SHA-256 de la frase completa con dominio propio y bcrypt con sal/coste 12, para no truncar frases de más de 72 bytes. El formato heredado sigue válido para las claves entregadas; se rechazan candidatos heredados de más de 72 bytes. No hay claves del curso ya cambiadas en ese formato antiguo al momento de esta revisión. No se reescriben hashes ni se restablecen claves de producción durante las pruebas.

El usuario puede cambiar su contraseña desde el encabezado, salvo durante una demostración. Los cambios simultáneos se serializan al comprobar la clave actual. El cambio de perfil no elude bloqueos temporales. Al recuperar el foco o recibir un rechazo de sesión, la interfaz verifica la identidad y retira los datos protegidos si la sesión venció; cambiar de cuenta vuelve a cargar las pantallas con sus permisos.

## Cuentas de demostración

| Cuenta | Rol | Uso |
|---|---|---|
| `DOC01` | DOCENTE | Demostraciones |
| `U027` | ASISTENCIAL | Profesional de A0015667 (S1) |
| `U004` | ASISTENCIAL | Receptor del aviso tardío R0006992 (U2) |
| `U050` | CALIDAD | Bitácora y exportación |
| `U051` | ADMISION | Prueba de acceso denegado (S2) |
| `U056` | SOPORTE | Acceso con motivo |
| `U060` | SOPORTE, cesada 30/06/2024 | Prueba de cuenta cesada (S2) |
| `EST01`–`EST40` | ESTUDIANTE | Uso en clase |

Las contraseñas no están en el repositorio. `scripts/crear-cuentas.ts` las genera, guarda solo el hash y escribe un CSV de entrega para el docente fuera del repositorio (ruta indicada por variable de entorno).

## Ampliación de fase 3

SUPERADMINISTRADOR tiene los permisos de DOCENTE y puede gestionar las cuentas privilegiadas; DOCENTE no puede bloquear a un superadministrador. La cuenta personal del docente y los nueve alumnos del padrón se aprovisionan con `scripts/importar-alumnos.ts`. Se ingresa con el correo sin distinguir mayúsculas, usando CORREO 2 salvo la excepción autorizada de CORREO 1. Las claves iniciales se entregan únicamente en el Markdown de la carpeta privada hermana y se cambian en el primer ingreso.

En una demostración, la sesión guarda el docente responsable pero aplica los permisos del perfil elegido. Esta identidad no permite administrar ni cambiar claves desde el perfil de demostración; únicamente permite retornar al docente original, cuya cuenta debe seguir activa.
