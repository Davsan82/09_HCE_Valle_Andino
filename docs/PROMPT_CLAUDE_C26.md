# Encargo para Claude después de C26 · 10/12/2026

Revisa la entrega vigente de HCE_Valle_Andino y actualiza los materiales del curso tras el cierre de C26.

Lee primero, dentro de `08_Claude/09_HCE_Valle_Andino/`:

- `docs/CAMBIOS.md`, `docs/ESTADO.md` y las últimas secciones de `docs/ENTREGA_CLAUDE.md`. Los apartados anteriores conservan el historial; no confundas sus versiones o pendientes con el estado vigente.
- `docs/ENCARGO_CLAUDE_MATERIALES.md`.
- `docs/verificaciones/c26-aceptacion.json`, `opcion-b-aceptacion.json`, `opcion-b-navegadores.json` y `opcion-b-publicacion.json`.
- `docs/powerbi/RESULTADOS_DESKTOP_EXCEL.md` y `docs/powerbi/C17_MANUAL_V04.md` para describir correctamente lo que falta de Power BI.

C26 está HECHO: app independiente en el commit `51139b0`, reglas versión **1.0.1**, ZIP `08_Claude/11_Aplicacion_opcion_B/PSMA01469_App_OpcionB_v01.zip` y demo https://app-opcion-b-valle-andino.netlify.app. Hay una desviación por regla, efectos observables sin modificar los datos y 22 casos: 16/22 iniciales y 22/22 corregidos. Los cuatro controles de 2022 y U060 78/176 están comprobados. La clave docente es UTF-8 y permanece exclusivamente en `11_Aplicacion_opcion_B/docente/CLAVE_DOCENTE.md`, fuera de Git, ZIP y demo. No copies sus explicaciones o soluciones a los materiales del alumno.

Realiza estas correcciones editoriales:

1. Sustituye las imágenes de opción B en G11 y en la presentación de la sesión 4 por las **cinco capturas nuevas** de `09_HCE_Valle_Andino/docs/capturas/opcion-b/`. Revisa `capturas.json`: procedencia, huellas y tamaños. Las tarjetas y algunas filas de pruebas cambiaron; no mezcles imágenes de la versión 1.0.0 con 1.0.1. La captura 05 muestra el ejemplo con un ajuste de R2, 17/22 conformes; no es la solución completa que se entrega al alumno.
2. Revisa el acceso y las instrucciones de G11, sesión 4 y la guía del trabajo aplicativo v03: ZIP, doble clic en index.html, demo, archivos Excel locales, incremento una sola vez, edición limitada a `js/reglas.js`, «Probar reglas», huella del archivo real y exportación de evidencia. La guía del trabajo aplicativo local ya incorpora esas instrucciones: conserva los cambios válidos y corrige solo discrepancias demostradas.
3. Exporta los PDF correspondientes desde los originales y revisa todas sus páginas para comprobar cortes, legibilidad, títulos y coherencia entre texto e imágenes. No modifiques los Excel, el aplicativo ni sus reglas. Registra cualquier incidencia nueva del aplicativo en CAMBIOS.md con evidencia.
4. Al entregar la G11 revisada, indica la ruta exacta del PDF y su SHA-256 para que Codex vuelva a copiarlo íntegramente en `/ayuda`. El PDF hoy publicado es la copia exacta del 10/12 anterior a esta sustitución editorial de imágenes; su huella está en ENTREGA_CLAUDE.md.
5. Entrega una lista de archivos revisados/modificados y de lo que todavía falta. Separa pendientes editoriales de C17 y C21. **C17 sigue EN CURSO:** Excel con/sin incremento ya pasó en Desktop; faltan autenticación PostgreSQL en Desktop, revisión visual final de las cuatro páginas y PBIX final. **C21 sigue EN CURSO:** no se aplicó la desactivación de suspensión. No declares cerrados estos pedidos ni reemplaces observaciones pendientes por valores esperados.

No publiques la clave docente, credenciales, datos de alumnos ni valores de indicadores de 2024/2025. Conserva los informes de resultados sin secretos y no incluyas soluciones docentes en el paquete del alumno.
