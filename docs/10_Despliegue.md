# 10 · Despliegue

## Requisitos

- Proyecto Neon existente `mute-dew-45186297`, base `neondb`, región AWS us-east-2, PostgreSQL 18.7. No crear una segunda base.
- Sitio Netlify existente: https://hce-valle-andino.netlify.app, conectado a https://github.com/Davsan82/09_HCE_Valle_Andino.
- Node.js 22 para build y Functions. El cargador TypeScript de fase 1 permite cargar el histórico sin `psql`.

## Variables de entorno

| Variable | Dónde | Descripción |
|---|---|---|
| `DATABASE_URL` | Funciones | Conexión con el rol `hce_app` (con `sslmode=require`) |
| `APP_BUILD` | Build | `seguro` o `laboratorio` |
| `LAB_ESCENARIOS` | Build de laboratorio | Lista de escenarios activos |
| `LAB_BASIC_USER`, `LAB_BASIC_PASSWORD` | Edge y Functions del laboratorio | Credenciales exclusivas del docente |
| `LAB_ENABLED` | Edge y Functions del laboratorio | `false` cierra el acceso incluso con credenciales correctas |
| `LAB_DATABASE_HOST`, `LAB_SITE_ID` | Build del laboratorio | Destinos exclusivos fijados en el artefacto |
| `SESSION_SECRET` | Funciones | Para firmar identificadores de sesión |
| `APP_ORIGIN` | Funciones | `https://hce-valle-andino.netlify.app`; valida el origen de las escrituras |
| `DATASET_ID` | Funciones | `LAB_COHORTE_2026_1` |
| `BLOBS_STORE` | Funciones | Nombre del almacén de documentos |
| `CUENTAS_CSV_SALIDA` | Script local | Ruta fuera del repo para el CSV de cuentas |

`.env.example` lista todas sin valores.

## Pasos

1. Usar el proyecto Neon y la base `neondb` indicados arriba. Los roles de `003_roles.sql` ya están creados.
2. Cargar el histórico desde `db/ipress_sim/` con el rol propietario (comandos en `db/ipress_sim/LEEME_PostgreSQL.md`).
3. Ejecutar `npm run db:migrate` para aplicar las migraciones `001` a `009` mediante conexión directa de propietario (`MIGRATION_DATABASE_URL`). La aplicación usa otro rol: `hce_app`. En una instalación existente de fase 4, `npm run db:auditor` aplica únicamente `009` y comprueba el acceso `auditor_lectura`; ver `FASE5_operacion.md`.
4. Ejecutar `db/seed/` y `scripts/crear-cuentas.ts`.
5. En el sitio Netlify existente, configurar las variables mediante UI/API y desplegar desde `main`. `netlify.toml` fija `npm run build`, publicación `dist/`, Functions generadas en `.generated/functions/` desde `netlify/functions/` y build seguro. El plan actual usa todos los ámbitos para las variables; estas no se incorporan al navegador.
6. Crear la rama `lab` en Neon y el sitio de laboratorio (`APP_BUILD=laboratorio`). Mantenerlo pausado fuera de las sesiones.
7. Ejecutar las pruebas de aceptación contra ambos sitios.

El sitio docente usa `lab/netlify.toml`, publica `dist-lab/` y ejecuta la Edge Function generada en `.generated/edge/`. La rama `lab` tiene identificador `br-aged-tree-bevoxryo`. Procedimiento de reinicio, verificación y cierre en `LAB_operacion.md`. Procedimiento seguro, pruebas y capturas en `FASE2_operacion.md` y `FASE3_operacion.md`.

## Operación del curso

- Antes de la S1: comprobar CU01 a CU05.
- Antes de la S2: `scripts/reiniciar-lab.ts`, comprobar L01, L02, L03 y L06.
- Al cerrar el curso: exportar la bitácora con hash, eliminar cuentas EST y pausar el laboratorio.
