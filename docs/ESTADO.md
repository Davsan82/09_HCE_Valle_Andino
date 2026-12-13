# Estado del proyecto

**Estado actual · 10/12/2026:** tercera tanda ejecutada en orden C25 → C22 → C24 → C23 → C17. C25/C22/C24/C23 HECHOS; C17 CERRADO el 10/12/2026: PostgreSQL validado en Desktop y PBIX final `05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` (ver docs/powerbi/REVISION_DOCENTE_DESKTOP.md). C21: Neon rechazó el ajuste de suspensión autorizado para diciembre (HTTP 412, restricción de cuenta). El detalle de cada entrega y sus límites está al final de este documento.

Entregas revisables: [PBIP de referencia](powerbi/ValleAndino_PBIP_v01.zip), [preparación C17](powerbi/C17_MANUAL_V04.md), [A1](artefactos/A1_Detras_de_la_pantalla.html), [A2](artefactos/A2_Tabla_a_FHIR.html), [A5](artefactos/A5_Linea_de_tiempo_A0015667.html), [capturas opción B](capturas/opcion-b/capturas.json). Demo opción B: https://app-opcion-b-valle-andino.netlify.app. Los informes anteriores conservan su contexto histórico.


**Última actualización · UX/UI del 30/11/2026:** identidad Valle Andino renovada, login e inicio ilustrados y módulos responsive. Implementación `bea88e4`; resultados y capturas en el apartado final de UX/UI. Las cinco fases funcionales se conservan.

**Revisión funcional integral previa del 30/11/2026:** correcciones del aplicativo en `e9af409`. 88 pruebas automatizadas aprobadas, 123 comprobaciones de integración/publicación y 14 capturas regeneradas. G1 continúa como material externo a cargo de Claude. Los apartados por fase que siguen conservan el historial de implementación.

| Fase | Estado | Fecha | Notas |
|---|---|---|---|
| 0 | Completada | 29/11/2026 | Especificación y pedidos C01–C06 disponibles. |
| 1 | Completada y verificada en Neon | 29/11/2026 | Cinco migraciones, histórico, roles, semilla y 14 pruebas de aceptación aprobadas en validación y destino. |
| 2 | Implementada, desplegada y verificada | 30/11/2026 | HCE segura mínima, 17 pruebas Vitest y 12 Playwright aprobadas; C04 espera únicamente la guía G1 de Claude. |
| 3 | Implementada, desplegada y verificada | 30/11/2026 | Farmacia, hospitalización, documentos privados, panel docente, exportación, presentación y cuentas del curso. |
| 4 | Implementada, desplegada y verificada | 30/11/2026 | Laboratorio aislado L01–L07; 67 pruebas aprobadas. Sitio docente pausado fuera de clase. |
| 5 | Implementada, desplegada y verificada | 30/11/2026 | Auditor SQL/Power BI, ACL de solo lectura y baja histórica por origen; 30 pruebas y 96 comprobaciones aprobadas. |

## Fase 1 · Qué quedó hecho

- Repositorio Git local con remoto `https://github.com/Davsan82/09_HCE_Valle_Andino.git`, TypeScript y comandos npm reproducibles.
- Histórico cargado desde los SQL y CSV originales, sin alterar los archivos. El cargador conserva las transacciones y las comprobaciones de conflictos de contenido.
- Cinco migraciones numeradas y repetibles para `hce_app`, `hce_audit`, roles, vistas y catálogos.
- Propiedad de los objetos asignada a `hce_owner` (sin LOGIN); `hce_app` solo lee el histórico y solo inserta en la tabla de eventos. `auditor_lectura` consulta el histórico y las vistas.
- 8.500 perfiles de pacientes, 101 cuentas con bcrypt coste 12, 15 medicamentos, 9.000 prescripciones en 4.500 atenciones, 120 hospitalizaciones (ocho activas al corte) y 20 documentos PDF con SHA-256.
- Conexiones reales con `hce_app` y `auditor_lectura` verificadas; lectura permitida y escritura en el histórico denegada.
- `.env`, archivos generados y CSV de credenciales excluidos de Git. Los CSV de entrega están en la carpeta hermana `../.hce-private/`. Los secretos no se guardan en documentación ni código.

## Pruebas de aceptación

Ejecutadas contra `fase-1-validacion` y después contra la rama de destino `br-bold-boat-berx80bn`, base `neondb` del proyecto `mute-dew-45186297`.

| Comprobación | Resultado |
|---|---|
| Histórico: pacientes / atenciones / accesos / autorizaciones / resultados | 8.500 / 26.000 / 78.000 / 567 / 11.770, conforme |
| Recorrido P003433–A0015667–R0007171 y tres accesos de U027 | Conforme, fechas, horas y referencias exactas |
| U060: 176 accesos posteriores a baja en todo el histórico; 78 en atenciones 2022–2024 | Conforme; los 78 del histórico 2022–2024 corresponden al 01/07–15/12/2024 |
| R0006992 y ocho atenciones del taller | Conforme; aviso tardío de 184 minutos |
| Cinco migraciones ejecutadas dos veces más | Sin errores; huellas del contenido conservadas |
| Repetición de carga del histórico y semilla | Sin duplicados ni cambios de contenido |
| Escritura y DDL en todas las tablas históricas como hce_app | Denegados: INSERT, UPDATE, DELETE, TRUNCATE y ALTER |
| Alteración de hce_audit.evento como hce_app | UPDATE, DELETE, TRUNCATE y ALTER denegados; INSERT permitido |
| Semilla, cuentas, proporciones y documentos con hash | Conforme |
| Vitest | 14/14 aprobadas en cada entorno; destino: 58,24 s |
| TypeScript | `npm run typecheck` aprobado |
| Dependencias | npm audit: cero vulnerabilidades reportadas |
| Archivos para Git | Sin credenciales reales; `.env`, cuentas y artifacts excluidos |
| PDF de prueba | Renderizado y revisión visual de A0015667 conformes |

Informe JSON local: `artifacts/aceptacion-destino.json` (excluido de Git).

## Cómo probarlo

Ver `FASE1_operacion.md`. Con `.env` configurado: `npm ci`, `npm run db:setup`, `npm run typecheck`, `npm test`. Para probar la rama aislada, definir `DB_TARGET=validacion`. Para crear accesos de servicio, `npm run db:access`.

## Decisiones y pendientes

- Se conserva el destino proporcionado: `neondb`, AWS us-east-2, PostgreSQL 18.7. Herramientas ejecutadas con Node.js 24.22.1; requieren Node.js 22 o superior.
- La rama `fase-1-validacion` se conserva para reproducir pruebas; no es el entorno de laboratorio de fase 4.
- El corte de los datos de demostración es 31/01/2026 y la semilla es determinista (1469), salvo las contraseñas de cuenta, que son aleatorias.
- Las vistas y el rol lector se crearon como infraestructura inicial; su acceso quedó completado y verificado en fase 5.
- La implementación de fase 2 se detalla a continuación.
- Los PDF se generan localmente; su subida a Netlify Blobs, farmacia y hospitalización en pantalla, panel docente y C03 corresponden a fase 3.
- La fase 1 no desplegó sitios Netlify ni escenarios de seguridad. Ambas capacidades se completaron posteriormente en las fases 4–5.

## Fase 2 · Aplicativo y seguridad

- React + Vite + TypeScript: ingreso, cambio inicial de contraseña, panel con últimos pacientes consultados, búsqueda paginada, ficha administrativa, historia, atención, notas, laboratorio con filtros y avisos, bitácora filtrable y ayuda.
- Netlify Functions por recurso; consultas parametrizadas y permisos comprobados en el servidor. Admisión no recibe alergias, grupo sanguíneo ni datos clínicos. Estudiantes solo leen y consultan su propia bitácora. Calidad necesita motivo para datos clínicos; Soporte, motivo y ticket.
- Contraseñas bcrypt, política de 15–128 caracteres y lista corta de claves comunes, bloqueo de 15 minutos tras cinco fallos, cuenta cesada rechazada, revocación de sesiones y cambio de contraseña obligatorio en primer ingreso.
- Cookie opaca `__Host-hce`, HttpOnly, Secure y SameSite=Lax. Referencia HMAC en base, caducidad de 30 minutos sin actividad y ocho horas totales. Validación del origen de escrituras y respuestas sin caché.
- Lecturas, escrituras, intentos denegados y acciones de cuenta generan eventos con IP, referencia de sesión, actor y regla. Nota y aviso se confirman en la misma transacción que su evento. El texto de la nota no se copia a la bitácora.
- FHIR Patient, Encounter, Observation, Communication, Bundle y AuditEvent. Identificadores y referencias de C01 conservados; Observation usa LOINC 2823-3 y el display solicitado, sin inventar valores biológicos. Vista comparada con campos de pantalla y JSON resaltado.
- Migración `006_seguridad_fase2.sql` validada en rama aislada y aplicada al destino. Índices y catálogo; histórico sin escrituras desde la aplicación.
- Netlify existente conectado al repositorio: `hce-valle-andino.netlify.app`. Configuración de build, rutas, Functions, Node 22 y cabeceras en `netlify.toml`. Variables cargadas mediante API, sin secretos en Git ni en el bundle.

