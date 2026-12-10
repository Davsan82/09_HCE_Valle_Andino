# C21 · Conexión para las sesiones de Unidad II

**Actualización 10/12/2026:** el docente autorizó mantener main activo todo diciembre de 2026. Se intentó el cambio y Neon lo rechazó con HTTP 412: `modifying the suspend interval is not permitted on this account`. El endpoint conserva suspend_timeout_seconds=0; no se aplicó el cambio ni se alteró el plan. La restauración programada para enero está pausada, porque no existe ajuste que restaurar. La restricción es de la cuenta Neon; ya no falta autorización. Lo que sigue conserva la verificación y el historial del 30/11.

30/11/2026. Conexión y consultas concurrentes comprobadas. **Pendiente confirmar la política de suspensión durante la clase**, porque el cambio de configuración fue rechazado por la revisión automática de aprobación.

## Acceso recomendado al alumno

| Campo | Valor |
|---|---|
| Host con pooling | `ep-shiny-salad-bege1wjf-pooler.c-9.us-east-2.aws.neon.tech` |
| Base / puerto | `neondb` / `5432` |
| Usuario | `auditor_lectura` |
| TLS | `verify-full`, con validación de certificado y hostname |
| Consultas | Máximo **60 segundos** por sentencia |
| Zona / modo predeterminado | America/Lima / solo lectura |

La contraseña existente se entrega al alumno por mensaje privado individual del aula virtual o canal privado acordado con el docente. No se envía la conexión del propietario ni se pega una clave en foros, diapositivas, Git, código M o capturas. El alumno introduce la contraseña en el diálogo de credenciales de DBeaver/Power BI. No se cambió la contraseña de este rol ni las claves de las cuentas HCE.

## Capacidad y prueba realizada

- Endpoint comprobado: `ep-shiny-salad-bege1wjf`, rama main `br-bold-boat-berx80bn`, proyecto `mute-dew-45186297`.
- Autoscaling configurado: 0,25–2 CU. `max_connections` observado: **901**; `superuser_reserved_connections`: **4**; `reserved_connections`: **0**. Antes del ensayo había dos conexiones a neondb. Estos son valores de la observación, no una reserva exclusiva para el aula.
- `auditor_lectura` tiene `rolconnlimit=-1` (sin un límite adicional propio), `statement_timeout=60s`, `default_transaction_read_only=on` y TimeZone America/Lima. El límite de 60 s ya está fijado de forma persistente por la migración 009 y se confirmó en conexiones nuevas directas y con pooling. No fue necesario alterarlo de nuevo.
- Se abrieron **40 conexiones cliente simultáneas** con el host pooled y TLS verify-full. Todas ejecutaron BEGIN READ ONLY, verificaron su rol y límite, leyeron el recuento de atenciones y cerraron mediante ROLLBACK: **40/40 conformes**. Tiempo total aproximado: 3 s; evidencia en [c21-concurrencia.json](c21-concurrencia.json).
- El ensayo es una comprobación acotada de conexión/lectura. No equivale a 40 refrescos completos de Power BI ni garantiza su latencia futura. Se cerraron todas las conexiones de prueba.

Se recomienda pooling para compartir conexiones del servidor entre clientes de clase. El host directo conserva utilidad para operaciones que requieren estado de sesión; las consultas SELECT del manual no necesitan cambiar a él. La documentación oficial distingue conexiones cliente del pool y consultas activas: el pool no elimina el límite ni acelera por sí solo consultas costosas. [Neon: connection pooling](https://neon.com/docs/connect/connection-pooling).

## Suspensión: qué se pudo confirmar

El endpoint estaba **active** en la observación y devolvía `suspend_timeout_seconds=0`, igual que la configuración predeterminada del proyecto. No devolvía el valor explícito `-1` que desactiva scale-to-zero. Por tanto, **no se certifica que permanezca activo ante inactividad durante una clase futura**. No se realizó un ensayo de toda la duración de una sesión ni una espera de inactividad prolongada.

Se propuso cambiar exclusivamente ese endpoint a `suspend_timeout_seconds=-1`. La revisión automática rechazó la operación: la consideró un cambio persistente con impacto potencial en costos y disponibilidad, fuera de la autorización específica de comprobar/documentar C21. **No se aplicó el cambio y no se intentó eludir el rechazo**. Tampoco se modificó el plan, el tamaño de cómputo, los datos o los permisos de escritura.

Para cerrar este punto se necesita autorización explícita del docente para desactivar la suspensión de main y definir la ventana de las clases y su restauración posterior. Mantener un cómputo activo consume recursos aun sin consultas. La disponibilidad de desactivar scale-to-zero depende del plan; no se aprobó ni ejecutó una ampliación de plan. [Neon: configurar scale-to-zero](https://neon.com/docs/guides/scale-to-zero-guide).

Antes de la clase: comprobar el estado del endpoint y su configuración aprobada, conectar con el lector y ejecutar una consulta corta. Al finalizar, restaurar la configuración de suspensión acordada si se autorizó cambiarla. No prometer ausencia de suspensión basándose solo en una conexión exitosa o en el estado active actual.
