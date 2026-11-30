# 04 · Módulos y pantallas

Navegación lateral fija con los módulos permitidos para el rol. Encabezado con: entorno (seguro o laboratorio), usuario, rol y botón de cierre de sesión.

## Pantallas

| Ruta | Pantalla | Contenido | Acciones |
|---|---|---|---|
| `/ingreso` | Inicio de sesión | Usuario y contraseña. Mensaje de error genérico. | Ingresar |
| `/inicio` | Panel | Accesos rápidos por rol; últimos pacientes vistos; aviso «Datos de prueba del curso PSMA01469». | |
| `/admision` | Admisión | Buscador de pacientes por ID o nombre (mínimo 3 caracteres, 20 resultados por página). Ficha administrativa: nombre, documento, año de nacimiento, sexo, zona. | Ver ficha |
| `/pacientes/:id` | Historia del paciente | **Banner fijo:** nombre, ID, edad aproximada, sexo, grupo sanguíneo, alergias (en rojo si hay). Pestañas: Atenciones, Resultados, Medicación, Hospitalización, Documentos. | Cambiar pestaña |
| `/atenciones/:id` | Atención (consulta externa) | Servicio, profesional, canal, inicio, cierre, diagnóstico, plan, firmante. Estado calculado: completa o incompleta (POL-DOC-01), cierre oportuno o no (POL-CIE-02). Notas de evolución. | Agregar nota (asistencial) |
| `/laboratorio` | Laboratorio | Lista de resultados filtrable por fecha, servicio y «solo críticos». Columnas: resultado, prueba (nombre y LOINC), atención, validado, crítico, notificado, minutos, receptor. Semáforo: aviso ≤ 60 min verde, > 60 ámbar, sin aviso rojo. | Registrar aviso (asistencial, calidad) |
| `/farmacia` | Farmacia | Prescripciones por estado. | Dispensar (soporte de farmacia: usar rol ASISTENCIAL en la demo) |
| `/hospitalizacion` | Hospitalización | Mapa simple de camas por servicio, ingresos activos y altas recientes. | Ver paciente |
| `/bitacora` | Bitácora | Tabla de `v_bitacora_unificada` con filtros: periodo, actor, rol, acción, resultado, origen, atención. Resaltado: DENEGADO en ámbar; eventos sin IP o sesión en rojo; actor con cuenta cesada con etiqueta. | Exportar CSV (calidad, docente) |
| `/usuarios` | Cuentas | Lista de cuentas con rol, estado (activa, cesada, bloqueada) y fecha de baja. | Bloquear o activar (docente) |
| `/fhir` | Vista FHIR | Selector de recurso y JSON con resaltado de sintaxis; botón «copiar». Ver `07_FHIR.md`. | Ver JSON |
| `/docente` | Panel docente | Cambio rápido de perfil (abre sesión con otro rol para la demo) y reinicio de datos de cohorte. El laboratorio se entrega por acceso privado, sin enlace público. | DOCENTE o SUPERADMINISTRADOR |
| `/clave` | Cambio de contraseña | Clave actual y nueva frase; también accesible tras el primer ingreso. | Usuario original, fuera de demostración |

## Reglas de interfaz

- Toda pantalla que muestra datos clínicos registra un evento de lectura en el servidor, no en el cliente.
- Las acciones no permitidas no se muestran, pero el servidor siempre vuelve a verificar el permiso.
- Mensajes de acceso denegado: «No tiene permiso para ver esta información. El intento quedó registrado.»
- Fechas en formato `dd/mm/aaaa hh:mm`, hora de Lima.
- La ficha de A0015667 debe verse completa en una pantalla de 1366 × 768 sin desplazamiento horizontal (se usa en la demo).