## Fase 2 · Pruebas de aceptación

| Comprobación | Evidencia |
|---|---|
| Regresión de fase 1 y política de seguridad | 17/17 pruebas Vitest aprobadas |
| CU01, CU03, CU04, CU05 en navegador | Playwright con PostgreSQL real en rama de validación |
| CU06 y CU07 | Denegación por API/pantalla y eventos consultados en base |
| Cookies, inactividad, cierre de sesión y baja | Atributos comprobados en Chromium y revocación confirmada |
| FHIR R4 | Cuatro recursos validados contra definiciones del esquema oficial, sin alterar sus restricciones |
| Bloqueo, cambio inicial, motivo/ticket, inyección y CSRF | Casos de aceptación HTTP reales aprobados |
| Ficha A0015667 a 1366×768 | Sin desplazamiento horizontal; notas y ficha dentro del alto de pantalla |
| Bundle | Compilación y búsqueda de cadenas de conexión, secretos y marcadores de laboratorio aprobadas |
| Capturas C02 | Nueve PNG a 1600×900, escala 2, en `artifacts/capturas/20261130/`; revisión visual de atención, bitácora y FHIR |

Reportes locales excluidos de Git: `artifacts/aceptacion-fase2-vitest.json`, `artifacts/aceptacion-fase2-playwright.json`. Comandos y contrato en `FASE2_operacion.md` y `API_fase2.md`.

## Fase 2 · Pedidos y pendientes

- C01, C02 (nueve pantallas de fase 2), C05, C06 y C07 implementados.
- C04: EST01 y `/ayuda` operativos; G2 y G3 publicados sin cambios. G1 no se encontró; el docente indicó que las guías las elabora Claude. Se deja el material pendiente, sin redactar otra guía ni crear un enlace roto.
- C03 (modo presentación) y los módulos correspondientes se completaron en fase 3. No hay escenarios de laboratorio en el código seguro.
- El plan actual de Netlify no permite limitar variables al ámbito Functions: se usaron todos los ámbitos compatibles. Las variables no tienen prefijo VITE_ y nunca se importan en el cliente.

## Fase 2 · Publicación verificada

- Implementación subida a GitHub: commit inicial `3695dba537f21f34a57366dc0d67ac7796bcf0e8`; corrección final del panel en `b5dd229a702dbf0ee467e5a8415fba15a564b912`.
- Despliegue Netlify `6b0d03297319addf2c2a8b36`, estado `ready`, sitio https://hce-valle-andino.netlify.app.
- 19 comprobaciones de publicación aprobadas: página y bundle, panel de pacientes recientes, API sin sesión denegada, ingreso HTTPS, atributos y opacidad de cookie, atención del caso, cuatro recursos FHIR, tres eventos históricos trazables, PDF G2/G3, auditoría con IP y sesión, cierre y revocación.
- Se usó una cuenta temporal de verificación, eliminada junto con sus sesiones al terminar; se conserva su evidencia en la bitácora. No se cambiaron las contraseñas de las cuentas del curso.
- Reporte local: `artifacts/verificacion-netlify.json`. Las 17 pruebas Vitest y 12 Playwright quedaron aprobadas, sin omisiones ni fallos; nueve capturas confirmadas de 3200×1800 píxeles.
- Única dependencia externa de C04: entregar G1 elaborada por Claude para habilitar su enlace. La aplicación no redacta ni sustituye las guías del docente.

Cierre 30/11/2026: la consulta del panel utiliza `hce_audit.v_eventos`, conservando la prohibición de SELECT directo sobre la tabla de eventos para el rol de aplicación. La aceptación de navegador y la verificación de producción comprueban expresamente esta ruta. Las capturas esperan a que termine la carga y fallan si el panel presenta un error.

## Fase 3 · Implementación

- Farmacia con filtros y dispensación transaccional, sin duplicación ni cambios en las prescripciones de semilla.
- Hospitalización: mapa de 40 camas de cuatro servicios, ocho ingresos activos al corte y consulta de ingresos/altas.
- Pestañas Medicación, Hospitalización y Documentos en la historia del paciente. Los 20 informes PDF están publicados y sus hashes verificados en Netlify Blobs privado, en almacenes separados para destino y validación.
- Enlaces de documento firmados durante 60 segundos, ligados a la sesión y al recurso; comprobación de permisos y SHA-256 antes de descargar.
- Exportación filtrada con CSV y SHA-256 del mismo conjunto de bytes, entregados en un ZIP único. Fórmulas de hoja de cálculo neutralizadas y evento de exportación registrado.
- Panel docente con cambio real de perfil y retorno seguro. La sesión rota sin extender su límite absoluto y conserva `docente_id` en todos los eventos de demostración. No permite usar privilegios docentes desde el perfil elegido ni cambiar su contraseña.
- Gestión de cuentas con bloqueo y revocación de sesiones; no permite reactivar cuentas cesadas ni que un docente bloquee al superadministrador.
- Reinicio lógico de notas, avisos y dispensaciones de la cohorte, sin borrar histórico, semillas, cuentas ni bitácora.
- C03: letra 15 % mayor, lateral oculto, encabezado fijo y navegación que conserva el modo presentación. Los permisos son los mismos.
- C02 ampliado a 14 capturas: las nueve anteriores y farmacia, hospitalización, documentos, panel docente y presentación.
- Migraciones 007 y 008 aplicadas en validación y destino. La vista de eventos usa columnas explícitas para mantener la repetibilidad al ampliar la tabla de auditoría.

## Fase 3 · Usuarios del curso

- Un SUPERADMINISTRADOR para el correo del docente y nueve ESTUDIANTES con nombres, códigos y correos del archivo proporcionado.
- Ocho alumnos usan CORREO 2 y uno usa CORREO 1 por autorización expresa del docente. Todos están activos y deben cambiar la clave inicial. Las 101 cuentas de demostración se conservaron: 111 cuentas en total.
- Markdown solicitado: `../.hce-private/Usuarios_y_claves_HCE_Valle_Andino.md`, fuera del repositorio y del sitio publicado. Disponible localmente para el docente y Claude.
- Padrón y claves de aprovisionamiento también privados. Las contraseñas de destino no se cambian al repetir la importación; las pruebas de primer ingreso solo modifican la rama de validación.

## Fase 3 · Pruebas de aceptación

| Comprobación | Resultado |
|---|---|
| Base, migraciones, permisos y funciones puras | 20/20 pruebas Vitest aprobadas |
| Regresión de fase 2 y flujos de fase 3 | 23/23 pruebas Playwright aprobadas |
| CU02: medicación, hospitalización y adjunto del paciente | Conforme; PDF descargado desde Blobs real y comparado con SHA-256 de la base |
| CU09: exportación filtrada | CSV y `.sha256` coinciden; tres eventos históricos exactos y evento de exportación registrado |
| Dispensación | Operación única, semilla conservada y evento con paciente/atención |
| Cambio de perfil | Acceso denegado de Admisión conservado, retorno seguro y docente responsable en auditoría |
| Presentación | Tamaño calculado de fuente ×1,15, lateral oculto, encabezado fijo y permisos sin cambio |
| Padrón y superadministrador | Nombres/correos/roles, claves iniciales, cambio obligatorio y permisos comprobados en validación |
| Reinicio | Solo retira acciones de cohorte; conserva semillas, histórico y evidencia |
| TypeScript y build | Aprobados; bundle sin secretos ni código de laboratorio |

Reportes locales: `artifacts/aceptacion-fase3-vitest.json` y `artifacts/aceptacion-fase3-playwright.json`. Operación en `FASE3_operacion.md`. C04 sigue pendiente del archivo G1 de Claude; las fases 4 y 5 están documentadas en los apartados posteriores.

## Fase 3 · Publicación y entrega verificadas

