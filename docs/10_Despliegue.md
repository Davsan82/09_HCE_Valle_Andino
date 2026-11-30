# 10 · Despliegue

## Requisitos

- Cuenta gratuita de Neon (proyecto `psma01469-hce`, región AWS São Paulo).
- Cuenta gratuita de Netlify conectada al repositorio de GitHub.
- Node 20 y `psql` para la carga inicial.

## Variables de entorno

| Variable | Dónde | Descripción |
|---|---|---|
| `DATABASE_URL` | Funciones | Conexión con el rol `hce_app` (con `sslmode=require`) |
| `APP_BUILD` | Build | `seguro` o `laboratorio` |
| `LAB_ESCENARIOS` | Build de laboratorio | Lista de escenarios activos |
| `LAB_BASIC_AUTH` | Edge Function del laboratorio | `usuario:clave` del acceso docente |
| `SESSION_SECRET` | Funciones | Para firmar identificadores de sesión |
| `DATASET_ID` | Funciones | `LAB_COHORTE_2026_1` |
| `BLOBS_STORE` | Funciones | Nombre del almacén de documentos |
| `CUENTAS_CSV_SALIDA` | Script local | Ruta fuera del repo para el CSV de cuentas |

`.env.example` lista todas sin valores.

## Pasos

1. Crear el proyecto en Neon y la base `hce`. Crear los roles de `003_roles.sql` con contraseñas propias.
2. Cargar el histórico desde `db/ipress_sim/` con el rol propietario (comandos en `db/ipress_sim/LEEME_PostgreSQL.md`).
3. Ejecutar `db/migrations/001` a `005`.
4. Ejecutar `db/seed/` y `scripts/crear-cuentas.ts`.
5. Crear en Netlify el sitio seguro (`APP_BUILD=seguro`) y desplegar.
6. Crear la rama `lab` en Neon y el sitio de laboratorio (`APP_BUILD=laboratorio`). Mantenerlo pausado fuera de las sesiones.
7. Ejecutar las pruebas de aceptación contra ambos sitios.

## Operación del curso

- Antes de la S1: comprobar CU01 a CU05.
- Antes de la S2: `scripts/reiniciar-lab.ts`, comprobar L01, L02, L03 y L06.
- Al cerrar el curso: exportar la bitácora con hash, eliminar cuentas EST y pausar el laboratorio.
