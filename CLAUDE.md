# Contexto de trabajo para Claude

Encargo editorial actual: [docs/ENCARGO_CLAUDE_MATERIALES.md](docs/ENCARGO_CLAUDE_MATERIALES.md). Reúne los informes que revisar, las correcciones que aplicar y las capturas vigentes para manuales, guías y presentaciones.

Leer primero `AGENTS.md`, `docs/ESTADO.md` y `docs/CAMBIOS.md`. El estado actual de entrega visual está en `docs/ENTREGA_CLAUDE.md`; los criterios de identidad y adaptación están en `docs/12_Guia_visual.md`.

Las cinco fases del aplicativo están implementadas. La actualización UX/UI está publicada en https://hce-valle-andino.netlify.app. Mantener los permisos y el aislamiento del laboratorio, que permanece pausado fuera de clase.

Usar las capturas versionadas de `docs/capturas/ux/` para los materiales actuales: login e inicio en computadora y celular. Son capturas reales de Netlify con un perfil docente temporal, eliminado al terminar. No contienen credenciales ni identidades de alumnos. Ver procedencia y tamaños en `docs/capturas/ux/capturas.json`.

G1 entregada por Claude e incorporada a /ayuda junto a G2/G3 (C12/C04 cerrados). Las guías las prepara Claude; no confundir esa dependencia con un módulo pendiente del aplicativo. Las credenciales del docente, alumnos, SQL y laboratorio están exclusivamente en la carpeta privada hermana `.hce-private`, nunca en GitHub ni en los documentos públicos.

Pedidos C11–C16 completados en el orden solicitado. Capturas C02 actuales: `docs/capturas/c02/`; seguridad: `docs/capturas/s2/`. Revisar `docs/REVISION_MANUALES_U2.md` y `docs/REVISION_GUIAS_UX.md` para aplicar correcciones a los materiales externos, que Codex no modificó. U060: Unidad 1 usa 78 (atenciones 2022–2024); Unidad 2 con 2025 usa 176. Detalles de validación y publicación en ESTADO.

C17: la ejecución del PBIX en Desktop sigue pendiente; se buscó el tablero del caso sin encontrarlo y no se detectó Desktop en el entorno consultado. Ver `docs/REVISION_PBIX_DESKTOP.md`. El manual v04 existe, pero no sustituye al PBIX. No marcar DAX/modelo/visuales como comprobados a partir de la conciliación SQL.

Última indicación del docente para C17: esperar para definir si Codex o Claude construye el PBIX. Preparación disponible en [docs/powerbi/README.md](docs/powerbi/README.md): 21 controles SQL aprobados y plantilla de 18 pruebas Desktop todavía sin ejecutar. No crear el tablero ni declarar validación Desktop completada mientras esa decisión siga pendiente.

Segunda tanda (30/11/2026): C18, C20 y C19 implementados. Medicación está en la historia del paciente `/pacientes/P003433`, no en `/atenciones/A0015667`; corregido el informe UX. C21: 40/40 clientes pooled y timeout 60 s conformes; falta autorización específica para cambiar la suspensión de main (revisión automática rechazó el cambio indefinido). C17: nueva búsqueda sin PBIX del caso ni Desktop; alcance v04 revisado, ejecución pendiente. Ver ESTADO y `docs/powerbi/C17_MANUAL_V04.md`.