- Implementación: commit `62cfe828855da7802aaf9ad4d47f33096e94cf16`.
- Netlify: despliegue `6b0d0a19a1bf83edc115ec5f`, estado ready, sitio https://hce-valle-andino.netlify.app.
- 36 comprobaciones de producción aprobadas: módulos, permisos, perfiles, PDF privado y SHA-256, exportación y hash, contexto de auditoría, cuentas y claves iniciales conservadas. Se eliminó la cuenta temporal de verificación y todas sus sesiones.
- Resultado total local: 20 pruebas Vitest y 23 Playwright aprobadas, sin fallos, omisiones ni reintentos. Se revisaron capturas de hospitalización, panel docente y presentación. Las 14 imágenes se guardan en artifacts, fuera de Git.
- Las nueve cuentas de alumnos y la de superadministrador están activas. Ocho correos proceden de CORREO 2; la excepción de CORREO 1 está autorizada en el chat y documentada en el padrón privado. No se modificó el Excel fuente.
- El archivo privado de entrega contiene diez filas de usuarios y claves iniciales. Las pruebas solo cambiaron claves de la rama de validación; las del sitio publicado siguen correspondiendo al archivo de entrega.
- Informe local de publicación: `artifacts/verificacion-netlify.json`. El repositorio contiene herramientas de importación y pruebas, pero no el padrón, las claves ni los datos personales del Excel.

## Fase 4 · Laboratorio de seguridad aislado

Implementación en los commits `7bb8bfc`, `9bb6e1b` y `24a55d3`, publicada en GitHub y Netlify. El sitio seguro continúa en `hce-valle-andino`; el sitio docente independiente es `hce-valleandino-lab`, con su propio `lab/netlify.toml` y rama Neon `lab` (`br-aged-tree-bevoxryo`). El acceso de auditoría se completó en la fase 5.

- L01–L07 se incluyen únicamente al compilar `APP_BUILD=laboratorio`, cada uno según `LAB_ESCENARIOS`. El build normal copia solo el servidor seguro y revisa cliente y Functions para impedir marcadores o código de laboratorio.
- La puerta docente exige autenticación básica en Edge y nuevamente en Functions; todas las respuestas llevan `noindex` y no se cachean. Hay banda roja visible, sin etiquetas contradictorias de entorno seguro ni enlaces desde la aplicación segura.
- La API del laboratorio rechaza hosts y sitios distintos de los fijados en compilación. No accede a documentos privados ni a Blobs. El buscador L02 funciona dentro de una transacción de solo lectura, una sentencia, límite de resultados y tiempo acotado; el rol no escribe en sus tablas ni tiene DDL sobre los esquemas de aplicación.
- Se ejecutó el reinicio real de `lab` desde `main` con autorización expresa del docente el 30/11/2026. La puerta se cerró y verificó antes de restaurar. Coincidieron los hashes completos de las cinco tablas históricas (8.500 / 26.000 / 78.000 / 567 / 11.770) y la estructura de columnas. Evidencia local en `artifacts/reinicio-lab.json`.
- Después de comparar la copia, se vaciaron sesiones, eventos operativos, notas, notificaciones y dispensaciones; las identidades del curso quedaron anonimizadas e inactivas, sin correos ni códigos. Todas las claves se reemplazaron por claves exclusivas. Main y las claves reales del curso se conservaron.
- Las credenciales de acceso docente y siete cuentas de prueba se entregan fuera de Git en `../.hce-private/Laboratorio_acceso_docente.md`. No se copiaron al directorio publicado ni al repositorio. La muestra de L05 no corresponde a ninguna cuenta existente.

### Aceptación y evidencia

| Comprobación | Resultado |
|---|---|
| Regresión Vitest en rama de validación | 20/20; `artifacts/regresion-fase4-vitest-validacion.json` |
| Escenarios L01–L07, siete pares seguro/laboratorio y aislamiento | 22/22; `artifacts/aceptacion-fase4.json` |
| Flujos Playwright del entorno seguro | 23/23; `artifacts/aceptacion-fase3-playwright.json` |
| Interfaz de laboratorio en Netlify: banda roja y contraste de Admisión | 2/2; `artifacts/aceptacion-lab-playwright.json` |
| Verificación HTTP del sitio seguro | 36 comprobaciones; `artifacts/verificacion-netlify.json` |
| Verificación HTTP del laboratorio | 26 comprobaciones; `artifacts/verificacion-netlify-lab.json` |
| Build seguro, búsqueda de secretos/marcadores y TypeScript | Aprobados; Functions seguras sin código de laboratorio |
| Reinicio real de Neon y reaplicación de privacidad | Aprobado; mismo endpoint, histórico y estructura verificados |

Total: 67 pruebas automatizadas y 62 comprobaciones de publicación. La primera regresión se ejecutó con el destino predeterminado anterior; las pruebas transaccionales y de repetibilidad confirmaron conservación de datos. Se fijó `tests/setup.ts` para seleccionar siempre validación y se repitieron las 20 pruebas allí con resultado aprobado.

Operación, activación de escenarios, reinicio y pausa en `docs/LAB_operacion.md`. El laboratorio queda pausado al cierre con `LAB_ENABLED=false`, desplegado y verificado; el sitio seguro permanece disponible. C01–C08 revisados sin nuevos pedidos para fase 4; C04 continúa esperando exclusivamente G1 de Claude. No se redactaron guías de estudiantes.

## Fase 5 · Auditoría SQL y Power BI

- Migración repetible `009_auditoria_sql_powerbi.sql`, probada primero en la rama de validación y aplicada en el destino principal. Se conserva el contrato de 16 columnas de `v_bitacora_unificada` y los permisos de `hce_app`.
- `auditor_lectura` ingresa por una conexión PostgreSQL real con TLS y certificado validado. Lee las siete tablas y cuatro vistas históricas y las cuatro vistas de auditoría. No accede a cuentas, sesiones, notas ni a la tabla base de eventos, y no tiene permisos de escritura ni creación en los esquemas. Se comprobaron las ACL incluso solicitando una transacción de lectura/escritura.
- La actividad posterior a la baja usa el padrón correspondiente a su origen. Una edición de la cuenta operativa ya no altera la evidencia histórica. U060 conserva 176 accesos históricos exitosos posteriores a su baja; 78 corresponden a atenciones de 2022–2024. Se comprobó también el cambio de día en Lima mediante eventos de prueba revertidos.
- Tres consultas parametrizadas en `db/auditoria/`: bitácora filtrada, actividad posterior a baja e indicadores diarios. Conservan origen y zona horaria explícita.
- Plantilla `powerbi/Bitacora.m`, sin secretos, para seleccionar la bitácora y un rango de fechas mediante el conector PostgreSQL. La autenticación y las consultas se verificaron con PostgreSQL real; no se ejecutó Power BI Desktop ni se creó un PBIX o una publicación en Power BI Service.
- `db:auditor` aplica solo la ampliación de fase 5 sobre la instalación existente, sin revocar temporalmente permisos de aplicación de migraciones antiguas. Reutiliza la contraseña de auditor ya configurada; no cambia las claves de las cuentas del curso ni de `hce_app`. El archivo de acceso SQL y Power BI se entrega en `../.hce-private/Auditoria_SQL_PowerBI_acceso.md`, fuera de Git y Netlify.

### Pruebas ejecutadas

| Comprobación | Resultado | Evidencia local |
|---|---|---|
| Vitest específico de fase 5 | 8/8 | `artifacts/aceptacion-fase5.json` |
| Regresión Vitest completa en validación, incluidas las ocho nuevas | 28/28 | `artifacts/aceptacion-fase5-regresion.json` |
| Playwright CU03/C05 y CU09: bitácora y exportación con SHA-256 | 2/2 | `artifacts/aceptacion-fase5-playwright.json` |
| Conexión de auditor en destino: TLS, lectura, ACL, vistas, consultas y U060 | 60 comprobaciones | `artifacts/verificacion-auditoria-destino.json` |
| Sitio seguro publicado: módulos, roles, documentos, exportación y cuentas | 36 comprobaciones | `artifacts/verificacion-netlify.json` |
| TypeScript y build seguro | Aprobados; cliente y Functions sin código del laboratorio | `npm run typecheck`, `npm run build` |

Total sin duplicar la corrida específica: 30 pruebas automatizadas y 96 comprobaciones de integración/publicación. Operación y comandos reproducibles en `docs/FASE5_operacion.md`. El laboratorio permanece pausado y no se reinició durante esta fase. C01–C08 revisados; C04 sigue esperando únicamente G1 de Claude. Las cinco fases de aplicativo quedan implementadas; la guía externa pendiente no se considera desarrollo del aplicativo.

## Revisión integral final · 30/11/2026

Se revisaron AGENTS, la especificación de las cinco fases y C01–C09. Correcciones funcionales y de aislamiento en `e9af409`:

