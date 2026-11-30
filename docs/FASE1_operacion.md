# Operación de la fase 1

## Destinos

- Repositorio: https://github.com/Davsan82/09_HCE_Valle_Andino
- Proyecto Neon: `mute-dew-45186297`, base `neondb`, región `aws-us-east-2`, PostgreSQL 18.7.
- Rama de destino: `br-bold-boat-berx80bn`.
- Rama de validación: `fase-1-validacion` (`br-tiny-grass-be9tu9ic`). Es una copia de trabajo para pruebas, no el laboratorio de la fase 4.

## Preparación

Requiere Node.js 22 o superior y acceso directo a PostgreSQL. No requiere psql: el cargador interpreta las órdenes `\\copy` de los SQL originales con COPY streaming, conserva las tablas temporales y las comprobaciones de conflictos. No modifica los CSV.

1. Ejecutar `npm ci`.
2. Copiar `.env.example` a `.env` y completar `MIGRATION_DATABASE_URL` con el rol propietario y el host directo, sin `-pooler`.
3. Definir `CUENTAS_CSV_SALIDA` como ruta absoluta fuera del repositorio para un archivo nuevo. El generador nunca sobrescribe un CSV existente.
4. Ejecutar `npm run db:inspect`, `npm run db:setup`, `npm run typecheck` y `npm test`.
5. Ejecutar `npx tsx scripts/configurar-accesos.ts` para generar contraseñas de los roles `hce_app` y `auditor_lectura`, probar conexiones reales y guardar las conexiones en `.env`. No usar la conexión propietaria en la aplicación.

Para validar en una rama independiente, completar `VALIDATION_DATABASE_URL` y definir `DB_TARGET=validacion` antes de los mismos comandos. Usar otro CSV de cuentas. Las pruebas no se omiten si falta conexión: fallan explícitamente.

## Qué se genera

- Histórico: siete tablas y cuatro vistas en `ipress_sim`.
- Operación: perfiles, cuentas, sesiones, catálogos, notas, prescripciones, hospitalizaciones, notificaciones y documentos en `hce_app`.
- Auditoría: tabla de eventos y tres vistas en `hce_audit`.
- Roles: `hce_owner` sin inicio de sesión, propietario de los objetos; `hce_app` con lectura del histórico, operación sin DELETE y solo INSERT en la tabla de eventos; `auditor_lectura` con acceso de lectura al histórico y las vistas.
- 101 cuentas: U001–U060, DOC01 y EST01–EST40. Las contraseñas son aleatorias, bcrypt con coste 12 y cambio obligatorio. U060 queda inactiva y conserva su baja.
- 8.500 perfiles, 1.020 con alergias; P003433 sin alergias.
- Prescripciones para exactamente 30 % de las atenciones 2024–2025, entre una y tres por atención; 80 % dispensadas, redondeado al entero más próximo.
- 120 hospitalizaciones, ocho activas al corte del caso (31/01/2026), sin camas en odontología.
- 20 informes PDF en `artifacts/documentos/`, incluidos sus metadatos y hashes SHA-256. Esta carpeta está excluida de Git y se regenera con `npm run db:seed`.

Los documentos todavía no se publican en Netlify Blobs: su almacenamiento remoto y sus pantallas corresponden a la fase 3. No existe todavía interfaz, autenticación web ni API clínica.

## Credenciales locales

En esta instalación los CSV se entregan en la carpeta hermana `../.hce-private/` (`cuentas-destino.csv` y `cuentas-validacion.csv`). No subir esa carpeta ni `.env` a GitHub. La conexión propietaria, las contraseñas y las claves de cuenta nunca se imprimen en los informes de pruebas.

Las pruebas usan transacciones con ROLLBACK para probar permisos y no dejan notas ni eventos de prueba persistentes. Repiten las migraciones dos veces y comparan huellas del contenido antes y después; también repiten la carga y la semilla.
