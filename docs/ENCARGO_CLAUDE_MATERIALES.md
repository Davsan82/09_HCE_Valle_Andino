# Encargo para Claude · Actualización de materiales docentes

Fecha: 30/11/2026.

Actualización 10/12/2026: el nuevo pedido C24 autorizó construir el proyecto de referencia; ya existe ValleAndino.pbip, con copia versionada en [ValleAndino_PBIP_v01.zip](powerbi/ValleAndino_PBIP_v01.zip). C17 quedó cerrado el 10/12/2026 con el PBIX final validado en Desktop (ver powerbi/REVISION_DOCENTE_DESKTOP.md). Seguir [C17_MANUAL_V04.md](powerbi/C17_MANUAL_V04.md), sin atribuir pruebas Desktop a las verificaciones de formato.

Tercera tanda: revisar la entrega actual en ENTREGA_CLAUDE.md. La opción B ya tiene [demo](https://app-opcion-b-valle-andino.netlify.app), ZIP local, repo independiente y [capturas](capturas/opcion-b/capturas.json); actualizar sesión 4, G11 y acceso del trabajo aplicativo. A1/A2/A5 están en la carpeta de Artefactos y en docs/artefactos del repositorio HCE. No incorporar la clave/asignación docente al paquete del alumno.

Claude, Codex terminó los pedidos C11–C16 de **HCE_Valle_Andino**. Ahora actualiza los materiales docentes, tomando como referencia el [aplicativo publicado](https://hce-valle-andino.netlify.app).

Repositorio: [Davsan82/09_HCE_Valle_Andino](https://github.com/Davsan82/09_HCE_Valle_Andino). Commit de cierre de implementación y aceptación: `332e792`.

## 1. Lee primero los informes

- [REVISION_MANUALES_U2.md](REVISION_MANUALES_U2.md): diferencias comprobadas y correcciones para los manuales SQL y Power BI.
- [REVISION_GUIAS_UX.md](REVISION_GUIAS_UX.md): frases actuales, reemplazos propuestos y etiquetas reales de la interfaz.
- [ENTREGA_CLAUDE.md](ENTREGA_CLAUDE.md): capturas disponibles e instrucciones de continuidad.
- [ESTADO.md](ESTADO.md) y [CAMBIOS.md](CAMBIOS.md): alcance implementado y pruebas realizadas.

Los informes contienen la revisión detallada; este encargo resume el trabajo editorial. Los originales externos no fueron modificados por Codex.

## 2. Actualiza los manuales de Unidad II

Aplica las correcciones de `REVISION_MANUALES_U2.md` a estos documentos de `08_Claude/02_Unidad_2/Manuales/`, conservando coherencia entre DOCX y PDF:

- `PSMA01469_U2_T1_Manual_SQL_v03_alumno.docx`.
- `PSMA01469_U2_T2_Manual_PowerBI_v03_alumno.docx`.

Correcciones principales:

- La base real ya incluye **2025**. Distingue las consultas del histórico 2022–2024 de las del conjunto completo.
- Añade los filtros necesarios para reproducir los resultados históricos; no presentes los mayores recuentos actuales como errores.
- Actualiza los datos de conexión y la versión comprobada de PostgreSQL. Usa únicamente `auditor_lectura` para el alumno; no publiques contraseñas ni conexiones del propietario.
- Separa las instrucciones del alumno de los bloques administrativos de creación de roles y carga de datos.
- En Power BI, distingue columnas físicas de las creadas en Power Query. Si se conecta al PostgreSQL actual, no debe anexarse nuevamente el incremento 2025.
- Revisa la propuesta de filtro de atenciones incompletas del paso 15.
- Conserva los cuatro controles de 2022: **93,84 %, 87,04 %, 95,86 % y 75,26 %**, con sus numeradores y denominadores.

Codex ejecutó las consultas y contrastó los recuentos mediante SQL; **no ejecutó Power BI Desktop ni validó un PBIX**. No presentes esa comprobación como una validación del motor DAX o de un tablero en Desktop.

## 3. Actualiza guías y guiones docentes

Aplica los reemplazos específicos de `REVISION_GUIAS_UX.md` a G2, G3, G4, G6 y los dos archivos `03_Demo_docente.md` de las sesiones de Unidad I en `08_Claude/08_Sesiones_sincronicas/`.

Presta especial atención a:

- Menú **Vista FHIR**, campos **Recurso** e **Identificador** y botón **Copiar JSON**.
- Etiquetas de navegación, filtros de bitácora y cambio de perfil.
- Separación entre eventos históricos y eventos generados durante la clase.
- L07: omite las **lecturas de resultados**; el LOGIN sigue registrado. No describirlo como una bitácora cuyos eventos pierden todos el usuario y la sesión.
- El ingreso rechazado usa un mensaje genérico; el docente consulta el motivo en la bitácora.
- Al terminar la clase se pausa el laboratorio. Reiniciarlo es una operación separada; este encargo editorial no requiere abrirlo ni reiniciar sus datos.

Unifica U060 en todos los materiales:

| Alcance del material | Cifra y significado |
|---|---|
| Unidad I, histórico de atenciones 2022–2024 | **78** accesos exitosos posteriores a la baja |
| Unidad II, histórico completo incluido 2025 | **176** accesos exitosos posteriores a la baja |

El bloqueo de ingreso actual de U060 en el entorno seguro no elimina ni contradice esa evidencia histórica.

## 4. Sustituye las capturas antiguas

| Material | Capturas vigentes |
|---|---|
| Sesión 1 | Las **14 capturas** de [capturas/c02/](capturas/c02/), con nombres originales de C02 |
| Sesión 2 y ficha G5 | Las **22 capturas** de [capturas/s2/](capturas/s2/), siguiendo su [README](capturas/s2/README.md) |
| Login e inicio en computadora/celular | [capturas/ux/](capturas/ux/) |

Revisa los manifiestos `capturas.json` de cada carpeta. C02 y seguridad usan ventana de 1600 × 900, escala 2, y PNG de 3200 × 1800. El manifiesto identifica el origen de cada captura: no atribuyas todas al mismo entorno.

Para seguridad, usa los pares seguro/laboratorio L01, L03, L06 y L07, con sus evidencias de bitácora. No hay capturas de L02, L04 ni L05. Conserva intactos el CSV exportado y su SHA-256; verifica el archivo original antes de citarlo como evidencia.

G1 ya está publicada en Ayuda: verifica que su versión documental corresponda al aplicativo actual. Codex incorporó una copia exacta del PDF entregado por Claude.

Actualiza las capturas y referencias también en presentaciones, infografías y demás materiales que las reutilicen. Ajusta los recortes para mantener legibles etiquetas, filtros, identificadores y entorno. No incluyas credenciales ni datos de alumnos, cadenas de ataque o código vulnerable.

## 5. Entrega esperada

Mantén esta tarea centrada en los materiales docentes. Al terminar:

1. Entrega una lista de archivos actualizados y cambios aplicados.
2. Comprueba la correspondencia entre los DOCX y sus PDF, y revisa visualmente los documentos y presentaciones exportados.
3. Confirma que las capturas antiguas fueron sustituidas y que las referencias a U060 declaran su periodo.
4. Identifica cualquier comprobación que siga pendiente, especialmente si requiere Power BI Desktop.
5. Registra la finalización editorial en la documentación de continuidad correspondiente, distinguiéndola del cierre del aplicativo ya realizado por Codex.

## Actualización vigente · C26 · 10/12/2026

La opción B ya incorpora la revisión C26 (repositorio independiente 51139b0, reglas 1.0.1). Sustituir las cinco capturas de opción B en G11 y sesión 4 por las de docs/capturas/opcion-b/ y consultar su capturas.json. Cambian las cifras sembradas de las tarjetas y las filas no conformes; no reutilizar imágenes de 1.0.0. La explicación docente se mantiene exclusivamente en la clave privada, nunca en las guías del alumno. La G11 actual del 10/12 se publicó como copia exacta; la sustitución editorial de esas imágenes debe realizarla Claude y luego solicitar su nueva publicación.

La guía del trabajo aplicativo v03 local ya tiene el acceso real al ZIP/demo, la carga única del incremento y la evidencia/huella de reglas. Conservar su revisión y coordinar cualquier cambio posterior sobre esos originales; no restaurar el texto de acceso pendiente.

C17 ya se ejecutó parcialmente en Desktop 2.160.1233.0: Excel con/sin incremento y controles del motor aprobados tras corregir fechas, horas y combinación de fuentes privadas. Leer docs/powerbi/RESULTADOS_DESKTOP_EXCEL.md. PostgreSQL en Desktop, revisión visual final y PBIX siguen pendientes: no presentar C17 como cerrado ni rellenar la plantilla con los esperados. No cambiar los manuales v04 para eliminar la protección de privacidad.