- Las nuevas contraseñas procesan la frase completa, incluidos caracteres multibyte, antes de bcrypt; se elimina su truncamiento a 72 bytes. Las claves iniciales existentes siguen funcionando y no se cambiaron en destino. Se comprobó que ninguna cuenta real del curso había cambiado su clave en el formato heredado. Los cambios simultáneos verifican la clave actual bajo bloqueo de fila y no se sobrescriben.
- Se habilitó el cambio voluntario de contraseña desde el encabezado y el cierre de sesión durante el primer cambio obligatorio. La interfaz vuelve a validar la sesión al recuperar foco, retira datos al recibir 401 y vuelve a cargar las pantallas si cambia la identidad o el rol en otra pestaña. No se mantiene la información del perfil anterior.
- La demostración docente rechaza cuentas con bloqueo temporal además de las cesadas o desactivadas, dejando evidencia del rechazo.
- Las fechas imposibles, los periodos invertidos y las páginas inválidas se rechazan con 400 antes de llegar a PostgreSQL. Consulta y exportación comparten la validación de fechas.
- El usuario SQL `auditor_lectura` quedó sin LOGIN en la rama lab y se incorpora esta protección al procedimiento de anonimización. Se confirmó mediante un intento real de conexión rechazado con SQLSTATE 28000, mientras el acceso de auditoría a main sigue operativo.
- El reinicio por API espera que Neon confirme `ready`, valida que el destino siga siendo lab y permanece cerrado ante error o vencimiento del plazo. Se probaron esas transiciones sin ejecutar un nuevo reinicio destructivo. El último reinicio real autorizado y su evidencia se conservan en el cierre de fase 4; la copia difiere de main intencionalmente por privacidad y permisos.
- La verificación de producción conserva claves ya cambiadas y estados legítimos de cuentas. Ya no exige que todos los alumnos mantengan para siempre la clave inicial o estén activos después de una decisión del docente.

### Resultado final

| Área | Resultado | Evidencia local |
|---|---|---|
| Fases 1–3 y 5, más regresiones de revisión | 34/34 Vitest | `artifacts/revision-vitest.json` |
| L01–L07 y aislamiento de lab | 23/23 Vitest, incluidos siete pares seguro/lab | `artifacts/revision-lab-vitest.json` |
| Recorridos web completos y seis regresiones nuevas | 29/29 Playwright, sin omisiones ni reintentos | `artifacts/revision-playwright.json` |
| Sitio de laboratorio publicado | 2/2 Playwright | `artifacts/revision-lab-playwright.json` |
| Sitio seguro publicado | 36 comprobaciones | `artifacts/verificacion-netlify.json` |
| Laboratorio publicado y protegido | 26 comprobaciones | `artifacts/verificacion-netlify-lab.json` |
| Auditoría SQL en main | 60 comprobaciones; U060: 176 accesos posteriores a baja, 78 de atenciones de 2022–2024 | `artifacts/verificacion-auditoria-destino.json` |
| Auditor SQL sin acceso a lab | Una conexión real denegada | `artifacts/revision-aislamiento-sql.json` |
| Dependencias de producción | Cero vulnerabilidades reportadas | `artifacts/revision-dependencias.json` |
| Compilación, secretos y separación de escenarios | TypeScript y builds seguro/lab aprobados; cliente y Functions seguros sin código LAB | `npm run typecheck`, `npm run build` |
| Capturas | 14 regeneradas a 1600 × 900, escala 2; atención y presentación revisadas visualmente | `artifacts/capturas/20261130/` |

Total: 88 pruebas y 123 comprobaciones de integración/publicación. La primera corrida web detectó que el caso previo de bloqueo conserva EST39 bloqueada; se corrigió la preparación de esa cuenta exclusivamente en validación y se repitieron los 29 casos completos con resultado aprobado. No se forzaron estados ni contraseñas del curso en main.

La HCE segura queda disponible y el laboratorio vuelve a quedar pausado tras las pruebas, incluso con credenciales docentes correctas. La evidencia de ambos despliegues y del cierre queda en `artifacts/revision-despliegues.json`. No se alteraron los CSV históricos, el Excel, los PDF originales ni las credenciales privadas entregadas. G1 sigue pendiente de Claude; Power BI dispone de acceso PostgreSQL y plantilla M, con la limitación ya documentada de no haberse ejecutado Desktop. No se detectaron otros pendientes del aplicativo dentro del alcance revisado.

## Renovación de UX/UI · 30/11/2026

Pedido C10 implementado en `bea88e4`:

- Identidad propia con verde agua, azul profundo y acentos cálidos. Nuevo símbolo de montaña y salud, favicon e ilustración original del centro médico en un paisaje andino, servidos localmente como SVG sin dependencias ni imágenes externas.
- Login renovado e ilustrado, bienvenida visual en Inicio, tarjetas de accesos con acentos diferenciados, navegación lateral y controles consistentes. Se mejoraron tablas, pestañas, formularios, estados, camas, avisos y paneles FHIR/docente.
- Navegación móvil desplegable hasta 960 px, cierre al elegir módulo, controles accesibles con estado expandido y cierre por Escape. Enlace para saltar al contenido, foco visible, objetivos táctiles, campos móviles de 16 px y respeto a movimiento reducido.
- Formularios, fichas y paneles se reorganizan en pantallas pequeñas; las tablas se desplazan dentro de su contenedor y el JSON/hash largo se parte sin ensanchar la página. Se conserva la ficha completa de A0015667 a 1366 × 768 y el modo presentación con aumento de letra del 15 %.
- Sin cambios en API, permisos, credenciales o datos de producción. Se mantienen las cinco fases y el laboratorio de seguridad pausado.

### Verificación de esta entrega

La prueba responsive recorre 14 rutas autenticadas en 320, 390, 768, 1024 y 1366 px: 70 recorridos de módulos, además del login y la navegación móvil. Capturas de ingreso e inicio en móvil/escritorio: `artifacts/ux-*.png`. Se revisaron visualmente ambos formatos.

La regresión de navegador incluye los 29 flujos existentes y los cinco casos responsive. Informe final: `artifacts/aceptacion-fase3-playwright.json`. El primer ensayo detectó dos píxeles de exceso vertical en la atención: se ajustó la densidad sin rebajar la prueba que exige verla completa a 1366 × 768.

TypeScript y builds seguro/laboratorio aprobados; el build seguro sigue sin secretos ni código LAB. La publicación pasó 36 comprobaciones (`artifacts/verificacion-netlify.json`). Además se verificó el login real de Netlify en las cinco anchuras: imágenes cargadas, color de marca y ausencia de desbordamiento (`artifacts/ux-netlify-visual.json`). El laboratorio permanece pausado y no se modificaron las claves reales del curso.

Paleta, recursos y comportamiento responsive documentados en `docs/12_Guia_visual.md`. G1 sigue pendiente exclusivamente de Claude.

Resultado final de esta entrega: **34/34 pruebas Playwright aprobadas**, sin fallos, omisiones ni reintentos (29 funcionales y 5 responsive). Informe de cierre en artifacts/ux-despliegues.json.

## Capturas y entrega documental a Claude · 30/11/2026

Se capturaron directamente desde Netlify el login y el inicio en computadora (1366 × 900) y celular (390 × 844), en página completa. Se verificaron visualmente las cuatro imágenes. El inicio se obtuvo con una cuenta docente temporal creada para la captura y eliminada después junto con sus sesiones; no se usó la cuenta personal del superadministrador ni se cambiaron claves del curso.

Las imágenes están versionadas en `docs/capturas/ux/`, con procedencia en `capturas.json`. Índice visible para Claude en `docs/ENTREGA_CLAUDE.md` y contexto de continuidad en `CLAUDE.md`. README enlaza ambos documentos. Regeneración: `npm run capturas:ux`, con las variables locales privadas y Chromium configurados. El script se ejecutó correctamente y TypeScript fue aprobado. Esta entrega documental no cambia la interfaz ni los permisos; las validaciones UX/UI previas siguen registradas arriba.

## C11 completado · 30/11/2026

Las 14 capturas C02 se regeneraron con la interfaz actual, conservando nombres, ventana de 1600 × 900 y escala 2 (PNG de 3200 × 1800). Se versionan en docs/capturas/c02/ junto con capturas.json (fecha, URL de cada pantalla, tamaño y SHA-256). Se usa la rama de validación con el mismo código publicado y perfiles del caso; el panel muestra solo los perfiles de demostración, sin el padrón de alumnos. No se modificaron imágenes antiguas usadas en materiales externos.

## C13 completado · 30/11/2026

Capturas actuales de seguridad y pares L01/L03/L06/L07 (seguro/laboratorio) en `docs/capturas/s2/`, con URLs y hashes en `capturas.json`. Incluye DENEGADO, U051, rechazo U060 y exportación CSV con SHA-256 verificado. Solo comportamiento visible y bitácora, sin cadenas de ataque, credenciales ni datos de alumnos. Se abrió una ventana protegida del laboratorio para la captura y se volvió a pausar (401 aun con autenticación básica válida). No se reinició la base. Las cuentas docentes temporales y sus sesiones fueron eliminadas; se conservan los eventos de auditoría. L02/L04/L05 sin capturas. L07 prueba ausencia de lecturas auditadas en lab frente a lecturas registradas en seguro, con login presente como control.

