# C17 · Validación Desktop preparada · 10/12/2026

**Preparación solicitada: HECHA. Ejecución de Power BI Desktop: NO EJECUTADA.** C24 creó un proyecto nuevo de referencia a pedido del docente. Ya no falta el archivo: `08_Claude/05_PowerBI/Modelos/ValleAndino.pbip`. No se ha abierto ni actualizado en Desktop. En este equipo no hay proceso PBIDesktop y no apareció ejecutable en las rutas estándar comprobadas; no se afirma haber probado el motor.

1. Copiar toda la carpeta Modelos y conservar PBIP, Report y SemanticModel juntos. Leer LEEME.md. Mantener SHA256.json como inventario previo.
2. Abrir ValleAndino.pbip en Desktop y registrar versión, responsable, fecha y copia de trabajo. Si se habilitan opciones PBIP/TMDL/PBIR, reiniciar antes de abrir.
3. Crear dos copias: Excel y PostgreSQL. Completar una copia independiente de RESULTADOS_DESKTOP_PLANTILLA.md por origen.
4. Excel: configurar RutaBase, Incluir2025=false, actualizar y conciliar. Luego configurar RutaInc, Incluir2025=true y actualizar una vez. Registrar claves distintas, huérfanos y ausencia de duplicados. PostgreSQL: Fuente=PostgreSQL, credencial auditor_lectura en el diálogo del origen y TLS; no anexar incremento. Segmentar 2022–2024 para comparar el histórico.
5. En ambos orígenes: 2022 sin servicio debe dar 93,84 / 87,04 / 95,86 / 75,26 %, con sus numeradores/denominadores. Comprobar que Calendario filtre accesos y resultados por inicio de atención y que las siete relaciones sean N:1 de filtro único.
6. Verificar Power Query atenciones[completa] lógica, fórmula del paso 15 y tabla visual completa=FALSE. Contrastar filas con Total Atenciones − Atenciones Completas. Verificar notificación/receptor y límites inclusivos con redondeo al segundo, nulos y denominador cero.
7. Conciliar con/sin 2025 siguiendo la plantilla; U060: 78/176. Validar autorizaciones previas, tablas de excepciones, filtros y matriz. Sincronizar segmentaciones en las cuatro páginas. Registrar renderizado y campos observados, no sustituirlos por los esperados.
8. Guardar PBIX de trabajo localmente, huella y evidencias; documentar discrepancias y segunda prueba. No publicar resultados de indicadores 2024/2025 ni credenciales o caché con datos.

La definición TMDL se deserializó con el lector oficial de Microsoft y los JSON se validaron contra sus esquemas. Estas son comprobaciones de formato y referencias, **no pruebas de M/DAX, actualización ni renderizado**. La ejecución humana mantiene C17 EN CURSO; no debe cerrarse por el solo hecho de entregar este proyecto. La preparación del último pedido sí queda completada.
