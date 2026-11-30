# C17 · Preparación y límites de la comprobación v04

30/11/2026. **Comprobación del PBIX en Desktop: NO EJECUTADA.** Se renovó la búsqueda en `08_Claude/` de PBIX/PBIP/PBIT sin encontrar un tablero del caso. El inventario de aplicaciones de Windows no devolvió Power BI Desktop; tampoco se encontró un proceso o ejecutable en las rutas estándar. No se creó un tablero distinto para presentarlo como si fuera el solicitado.

Se leyó `PSMA01469_U2_T2_Manual_PowerBI_v04_alumno.docx` sin modificarlo. Las comprobaciones siguientes distinguen revisión del material, fuentes disponibles y ejecución real del motor.

| Aspecto solicitado | Qué se pudo revisar | Qué falta en Desktop |
|---|---|---|
| Ruta Excel | Existen los archivos `PSMA01469_Base_2022_2024.xlsx` y `PSMA01469_Incremento_2025.xlsx` en `05_PowerBI/Caso_IPRESS/`. El manual diferencia histórico, incremento y anexado de los pasos 19–20 | Abrir el PBIX de esa ruta, resolver sus orígenes, actualizar, comprobar tipos, anexado único y modelo |
| Variante PostgreSQL | El manual indica importar las siete tablas de ipress_sim y omitir los pasos 19–20 porque Neon ya incluye 2025. Conexión del lector verificada en C19/C21, incluido TLS verify-full | Abrir el PBIX PostgreSQL, comprobar consultas Power Query y actualización sin anexar el Excel |
| Columna `completa`, paso 15 | La expresión escrita es `[diagnostico_codigo] <> null and [plan_registrado] = true and [firma_usuario_id] <> null`, de tipo lógico. Su condición corresponde a la regla SQL del caso. Se ejecutó el contraste lógico con el lector en solo lectura, sin publicar valores del ejercicio | Ejecutar esa expresión en Power Query, verificar tipo, filtro FALSE y filas de la tabla visual; no se certifica aquí comportamiento del motor M |
| Conciliación histórica y completa | Los valores de control y los filtros del manual distinguen 2022–2024 de todo el histórico. C19 verificó los SELECT históricos; C21 confirmó la lectura concurrente. La referencia preparada de 21 controles sigue disponible | Comparar los valores DAX observados en ambas rutas, con filtros equivalentes, contra la referencia SQL |

No se importaron los Excel ni se ejecutó Power Query, DAX o visualizaciones. La existencia de fuentes, la revisión lógica y la consulta PostgreSQL no demuestran que un PBIX actualice correctamente.

## Prueba pendiente cuando esté disponible el tablero

1. Identificar el PBIX real y su versión. Si se construye uno nuevo, registrar quién lo construyó y esa condición antes de validarlo.
2. Disponer de Power BI Desktop y registrar su versión.
3. Comprobar ambas rutas por separado: Excel histórico + incremento y PostgreSQL ya completo, sin anexado adicional.
4. Completar la [plantilla de resultados](RESULTADOS_DESKTOP_PLANTILLA.md), incluidas las cuatro tasas de 2022, recuentos con/sin 2025 y el filtro de fila `completa=FALSE`.
5. Conservar las incógnitas de 2024 como ejercicio; no publicar sus respuestas en el informe de continuidad.

Hasta entonces, C17 permanece EN CURSO por falta del archivo y del motor de ejecución. El [paquete de preparación](README.md) no es un PBIX ni un certificado de aprobación de Desktop.
