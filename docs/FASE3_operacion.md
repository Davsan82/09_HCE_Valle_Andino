# Operación de la fase 3

## Módulos

- `/farmacia`: prescripciones por estado, dispensación por Asistencial/Docente/Superadministrador y evidencia de cada operación. La dispensación de clase se guarda en `hce_app.dispensacion`; no cambia la prescripción de semilla y no puede repetirse sobre una prescripción ya dispensada.
- `/hospitalizacion`: 40 camas en cuatro servicios, ocho ingresos activos al corte del caso (31/01/2026), lista de ingresos y altas. Odontología no tiene camas.
- `/documentos`: informes PDF privados con metadatos, versión y SHA-256. Las mismas opciones están en las pestañas Medicación, Hospitalización y Documentos de cada historia.
- `/docente`: cambio de perfil con identidad docente conservada y reinicio de acciones de la cohorte.
- `/usuarios`: nombres, correos de ingreso, códigos de alumno, roles, bajas y bloqueos. Un docente no puede bloquear a un superadministrador; nadie puede bloquear su propia cuenta ni reactivar una cuenta cesada.
- `/bitacora`: exportación de todos los eventos que cumplen los filtros, con un máximo de 100.000 filas. El ZIP contiene el CSV y su `.csv.sha256`, calculado sobre los mismos bytes UTF-8. Las celdas de texto se escapan para evitar fórmulas al abrirlas en una hoja de cálculo.

## Modo presentación C03

`?presentacion=1` aumenta todos los tamaños de letra un 15 %, oculta el lateral y mantiene el encabezado del entorno fijo. Los enlaces internos conservan el parámetro. El encabezado permite cambiar de módulo o salir del modo. Este parámetro no llega a intervenir en los permisos del servidor.

## Cambio de perfil

Solo un Docente o Superadministrador autenticado puede iniciar la demostración. Se rota la cookie y se revoca la sesión anterior; la sesión nueva guarda el docente responsable y conserva el límite absoluto de caducidad original. El perfil elegido tiene sus permisos reales, incluso la denegación de Admisión.

La identidad del docente queda en `hce_audit.evento.docente_id` y en el contexto legible de los eventos. El perfil de demostración no puede cambiar contraseñas ni usar funciones administrativas; únicamente puede volver a la cuenta que inició la demostración. Una cuenta bloqueada o cesada no es seleccionable. La baja del docente invalida las sesiones que dependen de él.

## Reinicio de cohorte

Requiere confirmación expresa en el panel. Se marcan como reiniciadas únicamente las notas, avisos y dispensaciones cuyo `dataset_id` coincide con el configurado en Functions. Desaparecen de las pantallas, pero permanecen como evidencia. Se conservan las cuentas, contraseñas, documentos, prescripciones y hospitalizaciones de semilla, todo `ipress_sim` y la bitácora. El reinicio no cambia ni elimina ramas de Neon. El laboratorio de seguridad corresponde a fase 4.

## Documentos en Netlify Blobs

Se utiliza el almacén privado `hce-valle-andino-documentos`, con consistencia fuerte. Las Functions reciben su contexto de Blobs de Netlify y el nombre mediante `BLOBS_STORE`. No se publica un token de administración en el navegador ni se admiten claves de almacenamiento proporcionadas por el cliente.

`npm run db:documents` publica los 20 informes generados en `artifacts/documentos/` y comprueba el hash de la copia remota. Para validación, definir `DB_TARGET=validacion`: utiliza el almacén separado `hce-valle-andino-validacion`. Las herramientas locales usan la autenticación existente de Netlify o `NETLIFY_AUTH_TOKEN`; esos valores no se guardan en Git.

Cada descarga requiere sesión y autorización, además de un enlace firmado por 60 segundos y ligado al documento y a la sesión. Antes de entregarlo se vuelve a leer el objeto privado y se compara con el SHA-256 de la base. Una firma ajena, alterada, vencida o un archivo no íntegro se rechaza.

## Superadministrador y alumnos

Se incorporó el rol `SUPERADMINISTRADOR`, con las facultades docentes y administración de cuentas privilegiadas. El correo de acceso del docente figura en el archivo privado de credenciales.

Se prepararon nueve estudiantes del archivo PERFIL 25MGHAM001. Se conservaron sus nombres y códigos, usando CORREO 2 para ocho alumnos. Para el alumno sin CORREO 2 se utilizó CORREO 1 por autorización expresa del docente. No se copiaron teléfonos, domicilios ni fechas de nacimiento a la HCE.

El archivo solicitado de usuarios y claves iniciales está fuera del repositorio: `../.hce-private/Usuarios_y_claves_HCE_Valle_Andino.md`. Esa carpeta también contiene el padrón normalizado y las claves de aprovisionamiento para pruebas de Claude. No se publican ni se incluyen en capturas. Las cuentas exigen cambio de contraseña en el primer ingreso y solo almacenan bcrypt en PostgreSQL.

`npm run users:import` importa el padrón privado de forma repetible: no restablece claves de cuentas ya creadas. `npx tsx scripts/validacion-fase3.ts` sí restablece las cuentas utilizadas por pruebas, exclusivamente en la rama aislada. Las credenciales del sitio real se preservan. No se enviaron mensajes ni invitaciones por correo.

## Aceptación y capturas

1. `npm ci` y `npm run typecheck`.
2. `npx tsx scripts/validacion-fase3.ts` y, con `DB_TARGET=validacion`, `npm run db:documents`.
3. `DB_TARGET=validacion npm test` (en PowerShell: definir `$env:DB_TARGET='validacion'` antes del comando).
4. Iniciar `npx tsx scripts/dev-validacion.ts` y ejecutar `npm run test:e2e`. Las pruebas de fase 3 incluyen CU02, CU09, permisos, enlace privado, cambio y retorno de perfil, presentación, gestión de cuentas, padrón y reinicio.
5. `npm run build` y `npx tsx scripts/comprobar-bundle.ts`.
6. `npm run capturas` genera 14 PNG de 3200×1800 píxeles, incluidos los cinco nuevos de farmacia, hospitalización, documentos, panel docente y presentación. Las capturas se guardan en `artifacts/capturas/AAAAMMDD/` según Lima y se excluyen de Git.
7. Tras publicar, `npx tsx scripts/verificar-publicacion.ts` verifica las Functions y Blobs reales con una cuenta temporal. Comprueba las claves iniciales reales sin iniciar sesión con ellas ni cambiarlas. Elimina la cuenta temporal y sus sesiones al terminar y conserva su evidencia de auditoría.

G1 sigue a cargo de Claude/docente, conforme a la indicación recibida; la aplicación no redacta guías nuevas. Las fases 4 y 5 no se dan por terminadas.
