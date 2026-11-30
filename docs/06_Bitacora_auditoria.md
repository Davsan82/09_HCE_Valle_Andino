# 06 · Bitácora de auditoría

La bitácora es el producto principal para el curso: los estudiantes la leen, la filtran y la usan como evidencia.

## Tabla `hce_audit.evento`

| Campo | Tipo | Regla |
|---|---|---|
| `evento_id` | uuid | Único, generado por el servidor |
| `ocurrido_en` | timestamptz | Momento de la acción |
| `registrado_en` | timestamptz | Momento de escritura (default now()) |
| `dataset_id` | text | `LAB_COHORTE_2026_1` u otro |
| `entorno` | text | `SEGURO` o `LABORATORIO` |
| `actor_id` | text | Usuario autenticado; `ANONIMO` en intentos de ingreso con usuario inexistente |
| `rol` | text | Rol evaluado en esa solicitud |
| `sesion_ref` | text | Hash corto del `sesion_id`, nunca el valor real |
| `accion` | text | LOGIN, LOGOUT, LECTURA, CREACION, MODIFICACION, EXPORTACION, CAMBIO_CLAVE, BLOQUEO, ACCESO_DENEGADO |
| `recurso_tipo` | text | PACIENTE, ATENCION, RESULTADO, PRESCRIPCION, HOSPITALIZACION, DOCUMENTO, BITACORA, CUENTA, FHIR |
| `recurso_id` | text | ID consultado o modificado |
| `paciente_id`, `atencion_id` | text | Opcionales; obligatorios si el recurso es clínico |
| `resultado` | text | EXITO, DENEGADO o ERROR |
| `motivo` | text | Motivo declarado cuando el permiso lo exige |
| `origen_ip` | inet | IP de la solicitud (cabecera de Netlify) |
| `user_agent` | text | Truncado a 200 caracteres |
| `request_id` | text | ID de la solicitud para correlacionar |
| `regla` | text | Regla de permiso aplicada, por ejemplo `MAT-ROL-06:ADMISION:clinico` |
| `docente_id` | text | Docente o superadministrador que inició una sesión de demostración; lo obtiene el servidor de la sesión |

## Reglas

- La API es la única que escribe eventos. El rol `hce_app` tiene INSERT y no tiene UPDATE ni DELETE.
- Nunca se registran contraseñas, cookies, tokens, cadenas de conexión ni el texto completo de notas clínicas.
- LOGIN fallido no lleva `atencion_id`. Una lectura de resultado identifica el `resultado_id`.
- Exportación CSV: columnas de `v_bitacora_unificada`, nombre `bitacora_AAAAMMDD_HHMM.csv`, y un archivo `.sha256` con el hash del CSV para la demostración de integridad.
- En fase 3, CSV y `.csv.sha256` se entregan en un ZIP único, calculados a partir de una misma captura de los filtros. El evento de exportación se registra después de construir ese conjunto de bytes. Los valores susceptibles de interpretarse como fórmulas se neutralizan para abrirlos con seguridad en una hoja de cálculo.
- No describir la tabla como «inmutable»: un administrador de base puede alterarla. Por eso la exportación con hash se guarda fuera.

## Lo que debe poder verse en clase

| Situación | Eventos esperados |
|---|---|
| U027 abre A0015667 | LECTURA ATENCION EXITO; LECTURA RESULTADO EXITO |
| U051 (ADMISION) intenta abrir A0015667 | ACCESO_DENEGADO ATENCION DENEGADO con regla |
| U060 intenta ingresar | LOGIN CUENTA DENEGADO, motivo «cuenta cesada» |
| Calidad exporta la bitácora | EXPORTACION BITACORA EXITO |
| 5 contraseñas erróneas | 5 LOGIN DENEGADO y 1 BLOQUEO |
