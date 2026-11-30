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

## Decisiones de la fase 2 · 29/11/2026

- G1 no está entre los materiales disponibles. El docente indicó expresamente que las guías las elabora Claude y que Codex se encargue del aplicativo. No se redacta una guía alternativa: `/ayuda` muestra G1 pendiente y enlaza los PDF originales G2/G3 sin cambios. C04 queda con esta dependencia externa documentada.
- La selección de ámbitos exclusivos para Functions requiere un plan superior de Netlify. Se mantienen el plan y las variables cifradas del sitio, con los ámbitos predeterminados completos; el cliente solo incorpora código de `web/`, sin importaciones de secretos ni prefijos VITE_ para ellos.
- La prueba de esquema oficial R4 conserva el archivo original; al cargarlo en AJV se cambia únicamente el metadato raíz heredado `id` por `$id`, sin modificar las definiciones ni sus restricciones.
- Se exige cambio inicial de contraseña mediante la API y la interfaz. Las pruebas restablecen cuentas únicamente en la rama aislada; no cambian contraseñas del docente ni de estudiantes en la base de destino.
- Para capturas y pruebas de los tres eventos históricos se usa el filtro de origen HISTORICO_2022_2025, de modo que los eventos recientes no los desplacen a otra página de la bitácora.

## Decisiones de fase 3 · 30/11/2026

- La exportación entrega CSV y SHA-256 dentro de un ZIP único para conservar el mismo conjunto de bytes en ambos archivos. Las filas obedecen a los mismos filtros y permisos de la consulta de bitácora.
- Las dispensaciones de clase se guardan como operaciones de cohorte separadas de las prescripciones de semilla. El reinicio retira operaciones de pantalla mediante marcas de reinicio, sin DELETE ni pérdida de evidencia.
- La demostración de perfiles usa sesiones con `docente_id`, rotación de cookie y vencimiento absoluto heredado. No cambia roles ni contraseñas de las cuentas del caso.
- La descarga usa una URL de la aplicación firmada y ligada a sesión, con PDF servido desde Netlify Blobs privado; no se expone una URL pública del almacén ni se permite elegir blob_key.
- Pedido adicional del usuario: crear su cuenta como SUPERADMINISTRADOR y preparar los nueve alumnos del Excel. Se usa CORREO 2, con excepción explícitamente autorizada de CORREO 1 para el alumno sin CORREO 2. El Markdown de claves queda en la carpeta privada hermana para el docente y Claude, fuera de GitHub.
# Decisiones de fase 4

- El laboratorio se restaura en su rama existente desde main, conservando el endpoint; evita cambiar cadenas de conexión en cada sesión. Después de comparar estructura e histórico, se aplica una capa de anonimización de las identidades reales del curso y claves distintas. La copia operativa resultante difiere intencionalmente de main para no exponer credenciales o identidades reales.
- Prevalece el aislamiento de `docs/08`: no se agrega enlace al laboratorio en el panel docente ni en la ayuda pública. El acceso se entrega por archivo privado.
- La puerta se verifica tanto en Edge como dentro de Functions. No se habilita Blobs ni descarga documental en laboratorio.

## Cierre de dependencia G1 · 30/11/2026

Claude entregó G1; se copió sin cambios a la carpeta pública y se enlazó desde Ayuda junto a G2/G3. C04 y C12 cerrados. Los avisos de dependencia de las fases anteriores son antecedentes, no pendientes actuales. Los informes C14/C15 proponen correcciones de materiales para Claude, sin modificar sus originales.
