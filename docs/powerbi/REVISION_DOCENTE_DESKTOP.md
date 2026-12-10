# Revisión docente de Power BI · 10/12/2026

Se prepararon dos proyectos locales independientes de la referencia original:

- Excel con datos cargados: `08_Claude/05_PowerBI/ValleAndino_Docente/ValleAndino_Docente.pbip`.
- PostgreSQL: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Neon.pbip`. Origen directo de Neon main, base neondb, sin anexado de Excel.

En Desktop se abrieron las cuatro páginas con el diseño nuevo: jerarquía editorial, tarjetas con contraste y recuento exacto, segmentaciones rotuladas y títulos para las tablas y la matriz. Tras detectar un subtítulo recortado, se dejó un encabezado de una línea en ambos proyectos. Esta última corrección se carga al reabrir los archivos.

La ruta Excel actualizó datos en Desktop, mostró los cuatro controles de 2022 (93,84 / 87,04 / 95,86 / 75,26 %) y mantuvo el filtro de año al pasar de Calidad a Trazabilidad y Laboratorio. La copia conserva el caché local. El motor confirmó U060 = 78 para el histórico y 176 al incorporar el incremento.

`auditor_lectura` autenticó frente al mismo host directo de la variante PostgreSQL mediante TLS verify-full y BEGIN READ ONLY. Power BI abrió el diálogo de credenciales para ese servidor. En el primer intento, el control remoto no pudo dejar registrado el usuario en el formulario. El cierre posterior se documenta abajo. La copia Excel está disponible desde su PBIP.

## C17 · PBIX final validado · 10/12/2026

Power BI Desktop actualizó el origen PostgreSQL de Neon main. El PBIX quedó guardado y se reabrió en una instancia nueva. El modelo reabierto conserva Fuente=PostgreSQL y los datos importados. Conciliación conforme: 26.000 atenciones y 78.000 accesos, controles de 2022 93,84 / 87,04 / 95,86 / 75,26 %, y U060 78 en el histórico / 176 con el incremento. Se usó la conexión PostgreSQL existente.

Archivo local: `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix`. SHA-256: `997cf52c1ec20616f3e1f9388c874846e0e4fd2ab622757ea3fc661fc31429d0`. El archivo contiene el modelo importado y se conserva localmente.

## C17 · Ajustes del cotejo editorial · 10/12/2026

La versión vigente de `08_Claude/05_PowerBI/ValleAndino_Neon/ValleAndino_Final.pbix` tiene SHA-256 `270d49985a1e12a9e35db0a95a509ff5dd403fb5024d7a3f79c455ba87e482c0`. Se actualizó en Desktop desde PostgreSQL de Neon y se reabrió la exportación en una instancia nueva. El motor DAX y los filtros guardados confirmaron Año = 2022, sin selección de Servicio, con completitud 93,84 %, cierre oportuno 87,04 %, trazabilidad 95,86 % y notificación oportuna 75,26 %. La tarjeta «Accesos tras la baja» devuelve 0 en ese contexto.

Las cuatro páginas tienen un subtítulo con espacio propio. «Seguimiento 2025» incluye las dos matrices del paso 18, con el año en columnas, las medidas en filas y las columnas de totales desactivadas. La matriz de recuentos contiene las siete medidas del manual. El año inicial es 2022 y puede seleccionarse otro desde la segmentación.

Las cuatro capturas de `05_PowerBI/capturas_2022/` requieren renovación por el cambio en encabezados y filtros. Trazabilidad y accesos incorpora el cero y Seguimiento 2025 incorpora el nuevo diseño de matrices.

## C17 · Capturas vigentes del cierre editorial · 10/12/2026

Claude renovó las cuatro capturas en `08_Claude/05_PowerBI/capturas_2022/` desde `ValleAndino_Final.pbix` (SHA-256 `270d49985a1e12a9e35db0a95a509ff5dd403fb5024d7a3f79c455ba87e482c0`), con Año = 2022 y Servicio sin selección. Codex verificó el SHA-256 del PBIX y de cada PNG local.

| Archivo | SHA-256 verificado |
| --- | --- |
| `01_calidad_documental_2022.png` | `4321b53f3e09053e2095d3b1e2d238ffa9ddd46bd9fda51de004a7f93eaf62e2` |
| `02_trazabilidad_y_accesos_2022.png` | `70dddf45056d52ff9d6997203b8a44c6f0b964edf9d7841031ba6bac1c386af8` |
| `03_laboratorio_2022.png` | `0d13f36f7b6e59e55fb4bba067829b770f9338a94dd5032c5ab4f23148effa72` |
| `04_seguimiento_2022.png` | `100eea9c5ecea410638bfc7292aa9973381dbd66dee45a510da00d30aed64a14` |

Observación visual sin efecto en las cifras. En «Trazabilidad y accesos» y «Seguimiento por año» se recortan levemente los trazos descendentes de la «y» y la «g» del título junto al subtítulo. Se conserva el PBIX local validado y su correspondencia con las capturas y las figuras ya entregadas.