## C14 completado · 30/11/2026

Informe `docs/REVISION_MANUALES_U2.md` y evidencia `docs/revision-manuales-u2-resultados.json`: 18 SELECT del manual ejecutados contra main con auditor_lectura en transacción de solo lectura; 4 controles de 2022 exactos (93,84 %, 87,04 %, 95,86 %, 75,26 %). Se documentan diferencias de conexión, permisos y universo con 2025. Power BI contrastado mediante SQL equivalente, sin afirmar ejecución del PBIX. Originales sin cambios.

## C15 completado · 30/11/2026

Informe `docs/REVISION_GUIAS_UX.md`: G2/G3/G4/G6 y los dos guiones docentes leídos íntegramente; frases y reemplazos exactos para menús/rutas, filtros, FHIR, U060 y L01/L03/L06/L07. No se modificaron materiales externos. Claude debe aplicar las correcciones editoriales propuestas.

## C16 completado · 30/11/2026

U060: **176** accesos históricos exitosos posteriores a la baja en todo el histórico, incluido 2025; **78** en atenciones de 2022–2024. **Unidad 1 usa 78; Unidad 2 con 2025 usa 176.** Ayuda y Panel docente comparten el mismo componente de explicación, sin contar eventos actuales como histórico. Datos de prueba, aceptación y operación SQL actualizados. Recuento corroborado en main por el lector durante C14: 78 + 98 = 176.

## C12 y C04 completados · 30/11/2026

G1 entregada por Claude: `PSMA01469_U1_S1_G1_Acceso_y_uso_de_la_HCE.pdf`. Copia exacta en `web/public/guias/G1_Acceso_y_uso_de_la_HCE.pdf`, enlace junto a G2/G3 en `/ayuda`. SHA-256: `854af568cdfee964c85f98fbfdf30eb0847687bde35ade2ac8f2f7720d34daa8`. No se redactó ni modificó la guía. Esta entrega cierra la dependencia G1 anotada en estados anteriores.

## Cierre C11–C16 · 30/11/2026

Pedidos ejecutados en orden C11 → C13 → C14 → C15 → C16 → C12; también queda cerrado C04. Informes de revisión: commit `e7fe306`. Capturas, G1 y redacción compartida de U060: commit `ffa6589`, subido a main y publicado en ambos sitios Netlify.

| Comprobación de esta entrega | Resultado / evidencia |
|---|---|
| TypeScript | `npx tsc --noEmit`, aprobado |
| Vitest | **34/34**; `npx vitest run --pool=threads --maxWorkers=1`, validación aislada |
| Playwright | **34/34**, cero fallos/omisiones/reintentos; 29 funcionales + 5 anchuras, `artifacts/aceptacion-fase3-playwright.json` |
| Builds seguro y laboratorio | Aprobados con destinos separados; build seguro sin secretos ni escenarios LAB |
| C11/C13 | 14 + 22 PNG de 3200 × 1800, hashes verificados; CSV y SHA-256 coinciden también en el blob de Git (sin conversión de saltos de línea) |
| C14 | 18 SELECT reales, lector en main; 4 controles 2022 exactos; evidencia versionada en `docs/revision-manuales-u2-resultados.json` |
| Netlify general | **36 comprobaciones aprobadas**, `artifacts/verificacion-netlify.json` |
| Netlify materiales | Ayuda y Panel docente a 320/390/1600 px sin desbordamiento; G1/G2/G3 descargables y bytes iguales a originales públicos; `artifacts/verificacion-materiales.json` |
| Laboratorio y limpieza | Pausado, 401 aun con Basic válido; cero cuentas QA temporales de esta entrega en main |

Despliegues comprobados del código `ffa6589`: seguro `6b0dea723cbc06f1ccc72cdb`, laboratorio `6b0dea72a1a1a92c455c2138`, ambos ready. Verificación reproducible de materiales: `npx tsx scripts/verificar-materiales.ts` (Chromium y variables privadas locales). Los secretos siguen fuera de Git.

No quedan pedidos pendientes del aplicativo en CAMBIOS. La siguiente acción editorial corresponde a Claude: aplicar las correcciones propuestas en `REVISION_MANUALES_U2.md` y `REVISION_GUIAS_UX.md` a los originales externos. Esta tarea solo los revisó. No se ejecutó Power BI Desktop: sus recuentos se conciliaron con SQL equivalente. El laboratorio no se reinició para generar estas evidencias y permanece cerrado fuera de clase.

## Encargo editorial guardado para Claude · 30/11/2026

Se creó `docs/ENCARGO_CLAUDE_MATERIALES.md` con el mensaje solicitado: informes que revisar, correcciones de manuales y guías, sustitución de capturas y entrega esperada. Enlazado desde CLAUDE.md y ENTREGA_CLAUDE.md; pedido registrado en CAMBIOS.md. Se verificaron los enlaces locales del encargo. Es una entrega documental para GitHub; las correcciones de los originales corresponden a Claude. No cambia el aplicativo ni requiere repetir las pruebas funcionales.

## C17 · Comprobación PBIX/Desktop pendiente · 30/11/2026

Se realizó la búsqueda del tablero del caso y de Power BI Desktop. No se encontró PBIX/PBIP/PBIT del caso en el curso; se revisaron también ubicaciones adicionales. No se detectó Desktop en el inventario y rutas consultadas (la consulta Appx tuvo una limitación técnica). El manual Power BI v04 ya declara esta validación pendiente. No se ejecutó un PBIX ni se validó DAX: no hay nuevos resultados aprobados de Desktop.

Evidencia, limitaciones y pruebas que faltan en [REVISION_PBIX_DESKTOP.md](REVISION_PBIX_DESKTOP.md). Se solicitó al docente el nombre/ruta del archivo correcto. Sigue pendiente identificar el tablero y disponer de Desktop; la validación SQL anterior se conserva y no sustituye esta prueba. No se modificaron el aplicativo, las bases ni los manuales originales.

## C17 · Preparación lista; ejecución en espera · 30/11/2026

El docente indicó esperar para decidir si Codex o Claude construye el tablero y preparar lo necesario. Se dejó el paquete [powerbi/README.md](powerbi/README.md), las consultas `db/auditoria/04_control_pbix.sql` y la plantilla [RESULTADOS_DESKTOP_PLANTILLA.md](powerbi/RESULTADOS_DESKTOP_PLANTILLA.md). Las consultas se ejecutaron contra main con auditor_lectura y BEGIN READ ONLY: **21 controles de datos aprobados**, más confirmación de identidad del lector y solo lectura. Evidencia en [CONTROL_SQL_RESULTADOS.json](powerbi/CONTROL_SQL_RESULTADOS.json).

La comprobación del PBIX continúa **NO EJECUTADA**: no se creó tablero, no se instaló Desktop ni se modificaron los originales. Pendiente definir responsable, disponer del PBIX y Desktop, y ejecutar las pruebas P01–P18 de la plantilla. Esto corresponde al material Power BI, sin cambios funcionales al aplicativo.

## C18 · Guías actualizadas · 30/11/2026

G2/G3 reemplazadas por los PDF del 30/11/2026; G4/G5/G6 agregadas en la nueva sección «Sesión 2» de Ayuda. Copias exactas, sin edición de originales.

| Original | Copia pública | SHA-256 |
|---|---|---|
| `PSMA01469_U1_S1_G2_Leer_un_recurso_FHIR.pdf` | `G2_Leer_un_recurso_FHIR.pdf` | `71305827316faade793e0505e9e7dac01f3fea771a05d331295cd8e0cbcf038d` |
| `PSMA01469_U1_S1_G3_Taller_recorrido_y_matriz.pdf` | `G3_Taller_recorrido_y_matriz.pdf` | `592a52c9d181f48ca58088c9f929d873f187ddb28105b1e93d8d43c03e43c2cf` |
| `PSMA01469_U1_S2_G4_Ingenieria_social.pdf` | `G4_Ingenieria_social.pdf` | `5f666025bac1941f171626187e2986ae04cb6f2a31ffc809b4c9161dde519c21` |
| `PSMA01469_U1_S2_G5_Ficha_laboratorio.pdf` | `G5_Ficha_laboratorio.pdf` | `83eebfd833e9bbf0fe44d5285c67717ec93a75f318f7911578a145e03fd32301` |
| `PSMA01469_U1_S2_G6_Instrumento_seguridad.pdf` | `G6_Instrumento_seguridad.pdf` | `3e2009bac952ebf0d70f7b0b70c0f7032ac6e84f1066ae8eea0aa36fea826653` |

