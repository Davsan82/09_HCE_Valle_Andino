# Carga en PostgreSQL

Destino previsto: **PostgreSQL 14 o posterior**, base docente existente, usuario con permiso CREATE en ella. No se crea servidor ni se requiere Neon. No se suministran credenciales ni se conectó este paquete a una base del usuario. El esquema `ipress_sim` debe reservarse para el caso; evitar una base de producción. Los scripts no contienen DROP ni TRUNCATE.

Desde PowerShell, situarse en esta carpeta y ejecutar con `psql` instalado. Reemplazar `BASE_DOCENTE` por un nombre o usar una conexión configurada por el administrador. No guardar contraseñas en estos archivos.

```powershell
psql -X -v ON_ERROR_STOP=1 -d BASE_DOCENTE -f 01_esquema.sql
psql -X -v ON_ERROR_STOP=1 -d BASE_DOCENTE -f 02_cargar_Base_2022_2024.sql
psql -X -v ON_ERROR_STOP=1 -d BASE_DOCENTE -f 04_vistas.sql
psql -X -v ON_ERROR_STOP=1 -d BASE_DOCENTE -c "SELECT * FROM ipress_sim.v_indicadores_anuales ORDER BY anio;"
# En el segundo momento del curso:
psql -X -v ON_ERROR_STOP=1 -d BASE_DOCENTE -f 03_cargar_Incremento_2025.sql
psql -X -v ON_ERROR_STOP=1 -d BASE_DOCENTE -c "SELECT * FROM ipress_sim.v_indicadores_anuales ORDER BY anio;"
```

Los comandos `\copy` leen rutas relativas al **directorio de trabajo de psql**: ejecutar desde esta carpeta PostgreSQL, donde está `csv`. CSV UTF-8 con encabezado y campos vacíos como NULL. Timestamps sin zona expresan hora de Lima. No aplicar una conversión UTC automática al importar los mismos CSV por otra herramienta.

Cada lote carga tablas temporales dentro de una transacción y luego inserta en orden de dependencias. Si se repite el mismo lote, las claves ya cargadas se omiten. Si una clave existente tiene contenido distinto, el lote falla y se revierte: no se sobrescribe evidencia. Las claves primarias impiden duplicados y las FK impiden huérfanos. El incremento depende del lote base. No es un mecanismo genérico de sincronización ni procesa actualizaciones, borrados o tablas de un esquema ajeno.

Validaciones mínimas después de ambos lotes:

```sql
SELECT count(*) FROM ipress_sim.atenciones; -- 26000
SELECT count(*) FROM ipress_sim.accesos; -- 78000
SELECT count(*) FROM ipress_sim.resultados; -- 11770
SELECT count(*) FROM ipress_sim.pacientes; -- 8500
SELECT * FROM ipress_sim.v_indicadores_anuales ORDER BY anio;
```

Repetir las dos cargas no debe cambiar estos conteos. No ejecutar las cargas en paralelo. `CREATE TABLE IF NOT EXISTS` no migra estructuras previas incompatibles: si ya existe otro ejercicio con las mismas tablas, usar otra base o adaptar conscientemente el esquema.

Las vistas `v_atenciones`, `v_accesos` y `v_resultados` conservan el grano de cada hecho y añaden banderas; `v_indicadores_anuales` agrega cada tabla por separado antes de combinar. Esto evita multiplicar filas. Power BI puede conectarse a las tablas fuente para aprender el modelado o usar las vistas como contraste; no sumar indicadores ya agregados sin recomputar sus denominadores.

**Verificación realizada:** generación determinista, claves, referencias, disjunción de lotes y recuentos contrastados localmente. La prueba de ejecución real de estos scripts con `psql` debe completarse cuando se disponga del servidor docente; no se afirma una carga en un servidor inexistente.
