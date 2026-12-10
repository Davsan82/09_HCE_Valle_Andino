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