## C20 · Ruta real de Medicación · 30/11/2026

Comprobado en Netlify seguro con perfiles temporales DOCENTE y ESTUDIANTE: `/atenciones/A0015667` no contiene pestaña ni sección Medicación. La ruta real es `/pacientes/P003433` → **Medicación**, donde se comprobó la fila de **A0015667** con ambos perfiles. No se crea `15_atencion_medicacion.png` ni una entrada de captura atribuida a una pantalla inexistente. Evidencia de perfiles en `docs/capturas/c02/verificacion-medicacion.json`; capturas técnicas locales en `artifacts/c20/`. Las cuentas temporales se eliminaron con sus sesiones. Para el guion de Demo 1, cambiar «En la atención, abrir Medicación» por «En la historia del paciente P003433, abrir Medicación y localizar A0015667».

## C19 · Manual SQL v04 conforme · 30/11/2026

Se ejecutaron los 18 SELECT originales contra main con auditor_lectura, BEGIN READ ONLY y sslmode=verify-full (TLS y certificado autorizados). Comparación con las tablas Resultado esperado: **18/18 conformes**, incluidos los filtros de los pasos 6–12, 14 y 15. Informe en [REVISION_MANUALES_U2_v04.md](REVISION_MANUALES_U2_v04.md); evidencia en `revision-manuales-u2-v04-resultados.json`. No se publican valores calculados de 2024 ni se modifican originales.

## C21 · Acceso concurrente comprobado; suspensión pendiente · 30/11/2026

Host recomendado: **ep-shiny-salad-bege1wjf-pooler.c-9.us-east-2.aws.neon.tech**, puerto 5432, neondb, auditor_lectura, TLS verify-full. Clave existente por mensaje privado individual del aula; nunca en Git, foros, código M o capturas. Timeout persistente de **60 s** ya configurado y verificado, sin cambios de datos ni permisos de escritura. Prueba de 40 conexiones simultáneas: **40/40 conformes**; evidencia `c21-concurrencia.json`. Detalles de capacidad y límites en [CLASES_U2_CONEXION.md](CLASES_U2_CONEXION.md).

**Pendiente de C21:** no se garantiza ausencia de suspensión durante una clase futura. La revisión automática rechazó cambiar persistentemente la suspensión de main a indefinida (-1), por su impacto potencial en costos/disponibilidad y falta de autorización específica para ese cambio. No se aplicó. Se necesita autorización y definir la ventana de clase/restauración; el estado active observado no equivale a una garantía de disponibilidad.

## C17 · Segunda tanda: alcance v04 revisado, Desktop pendiente · 30/11/2026

Se renovó la búsqueda de PBIX/PBIP/PBIT en 08_Claude y el inventario de aplicaciones: no se localizó tablero del caso ni Power BI Desktop disponible. Se leyó el manual Power BI v04: fuentes Excel presentes; variante PostgreSQL sin anexar 2025; regla lógica de completa del paso 15 contrastada con SQL; alcance de conciliación histórico/completo revisado. **No se ejecutó Power Query, DAX ni un PBIX.** Informe [powerbi/C17_MANUAL_V04.md](powerbi/C17_MANUAL_V04.md). C17 sigue EN CURSO por falta del archivo y del motor, no se declara HECHO. No se modificaron los originales.

## Segunda tanda · Resultado y validación · 30/11/2026

| Pedido, en orden | Resultado | Commit |
|---|---|---|
| C18 | HECHO: G2/G3 actuales y Sesión 2 con G4/G5/G6; PDF exactos y hashes registrados | 5331123 |
| C20 | HECHO: ambos perfiles comprobados; Medicación está en la historia del paciente, no en la ficha de atención; ruta corregida | 4f7a2cc |
| C19 | HECHO: 18/18 SELECT originales v04 conformes; BEGIN READ ONLY y TLS verify-full; sin publicar respuestas reservadas | 129e4aa |
| C21 | EN CURSO: 40/40 clientes con pooling y timeout 60 s conformes; suspensión requiere autorización específica tras rechazo automático | bb1814a |
| C17 | EN CURSO: alcance del manual v04 revisado; falta PBIX del caso y Desktop para ejecutar las dos rutas | ea27b9c |

Validación de esta tanda: TypeScript aprobado; build seguro sin secretos ni escenarios LAB; integridad de las cinco copias de C18 confirmada entre originales, carpeta pública y build; prueba de Ayuda/Panel docente a 320/390/1600 px, sin desbordamiento, con descarga de G1–G6 y verificación SHA-256, aprobada en validación. C20 se comprobó en el sitio seguro publicado con DOCENTE y ESTUDIANTE temporales; cuentas y sesiones eliminadas. No se repitió la regresión completa de fases anteriores porque no se cambió la API ni sus permisos. Lab permanece pausado.

Para las clases: host pooled y entrega privada de contraseña descritos en CLASES_U2_CONEXION.md. No se aplicó el cambio de suspensión rechazado ni se modificaron datos históricos o permisos de escritura. Los resultados SQL y las verificaciones de disponibilidad no certifican la ejecución de Power BI Desktop.

## Publicación comprobada de la segunda tanda · 30/11/2026

Código `d41cece` publicado en Netlify: seguro `6b0df41635e82236b02bb4fe` y laboratorio `6b0df416d0ae95120effe344`, ambos ready. Verificación en producción aprobada: Ayuda/Panel docente a 320/390/1600 px; enlaces G1–G6 descargables, firma PDF y SHA-256 iguales a las copias públicas; sin desbordamiento. Lab devuelve 401 con Basic válido y permanece pausado. Evidencia local: `artifacts/verificacion-materiales.json` y `artifacts/segunda-tanda-despliegues.json`. C21 y C17 conservan los pendientes descritos; no se declara suspensión desactivada ni ejecución de Desktop.

## C21 · Autorización de diciembre y límite de cuenta · 10/12/2026

El docente autorizó mantener exclusivamente main activo todo diciembre de 2026 y restaurar la configuración al terminar el mes. Se programó la restauración para el 01/01/2027 a las 00:00 de Lima (automatización `e1d3e7a9-4ba9-4c8c-a8ea-b84fdf938307`), pero Neon rechazó aplicar suspend_timeout_seconds=-1: **HTTP 412, modifying the suspend interval is not permitted on this account**. Se confirmó que el endpoint conserva suspend_timeout_seconds=0 y se pausó la automatización porque no hay ajuste que restaurar. No se cambió el plan ni se activaron cargos. La autorización ya está concedida; el impedimento actual es la capacidad de la cuenta, no falta de permiso del docente.

## C25 · Guías Unidad II · 10/12/2026

Nueva sección Unidad II en Ayuda con G8/G9/G10/G11; copias exactas sin modificar originales.

| Original | Copia pública | SHA-256 |
|---|---|---|
| `PSMA01469_U2_S3_G8_Plan_y_matriz_de_pruebas.pdf` | `G8_Plan_y_matriz_de_pruebas.pdf` | `d07d434713c35ef12cbc6303f940b9c192bfd907c792dc575c67abc2f954b8b8` |
| `PSMA01469_U2_S3_G9_Consulta_comentada_y_papel_de_trabajo.pdf` | `G9_Consulta_comentada_y_papel_de_trabajo.pdf` | `289df0d5fa77b870c835b55b53fb61a927873b0368281825d6ee7bfb3034d9ee` |
| `PSMA01469_U2_S4_G10_Ficha_de_trazabilidad.pdf` | `G10_Ficha_de_trazabilidad.pdf` | `3d4ced0374518af649682a189b46817fe50a0581854f7a28058ca1f151a681a0` |
| `PSMA01469_U2_S4_G11_Verificar_lo_que_propone_la_IA.pdf` | `G11_Verificar_lo_que_propone_la_IA.pdf` | `034a2b50feafb4fd63d2d9c5af02bbc86035fe1f8e00633f781395e4fb6b21c0` |

## C22 · Opción B entregada · 10/12/2026

Repositorio privado independiente: https://github.com/Davsan82/PSMA01469_App_Auditoria_OpcionB (main, 2d19d0c). Demostración publicada y verificada HTTP 200: https://app-opcion-b-valle-andino.netlify.app (deploy 6b1ae7a0c51805d15cc4e534, ready).

ZIP para el aula: `08_Claude/11_Aplicacion_opcion_B/PSMA01469_App_OpcionB_v01.zip`, 17 archivos, SHA-256 `68b6c309598ceaca9cf45e87700fb730fec0d3f21ab6071ea8eaed8464b1f49a`. Sin Excel, credenciales ni carpeta docente. Doble clic en index.html; las bibliotecas están incluidas y las cargas quedan en el navegador. Para registrar la huella real de reglas.js el usuario selecciona ese archivo en el control de evidencia.

