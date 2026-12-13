# Operación del laboratorio · solo docente

La fase 4 usa el sitio Netlify `hce-valleandino-lab`, configuración `lab/netlify.toml`, y la rama Neon `lab` (`br-aged-tree-bevoxryo`, padre `br-bold-boat-berx80bn`). El sitio seguro conserva su configuración independiente. No se agregan enlaces al laboratorio en la aplicación ni se entregan accesos a alumnos.

## Acceso y privacidad

La Edge Function muestra un formulario web para las credenciales de la puerta docente. Luego de validarlas, emite una cookie firmada de cuatro horas, Secure, HttpOnly y SameSite=Strict. La API verifica la misma puerta, incluso por la ruta directa de Functions. La respuesta evita el diálogo nativo del navegador, la indexación y el caché. Con `LAB_ENABLED=false`, el acceso se cierra.

Las credenciales de puerta y las siete cuentas de prueba se entregan exclusivamente en `../.hce-private/Laboratorio_acceso_docente.md`, fuera del repositorio. `lab-infra.json`, `lab-cuentas.json` y el caso de prueba local de búsqueda permanecen allí. Nunca copiar esos archivos al directorio publicado. El rol `auditor_lectura` queda sin LOGIN en lab: la conexión SQL entregada para el curso solo debe funcionar en main.

Después de copiar main, se revocan todas las sesiones, se vacía la bitácora operativa copiada, se reemplazan todas las claves por claves exclusivas y se eliminan correos, códigos y nombres personales de las cuentas del curso; estas quedan inactivas. Se mantiene el histórico de datos de prueba. El acceso a documentos privados y Blobs está bloqueado en el laboratorio.

## Compilación y escenarios

`npm run build` usa `APP_BUILD=seguro` por defecto. Copia exclusivamente el servidor seguro a `.generated/server` y los wrappers a `.generated/functions`; construye `dist` y revisa cliente y funciones. No importa módulos del laboratorio en tiempo de ejecución.

El sitio docente compila con `APP_BUILD=laboratorio`, `LAB_SITE_ID` y `LAB_DATABASE_HOST` exclusivos. El despliegue alojado exige que `LAB_ESCENARIOS` esté vacío. El compilador conserva la interfaz con su banda de laboratorio y el aislamiento de la base. Publica `dist-lab`. La API lleva fijados en compilación el sitio y el host autorizados: rechaza una conexión al entorno seguro aun con el rol correcto.

Los escenarios disponibles son L01–L07; para desactivar uno, quitar su identificador de `LAB_ESCENARIOS` en Netlify y desplegar de nuevo. Una variable de ejecución no puede habilitar escenarios ausentes del artefacto. L05 usa únicamente una cuenta de ejemplo inexistente y una clave sin cuenta asociada. L04 permite observar el contexto legible de la cookie; el servidor continúa verificando el identificador opaco, sin confiar en el rol escrito en el cliente.

L02 ejecuta la búsqueda en una transacción PostgreSQL de solo lectura, protocolo extendido (una sentencia), con límite de resultados y tiempo de 1,5 segundos. El rol no tiene DDL, no escribe en el histórico ni en los perfiles usados por la búsqueda. No se publican casos de manipulación en la interfaz o las guías.

## Reiniciar antes de clase

1. Cerrar la puerta con `LAB_ENABLED=false`. Con Netlify, los cambios de entorno requieren un nuevo despliegue para hacerse efectivos; confirmar HTTP 401 incluso usando las credenciales correctas antes de restaurar.
2. Ejecutar `npx tsx scripts/reiniciar-lab.ts --confirmar-lab`, con `NEON_API_KEY` solo en el entorno local. El script valida identificador, nombre, padre y que la rama no sea predeterminada/protegida antes de restaurar desde su padre. Espera explícitamente el estado `ready` de Neon antes de comparar y anonimizar; si vence el plazo o cambia el destino, no reabre el sitio. No borra ni recrea main y conserva el endpoint de lab.
3. Alternativa con conector: autorizar expresamente el reinicio de `lab`, proyecto `mute-dew-45186297`, confirmar mediante el conector que la rama ya está `ready` y luego ejecutar `npx tsx scripts/reiniciar-lab.ts --confirmar-lab --restaurado-por-conector`.
4. Se comparan hashes y recuentos del histórico y estructura de columnas con main, antes de aplicar la capa de privacidad. La evidencia queda en `artifacts/reinicio-lab.json`. El estado resultante conserva esa copia histórica y añade intencionalmente el aislamiento de claves e identidades. No debe servirse la copia sin anonimizar.
5. Se regeneran claves de cuentas de prueba, se reaplican permisos de solo lectura y contraseña exclusiva del rol. Revisar el Markdown privado actualizado; desplegar y verificar antes de abrir la clase.

Si falla cualquier etapa, la puerta debe permanecer cerrada. El script solicita el cierre y valida la respuesta HTTP antes de restaurar; la reapertura solo se solicita al terminar. Si no se puede confirmar que el sitio está cerrado, no se inicia el reinicio.

## Pruebas y cierre de clase

Preparar únicamente la rama de validación con `npx tsx scripts/validacion-fase2.ts`. Construir ambos artefactos y ejecutar `npx vitest run --config vitest.lab.config.ts`. Las pruebas L01–L07 comparan el comportamiento de laboratorio con el seguro, más puerta docente, apagado, anonimización, permisos y rechazo del destino principal. Los casos están en `tests/lab/`; Netlify no publica los tests.

`npm run build` ejecuta automáticamente `scripts/comprobar-bundle.ts`: no permite marcadores ni código de laboratorio en cliente o funciones seguros. Las pruebas de regresión de fases anteriores se ejecutan contra la rama de validación, nunca restablecen las claves de alumnos en main.

Al terminar la sesión, ejecutar `npx tsx scripts/reiniciar-lab.ts --confirmar-lab --pausar`: pone `LAB_ENABLED=false`, despliega y confirma HTTP 401 aun con credenciales correctas, sin restaurar la rama. Antes de la próxima sesión, repetir el reinicio completo; este reabre el acceso únicamente después de verificar y anonimizar la copia. No existen correos, integraciones clínicas, escaneos ni llamadas a sistemas de terceros desde el laboratorio.
