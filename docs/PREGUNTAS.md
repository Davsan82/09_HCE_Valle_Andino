# Preguntas abiertas

Codex anota aquí lo que no esté claro en la especificación y la decisión provisional que tomó.

## Decisiones de la fase 1 · 29/11/2026

- Destino confirmado por el usuario: base `neondb`, región `aws-us-east-2`; reemplaza la propuesta inicial de `hce` en São Paulo. La instancia existente ejecuta PostgreSQL 18.7 y se conserva.
- Se utiliza Node.js 22 o superior para las herramientas de desarrollo (ejecución verificada con 24.22.1). Actualizar la selección de runtime de Functions cuando se implemente la fase 2; no se desplegaron funciones Node 20.
- `hce_owner` es un rol propietario sin LOGIN, accesible al propietario de Neon para migraciones. Los roles de aplicación y auditoría no reciben membresía en él.
- La bitácora admite actores anónimos y eventos de acceso fallido sin referencias clínicas, por lo que actor_id no lleva una FK a cuentas. La validación contextual de eventos será responsabilidad de la API de fase 2.
- Para notas y prescripciones se mantienen referencias a cuentas; las cuentas se cargan antes de la semilla. Los datos de prueba llevan `DEMO_SEMILLA`.
- La semilla fija el corte del caso en 31/01/2026 y genera ocho hospitalizaciones activas a esa fecha, sin depender del reloj de ejecución.
- Los informes se generan localmente con hash y clave de almacenamiento prevista; la subida a Netlify Blobs queda para fase 3.
- Se crean las vistas y el rol lector como infraestructura prevista por las migraciones 003–004. Los flujos de conexión de estudiantes y Power BI de fase 5 siguen pendientes.
