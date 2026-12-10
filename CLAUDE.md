# Contexto de trabajo para Claude

Encargo editorial actual: [docs/ENCARGO_CLAUDE_MATERIALES.md](docs/ENCARGO_CLAUDE_MATERIALES.md). Reúne los informes que revisar, las correcciones que aplicar y las capturas vigentes para manuales, guías y presentaciones.

Leer primero `AGENTS.md`, `docs/ESTADO.md` y `docs/CAMBIOS.md`. El estado actual de entrega visual está en `docs/ENTREGA_CLAUDE.md`; los criterios de identidad y adaptación están en `docs/12_Guia_visual.md`.

Las cinco fases del aplicativo están implementadas. La actualización UX/UI está publicada en https://hce-valle-andino.netlify.app. Mantener los permisos y el aislamiento del laboratorio, que permanece pausado fuera de clase.

Usar las capturas versionadas de `docs/capturas/ux/` para los materiales actuales: login e inicio en computadora y celular. Son capturas reales de Netlify con un perfil docente temporal, eliminado al terminar. No contienen credenciales ni identidades de alumnos. Ver procedencia y tamaños en `docs/capturas/ux/capturas.json`.

G1 entregada por Claude e incorporada a /ayuda junto a G2/G3 (C12/C04 cerrados). Las guías las prepara Claude; no confundir esa dependencia con un módulo pendiente del aplicativo. Las credenciales del docente, alumnos, SQL y laboratorio están exclusivamente en la carpeta privada hermana `.hce-private`, nunca en GitHub ni en los documentos públicos.

Pedidos C11–C16 completados en el orden solicitado. Capturas C02 actuales: `docs/capturas/c02/`; seguridad: `docs/capturas/s2/`. Revisar `docs/REVISION_MANUALES_U2.md` y `docs/REVISION_GUIAS_UX.md` para aplicar correcciones a los materiales externos, que Codex no modificó. U060: Unidad 1 usa 78 (atenciones 2022–2024); Unidad 2 con 2025 usa 176. Detalles de validación y publicación en ESTADO.


Tercera tanda (10/12/2026): C25 agrega Unidad II G8–G11 a /ayuda, copias exactas y hashes en ENTREGA_CLAUDE. C22 entrega app independiente (repo Davsan82/PSMA01469_App_Auditoria_OpcionB), ZIP del aula y demo https://app-opcion-b-valle-andino.netlify.app. Capturas en docs/capturas/opcion-b/; actualizar sesión 4, G11 y el acceso en la guía del trabajo aplicativo. Clave/asignación docente solo en la carpeta local 11_Aplicacion_opcion_B/docente, fuera de los repositorios y del paquete del alumno.

C24 crea, con autorización del último pedido, el proyecto nuevo `08_Claude/05_PowerBI/Modelos/ValleAndino.pbip`. Copia de entrega versionada: docs/powerbi/ValleAndino_PBIP_v01.zip. Formato TMDL/JSON verificado, sin datos ni credenciales. C17: Desktop 2.160.1233.0 ejecutó Excel con/sin incremento; controles y alertas conformes tras corregir importación/privacidad. PostgreSQL, revisión visual final y PBIX pendientes; leer docs/powerbi/RESULTADOS_DESKTOP_EXCEL.md y completar solo pruebas realmente observadas. No presentar los resultados SQL ni las validaciones de formato como si fueran ejecución DAX/Desktop.

C23 entrega A1/A2/A5 autocontenidos en 08_Sesiones_sincronicas/Artefactos; copias exactas en docs/artefactos/. Nueve recorridos offline, teclado y axe AA claro/oscuro aprobados. Capturas: docs/capturas/artefactos-c23/. Se conservaron IDs, horas, IP y sesiones del caso; no se editaron A3/A4 ni las guías originales.

C21: autorización recibida para todo diciembre de 2026. Neon rechazó desactivar la suspensión con HTTP 412 por restricción de cuenta; no es falta de autorización. No se aplicó el cambio ni se activaron cargos. Restauración de enero pausada porque no hay cambio que restaurar. C21 sigue EN CURSO por esa limitación de Neon. Pooling/40 conexiones y timeout de 60 s ya comprobados.

C26 HECHO (app 51139b0, reglas 1.0.1): renovar las cinco capturas de opción B en G11 y sesión 4; carpeta docs/capturas/opcion-b/. PDF G11 actual copiado exactamente en /ayuda; hash vigente y resultados en ENTREGA_CLAUDE. La clave docente permanece privada. C21 sigue sin cambio: este intento fue rechazado por revisión automática por la persistencia del ajuste sin caducidad nativa; restauración de enero pausada.

Encargo vigente tras la revalidación de C26: [docs/PROMPT_CLAUDE_C26.md](docs/PROMPT_CLAUDE_C26.md). Renovar materiales con las cinco capturas ya entregadas y devolver una lista de pendientes verificables.
