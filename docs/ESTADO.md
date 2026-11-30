# Estado del proyecto

| Fase | Estado | Fecha | Notas |
|---|---|---|---|
| 0 | Completada | 29/11/2026 | Especificación y pedidos C01–C06 disponibles. |
| 1 | Completada y verificada en Neon | 29/11/2026 | Cinco migraciones, histórico, roles, semilla y 14 pruebas de aceptación aprobadas en validación y destino. |
| 2 | Pendiente | | |
| 3 | Pendiente | | |
| 4 | Pendiente | | |
| 5 | Pendiente | | |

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
| U060 y 78 accesos posteriores a baja en atenciones 2022–2024 | Conforme, 01/07–15/12/2024 |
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
- Las vistas y el rol lector son infraestructura inicial; la fase 5 no se da por terminada.
- La fase 2 está pendiente: interfaz, autenticación web, API con autorización y bitácora, FHIR y pedidos C01, C02, C04, C05 y C06.
- Los PDF se generan localmente; su subida a Netlify Blobs, farmacia y hospitalización en pantalla, panel docente y C03 corresponden a fase 3.
- No se desplegaron sitios Netlify ni escenarios de seguridad. No se implementaron fases 2–5.