Aceptación: 22 casos, una falla sembrada por regla; corregir cada regla deja las otras cinco fallas; todas corregidas: 22/22. Control 2022: 93,84 / 87,04 / 95,86 / 75,26 %, U060 histórico 78 y completo 176. Conciliación de siete tablas con/sin incremento, duplicado rechazado, denominador cero Sin datos, evidencia JSON y CSV verificados. Sin publicar respuestas de indicadores 2024/2025.

Pruebas reales file:// sin conexión: Chrome for Testing 149.0.7827.55 (3.731 ms), Firefox 159.0 (6.666 ms), Edge 158.0.4370.61 (5.205 ms), histórico y cálculo <10 s en esta computadora. Cero HTTP y cero errores JS; anchuras 390, 1366 y 1920, sin desborde. Versiones concretas registradas: no se afirma una certificación para futuras versiones. Pruebas de terminal equivalentes a las del botón.

Clave y asignación quedan exclusivamente fuera del repositorio/ZIP/demo, en `11_Aplicacion_opcion_B/docente/CLAVE_DOCENTE.md` y `ASIGNACION.md`. No incorporarlas al aula. Capturas para Claude: `11_Aplicacion_opcion_B/capturas/capturas.json` y cinco PNG (panel, tarjetas 2022, excepciones R2 y pruebas antes/después de ajustar R2). Actualizar sesión 4, G11 y forma de acceso del trabajo aplicativo usando estas evidencias; no se editaron sus originales.

## C24 · Proyecto de referencia Power BI · 10/12/2026

Entregado `08_Claude/05_PowerBI/Modelos/ValleAndino.pbip` con TMDL, consultas Excel/PostgreSQL, siete relaciones, quince medidas, columnas de alertas y `completa` del paso 15. Cuatro páginas PBIR con tarjetas, filtros de excepciones y matriz. Sin credenciales, caché ni datos cargados. Instrucciones y huellas en LEEME.md y SHA256.json del mismo directorio.

Formato comprobado con el deserializador oficial TMDL de Microsoft 19.84.1 (10 tablas/7 relaciones/15 medidas) y 37 JSON contra esquemas oficiales. La ruta PostgreSQL no anexa Excel; la ruta Excel tiene incremento opcional una sola vez y detiene duplicados. No se ejecutó el motor M/DAX ni Desktop; la prueba funcional y el renderizado permanecen para C17. La plantilla de resultados está copiada junto al PBIP, sin declarar pruebas aprobadas. No se editaron los manuales.

## C23 · A1, A2 y A5 · 10/12/2026

Entregados los tres HTML autocontenidos en `08_Sesiones_sincronicas/Artefactos/`: A1_Detras_de_la_pantalla.html, A2_Tabla_a_FHIR.html y A5_Linea_de_tiempo_A0015667.html. No requieren servidor, fuentes externas ni red. Se conservaron paleta y estilo de A3/A4 con tipografías locales; A3/A4 y las guías no fueron modificados.

A1 permite explorar capas y recorrer ida/respuesta; A2 reproduce el JSON de G2, relaciona campos al enfocar/pasar el cursor y conserva las cuatro referencias; A5 conserva los tres eventos, IP/sesión exactas y plazos 32 min / 10 h. Distingue eventos de accesos de los campos validado/notificado/cierre, sin inventar eventos históricos adicionales. Incluye preguntas con retroalimentación.

Aceptación: nueve recorridos file:// offline (Chrome 149, Firefox 159, Edge 158); cero solicitudes HTTP y errores JS; teclado, controles y JSON comprobados; anchuras 390/1366/1920 sin desborde. Axe-core 4.10.3: cero violaciones detectadas WCAG A/AA en claro/oscuro; comprobación automatizada que no sustituye una evaluación humana integral. Capturas revisadas visualmente y resultados conservados para continuidad.

## C17 · Preparación final para el docente · 10/12/2026

HECHA la preparación de esta tanda: existe el PBIP de C24, con LEEME, inventario SHA-256 y RESULTADOS_DESKTOP_PLANTILLA.md junto al proyecto. Procedimiento actualizado en docs/powerbi/C17_MANUAL_V04.md. El docente dispone de dos rutas separadas (Excel con/sin incremento y PostgreSQL sin anexado), controles 2022, `completa` del paso 15 y conciliación por alcance.

**C17 global permanece EN CURSO: actualización y validación en Desktop NO EJECUTADAS.** No se rellenaron resultados observados con valores de referencia. No se encontró proceso ni ejecutable en las dos rutas estándar comprobadas. La falta anterior del archivo quedó resuelta; queda la comprobación humana del motor y sus visuales. No se modificaron los manuales.

### Evidencias versionadas de la tercera tanda

- `docs/verificaciones/`: aceptación de reglas, navegadores y accesibilidad de la opción B; estructura Power BI.
- `docs/capturas/opcion-b/` y `docs/capturas/artefactos-c23/`: capturas y manifiestos/resultados. Opción B: axe AA sin violaciones detectadas antes y después de cargar histórico/probar reglas (Chrome), además del recorrido offline en tres navegadores.
- `docs/artefactos/`: copias exactas de A1/A2/A5 y SHA256.json.
- `docs/powerbi/ValleAndino_PBIP_v01.zip`: copia completa sin datos del proyecto externo de C24; SHA-256 `7d78015ed9974492aaf8e6c56e8eb02824224e84ac176a5bf35eefc5e780ca32`. Incluye instrucciones y plantilla no ejecutada.

No se publican la clave docente, datos de alumnos ni respuestas de los indicadores reservados de 2024/2025. Los modelos sin datos y las vistas de 2022 no resuelven esos ejercicios por adelantado.

## Publicación y comprobación final · 10/12/2026

Entrega HCE subida a GitHub en `152f270`. Netlify seguro `6b1aeb760842ca8f64f61476`: ready. Verificación real con docente temporal aprobada: /ayuda y /docente a 320/390/1600 px, sin desborde; sección Unidad II visible; diez PDF G1–G6/G8–G11 descargables, firma PDF y SHA-256 iguales a las copias públicas. G8–G11 también coinciden byte por byte con los originales y el build. La cuenta y sus sesiones temporales se eliminaron al terminar. Lab continúa pausado y responde 401 con Basic válido. Evidencia: docs/verificaciones/materiales-netlify.json.

La opción B tiene repositorio independiente sincronizado en `2d19d0c`, demo ready y comprobación de carga real sin envíos; docs/verificaciones/opcion-b-publicacion.json. Ninguna prueba cambió el histórico ni permisos de escritura. Pendientes efectivos: C17 (ejecución Desktop por el docente) y C21 (capacidad de la cuenta Neon para desactivar suspensión; autorización de diciembre ya concedida).

## C26 · Segunda revisión de opción B · 10/12/2026

**HECHO.** Repositorio independiente main `51139b0`, reglas versión 1.0.1. ZIP del aula `11_Aplicacion_opcion_B/PSMA01469_App_OpcionB_v01.zip`, 17 archivos, SHA-256 `98ce6f6162d27b9feb8a33abe58c5f441c1375eb85e2bf196b806d5e3a1b3ef6`. Demo https://app-opcion-b-valle-andino.netlify.app, deploy `6b1afe3805ac7c21e47ae653` ready; carga y reglas comprobadas en producción, sin envíos de archivos ni acceso público a la carpeta docente.

R2/R4 tienen efectos observables en los ejercicios 2022–2023 y R5/R6 en las alertas históricas. La explicación de cada desviación, correcciones y valores antes/después está exclusivamente en la clave docente local, fuera de Git, ZIP y demo. Clave recodificada a UTF-8. Se conservan una falla por regla y 22 casos; 16/22 iniciales, 22/22 corregidos, cuatro controles 2022 y U060 78/176 conformes. Lectura/cálculo local: Chrome 4,10 s, Firefox 5,82 s, Edge 5,64 s; cero HTTP, errores JS y desbordes en 390/1366/1920. Axe AA sin violaciones detectadas.

**Claude: cambiaron las cinco capturas de opción B.** Sustituir las usadas en G11 y sesión 4 por `docs/capturas/opcion-b/`, con su manifiesto. Usar la versión 1.0.1 del ejercicio; no conservar las antiguas cifras sembradas de las tarjetas. Las guías originales G11 y sesión 4 no se editaron para este cambio. La captura 05 usa una ventana más alta para mostrar la tabla completa; dimensiones y procedencia constan en capturas.json.

G11 actual de Claude, con la sección de acceso del 10/12, copiada exactamente en `/ayuda`: original `PSMA01469_U2_S4_G11_Verificar_lo_que_propone_la_IA.pdf` → `G11_Verificar_lo_que_propone_la_IA.pdf`, SHA-256 **`2afeff50fc285058ad42c62eef5a6afb68ede6ea5a5a936d8ba4c816df25be5a`**. Este hash sustituye para la entrega vigente al de la tercera tanda; los registros anteriores se conservan como histórico.

