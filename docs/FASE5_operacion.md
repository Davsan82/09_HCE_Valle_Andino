# Operación técnica · auditoría SQL y Power BI

La fase 5 habilita CU10 usando la conexión PostgreSQL del rol `auditor_lectura`. Es independiente de las cuentas de ingreso a la HCE. No introduce una pantalla ni un servicio público de SQL.

## Acceso y objetos publicados

El archivo `../.hce-private/Auditoria_SQL_PowerBI_acceso.md` contiene servidor, puerto, base, usuario, contraseña y URI con TLS. Está fuera de Git y de Netlify. Se reutiliza la clave existente de `AUDITOR_DB_PASSWORD`; el aprovisionamiento no cambia la contraseña de `hce_app` ni las de las cuentas del curso.

El auditor puede leer las siete tablas y cuatro vistas de `ipress_sim`, y estas vistas de `hce_audit`:

| Vista | Uso |
|---|---|
| `v_eventos` | Eventos del aplicativo con nombre mostrado del actor y contexto técnico de la solicitud. |
| `v_bitacora_unificada` | Histórico y aplicativo, en 16 columnas estables; conservar `origen`, `dataset_id` y `entorno` al analizar. |
| `v_cuentas_cesadas_con_actividad` | Solo eventos exitosos posteriores al día de baja, interpretado en Lima y según el padrón de su origen. |
| `v_contexto_docente` | Relación de evento con el docente responsable de una sesión de demostración. |

No puede consultar cuentas, hashes, correos, sesiones, notas ni la tabla base de eventos. Las vistas no publican credenciales ni tokens de sesión del aplicativo. Tiene transacciones de solo lectura por defecto, tiempo máximo de consulta de 60 segundos y zona `America/Lima`; las ACL niegan escrituras incluso si solicita una transacción de lectura/escritura. No se conceden permisos de creación en los esquemas.

Las lecturas directas por SQL o Power BI no pasan por la API y no generan eventos HCE de navegación. No deben contarse como visitas registradas por el aplicativo.

## Aprovisionamiento y verificación

Con las variables privadas del proyecto ya configuradas, en PowerShell:

```powershell
$env:DB_TARGET='validacion'
npm run db:auditor
npm run test:fase5
npm run audit:verify

$env:DB_TARGET='destino'
npm run db:auditor
npm run audit:verify
```

`db:auditor` aplica solamente `009_auditoria_sql_powerbi.sql` sobre la base existente, sin la revocación temporal de permisos de aplicación que produciría repetir migraciones antiguas en producción. Para una instalación completa, `db:migrate` sigue aplicando todas las migraciones. La migración es repetible; el rol recibe SELECT explícito sobre las vistas de auditoría existentes, sin conceder SELECT general sobre futuras tablas de `hce_audit`.

Los tests seleccionan siempre la rama de validación mediante `tests/setup.ts`. El auditor de validación usa otra contraseña, guardada fuera de Git. Los cambios temporales de fechas de baja y eventos de las pruebas se revierten con ROLLBACK. Los informes quedan en `artifacts/aceptacion-fase5.json`, `artifacts/aceptacion-fase5-regresion.json` y `artifacts/verificacion-auditoria-destino.json`.

## Consultas y semántica temporal

`db/auditoria/` contiene tres consultas parametrizadas para un cliente PostgreSQL con parámetros enlazados:

| Archivo | Parámetros |
|---|---|
| `01_bitacora_filtrada.sql` | Desde incluido, hasta excluido, actor opcional (`null` para todos). |
| `02_actividad_posterior_baja.sql` | Actor opcional. Distingue la fecha del acceso de la fecha de la atención. |
| `03_indicadores_diarios.sql` | Desde incluido y hasta excluido; agrupa por fecha de Lima, origen y entorno. |

Usar límites con zona explícita, por ejemplo `2024-01-01T00:00:00-05:00`. Los parámetros `$1`–`$3` deben enlazarse desde el cliente; no se concatenan entradas. Para una consulta directa de comprobación, ejecutar:

```sql
SELECT count(*) AS accesos_en_atenciones_2022_2024
FROM hce_audit.v_cuentas_cesadas_con_actividad b
JOIN ipress_sim.atenciones a USING (atencion_id)
WHERE b.actor = 'U060'
  AND b.origen = 'HISTORICO_2022_2025'
  AND a.inicio < DATE '2025-01-01';
```

El resultado de esta consulta filtrada es 78 (atenciones de 2022–2024). Sin ese filtro de inicio, el histórico completo, incluido 2025, tiene 176 accesos exitosos posteriores a la baja de U060. La baja histórica de U060 se obtiene de `ipress_sim.usuarios`, aunque después se edite la cuenta del aplicativo. Los eventos de la HCE se evalúan con la baja de `hce_app.cuenta`. Se mantiene el criterio documentado de día posterior a la baja, no hora de edición de la cuenta. Los tres eventos de U027 en A0015667 conservan sus identificadores, IP y sesión.

## Integración con Power BI

En Power BI Desktop, seleccionar **Obtener datos → Base de datos PostgreSQL**. Introducir el servidor directo y la base del archivo privado, usar autenticación de base de datos con `auditor_lectura` y conexión cifrada. Elegir **Importar** para la preparación de clase y seleccionar las vistas en el navegador. El conector también ofrece DirectQuery; los requisitos de publicación y actualización dependen de la instalación del servicio. Referencia: [conector PostgreSQL de Microsoft](https://learn.microsoft.com/en-us/power-query/connectors/postgresql).

`powerbi/Bitacora.m` proporciona una función para el Editor avanzado. Guardarla como `Bitacora`, invocarla con servidor, base y dos límites `datetimezone`, por ejemplo `#datetimezone(2024,1,1,0,0,0,-5,0)` y `#datetimezone(2025,1,1,0,0,0,-5,0)`. Las credenciales se almacenan en la configuración del origen de datos, nunca en el código M. La función selecciona las mismas 16 columnas de la vista y filtra el rango antes de cargar datos. Contrato del conector: [PostgreSQL.Database](https://learn.microsoft.com/en-us/powerquery-m/postgresql-database).

Se verificaron autenticación, TLS, permisos, vistas y consultas mediante conexiones PostgreSQL reales. El archivo M se entrega como plantilla de integración; no se ha ejecutado Power BI Desktop ni se entrega un PBIX o un informe publicado en Power BI Service. La publicación web de la HCE no necesita credenciales de auditoría en Netlify. El laboratorio permanece pausado y no se reinicia para esta fase.
