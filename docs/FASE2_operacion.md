# Operación de la fase 2

## Aplicación

Destino: https://hce-valle-andino.netlify.app. React + Vite + TypeScript en `web/`, ocho Netlify Functions en `netlify/functions/` y lógica compartida en `server/`. La aplicación utiliza exclusivamente el rol PostgreSQL `hce_app`. No ejecuta migraciones al arrancar ni utiliza la conexión propietaria.

Rutas: `/ingreso`, `/inicio`, `/admision`, `/pacientes/:id`, `/atenciones/:id`, `/laboratorio`, `/bitacora`, `/fhir`, `/ayuda`. La contraseña inicial debe cambiarse antes de consultar datos; las cuentas se entregan desde el CSV privado de la fase 1.

## Configuración de Netlify

El repositorio ya está conectado al sitio. `netlify.toml` define `npm run build`, publicación de `dist/`, funciones empaquetadas con esbuild, Node.js 22 y redirección de rutas de la SPA.

Variables necesarias en la configuración del sitio (nunca en Git):

- `DATABASE_URL`: conexión pooled con rol `hce_app`.
- `SESSION_SECRET`: valor aleatorio de al menos 32 caracteres para la referencia HMAC de sesión.
- `DATASET_ID`: `LAB_COHORTE_2026_1`.
- `APP_ORIGIN`: `https://hce-valle-andino.netlify.app`.

El plan actual exige todos los ámbitos de variables; Netlify rechazó la restricción exclusiva a Functions. Se configuraron mediante la API con todos los ámbitos disponibles, sin cambiar el plan. Vite no expone variables sin prefijo VITE_; las credenciales no se importan en el cliente y el bundle se comprueba expresamente.

Para IP de origen en producción se usa la cabecera de Netlify `x-nf-client-connection-ip`. La presencia de `SITE_ID`, disponible en Functions, distingue producción del adaptador local. La referencia de sesión de la bitácora es una huella corta; nunca contiene el token de cookie.

## Pruebas de aceptación

1. `npm ci` y `npm run typecheck`.
2. Configurar `VALIDATION_DATABASE_URL`, `APP_DB_PASSWORD` y `TEST_CUENTAS_CSV` (ruta externa). `npx tsx scripts/validacion-fase2.ts` prepara únicamente la rama aislada y restablece las cuentas usadas por las pruebas.
3. Definir `DB_TARGET=validacion` y ejecutar `npm test` para regresión de fase 1 y política de fase 2.
4. Ejecutar `npm run test:e2e`. Playwright inicia el servidor si no existe; para una sesión de pruebas y capturas en Windows se puede iniciar antes `npx tsx scripts/dev-validacion.ts` y luego reutilizarlo.
5. Si falta Chromium, `npx playwright install chromium`. También se admite `PLAYWRIGHT_EXECUTABLE_PATH` para un navegador ya instalado. No se guardan trazas, videos ni capturas de fallos que pudieran contener contraseñas.
6. `npm run build` y `npx tsx scripts/comprobar-bundle.ts` verifican el cliente de producción.

Las pruebas de navegador usan HTTP real con el mismo manejador de las Functions y PostgreSQL real bajo el rol de aplicación. La conexión de migraciones se utiliza únicamente en las comprobaciones de evidencia y en la preparación de la rama de pruebas. No se restablecen contraseñas de las cuentas del sitio publicado.

## Capturas C02

Con el servidor de validación iniciado, `npm run capturas` genera nueve PNG a 1600×900 y escala 2 (3200×1800 píxeles), en `artifacts/capturas/AAAAMMDD/` según la fecha de Lima. Nombres fijos: ingreso, panel, búsqueda P003433, atención A0015667, laboratorio crítico, bitácora A0015667, FHIR R0007171, denegación U051 y rechazo U060.

Para capturar otro sitio, definir `CAPTURAS_BASE_URL` y `CAPTURAS_CUENTAS_CSV`. Se requiere haber completado el cambio inicial de contraseña de las cuentas que se usarán. El script no cambia claves ni publica imágenes en Git. Las pantallas adicionales de fase 3 siguen pendientes.

## Guías del docente

`/ayuda` enlaza copias sin cambios de G2 y G3, elaboradas fuera del aplicativo. G1 no se encontró y no se redactó otra guía, por indicación expresa del docente. La ayuda indica que está pendiente de publicación. El material fuente se mantiene a cargo de Claude/docente.

## Límites de esta fase

No incluye exportación CSV, pantalla de farmacia u hospitalización, subida a Blobs, administración de cuentas, cambio de perfil docente, modo presentación ni laboratorio de debilidades. La vista FHIR es didáctica y no constituye un servidor FHIR conforme. Las pruebas validan la estructura de cuatro recursos contra el esquema oficial R4.