Guía del trabajo aplicativo v03: acceso al ZIP/doble clic y demo, carga única del incremento, evidencia y huella real de reglas, y prompt de revisión limitado a reglas.js actualizados en los originales DOCX/PDF locales. PDF de 16 páginas exportado con Word y revisado visualmente. Se corrigió también la referencia rápida a Medicación: `/pacientes/P003433`. Los manuales SQL/Power BI v04 se mantienen sin modificar.

## C17 · Ejecución parcial y correcciones del modelo · 10/12/2026

Excel histórico e incremento ejecutados en Desktop 2.160.1233.0; controles 2022, U060 78/176, alertas horarias, integridad, siete relaciones y límites DAX conformes. Detalle observado en `docs/powerbi/RESULTADOS_DESKTOP_EXCEL.md`. PostgreSQL no validado: el formulario remoto no registró la contraseña y la actualización falló por falta de clave. Faltan la revisión visual de cuatro páginas y el PBIX final. **C17 sigue EN CURSO.**

Modelo de referencia actualizado sin datos ni credenciales, con fuentes separadas para privacidad, normalización horaria, fechas de alta/baja y segmentaciones sincronizadas definidas. ZIP PBIP vigente SHA-256 `5abaf3ea60ca5d6ad8636891dc1881d8e85f302670d0c5ba005275c93c25f25e`. La plantilla no se ha rellenado con valores esperados. No presentar la validación parcial como cierre global.

## C21 · Resultado del nuevo intento · 10/12/2026

La autorización cubre diciembre. Además del HTTP 412 histórico de Neon, la revisión automática rechazó este intento de `suspend_timeout_seconds=-1` porque es persistente y no tiene caducidad nativa; también rechazó el intento con restauración programada. No se aplicó el ajuste. Automatización de enero nuevamente pausada; no hay cambio que restaurar. No se cambiaron datos, permisos de escritura ni plan. C21 permanece EN CURSO.

## Verificación de publicación y acceso · 10/12/2026

Entrega 94f2a8e publicada: Netlify seguro 6b1b00f7abd74f78114b8635 y laboratorio 6b1b00f7a1f7c873044f45d4, ambos ready. Prueba real de /ayuda y /docente a 320/390/1600 px aprobada; diez PDF descargables y hashes conformes, incluida la G11 vigente. La cuenta y las sesiones docentes temporales se eliminaron. Lab sigue pausado, respuesta 401. Evidencia renovada: docs/verificaciones/materiales-netlify.json.

La cuenta auditor_lectura del archivo privado conecta correctamente a main mediante el host pooled, con BEGIN READ ONLY y TLS verify-full/certificado validado. Evidencia sin secretos: docs/verificaciones/acceso-lector-main.json. Esta prueba independiente confirma la vigencia de la cuenta; no acredita la autenticación en el formulario de Power BI Desktop, que sigue pendiente. El control remoto no consiguió registrar su campo protegido. No se usaron credenciales del propietario ni se alteraron datos de main.

C26 queda HECHO; C17 y C21 conservan únicamente los pendientes detallados en esta revisión. Claude debe renovar las imágenes de opción B que usa en G11 y sesión 4 con las cinco capturas nuevas; no debe incluir la clave docente en el paquete del alumno.

Revalidación de C26 solicitada el 10/12/2026: aceptación repetida conforme (22 casos, una falla inicial por regla, 22/22 corregidos, controles 2022 y U060 78/176); R2/R4 con efecto en 2022–2023 y R5/R6 en alertas históricas. ZIP de 17 archivos idéntico al código vigente, sin clave docente ni Excel; clave privada UTF-8 comprobada. G11 original y copia pública siguen siendo idénticas, SHA-256 2afeff50fc285058ad42c62eef5a6afb68ede6ea5a5a936d8ba4c816df25be5a. No se cambian nuevamente las reglas ni las cinco capturas, ya renovadas en C26. Encargo listo para Claude: [PROMPT_CLAUDE_C26.md](PROMPT_CLAUDE_C26.md), con sustitución editorial de imágenes, revisión de instrucciones y separación de los pendientes C17/C21. C26 permanece HECHO.
Demo de opción B comprobada nuevamente: carga del histórico, 16/22 iniciales, reglas publicadas idénticas al ZIP, cero envíos tras cargar y carpeta docente/Excel inaccesibles (404). G11 de Netlify HTTP 200 y huella exacta; evidencia en docs/verificaciones/c26-entrega-final.json.

Revisión docente de Power BI del 10/12/2026: [diseño, comprobación de Excel y estado de acceso a Neon](powerbi/REVISION_DOCENTE_DESKTOP.md). La revisión visual y la ruta Excel quedaron verificadas en esa revisión.

## C17 · PBIX final validado · 10/12/2026

Power BI Desktop actualizó el origen PostgreSQL de Neon main. El PBIX quedó guardado y se reabrió en una instancia nueva. El modelo reabierto conserva Fuente=PostgreSQL y los datos importados. Conciliación conforme: 26.000 atenciones y 78.000 accesos, controles de 2022 93,84 / 87,04 / 95,86 / 75,26 %, y U060 78 en el histórico / 176 con el incremento. Se usó la conexión PostgreSQL existente.

Archivo local: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix`. SHA-256: `997cf52c1ec20616f3e1f9388c874846e0e4fd2ab622757ea3fc661fc31429d0`. El archivo contiene el modelo importado y se conserva localmente.

## G11 editorial publicada en Ayuda · 10/12/2026

La revisión final de Claude de la guía G11 «Verificar lo que propone la IA» está disponible en [Ayuda](https://hce-valle-andino.netlify.app/ayuda), bajo Unidad II. Se copió el original `PSMA01469_U2_S4_G11_Verificar_lo_que_propone_la_IA.pdf` sin editarlo. La copia del repositorio, la del build y la [descarga de Netlify](https://hce-valle-andino.netlify.app/guias/G11_Verificar_lo_que_propone_la_IA.pdf) coinciden con el original. HTTP 200, PDF de 521.604 bytes y SHA-256 `54027604ec5f45bbf5a609fef0982c6ea4902bcae89744cb45c70d3a525bcfc5`.

Commit del PDF `c529948`. Despliegue de producción `6b1b13c3bd4106010afd3867`. Esta huella reemplaza a la de la copia anterior para la entrega vigente de C26.

## C17 · Ajustes del cotejo editorial aplicados · 10/12/2026

PBIX local corregido y reabierto con Año = 2022 y Servicio sin selección en las cuatro páginas. Controles de 2022 conformes. Se ampliaron los subtítulos, se incorporaron las dos matrices del paso 18 con medidas en filas y sin columnas de totales, y la tarjeta «Accesos tras la baja» devuelve 0. La huella de la versión vigente está en [REVISION_DOCENTE_DESKTOP.md](powerbi/REVISION_DOCENTE_DESKTOP.md). Queda renovar las cuatro capturas de `05_PowerBI/capturas_2022/`.

C21 continúa abierto. Neon rechazó el cambio de suspensión con HTTP 412 por una restricción de la cuenta.

## Cierre editorial de C14/C15 y capturas C17 · 10/12/2026

Claude completó el cotejo de manuales, guías y guiones y renovó las cuatro capturas de Power BI. Este cierre editorial se registra aparte del cierre del aplicativo. Los SHA-256 de las capturas vigentes están en [la revisión de Power BI](powerbi/REVISION_DOCENTE_DESKTOP.md).

## Ayuda · Copias del despliegue comprobadas · 10/12/2026

Los diez PDF de `dist/guias` coinciden por nombre y SHA-256 con `web/public/guias`. Se verificó también la coincidencia con los originales de Claude para G1–G6 y G11. La entrega vigente no requiere publicar guías.

## C21 · Siguiente paso para la suspensión de Neon · 10/12/2026

C21 sigue abierto por HTTP 412 al cambiar la suspensión de `main`. El propietario del proyecto u organización de Neon debe revisar en la consola el plan y la restricción que aplica a ese cómputo y, si el motivo no figura allí, consultar a soporte de Neon con el código 412. Si resolverlo exige cambiar de plan o asumir un costo, el titular de la facturación debe autorizarlo antes. Tras habilitar el ajuste, queda verificar su aplicación y restauración dentro de la ventana autorizada.

## Acceso docente del laboratorio · 13/12/2026

La puerta Basic provocaba un diálogo nativo en Chrome. Se incorporó un formulario web con sesión firmada y validación de la puerta también en la API. El despliegue alojado exige cero escenarios y conserva la rama Neon del laboratorio.
