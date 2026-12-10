# HCE de práctica · Centro Médico Valle Andino

Historia clínica electrónica de enseñanza para el curso PSMA01469 Auditoría en Salud y Auditoría Informática de la Salud I. Usa los datos de prueba del caso Centro Médico Valle Andino (2022–2025): no contiene personas ni historias clínicas reales.

**Estado:** fases 1–5 implementadas y revisadas integralmente: HCE segura, laboratorio aislado y auditoría SQL/Power BI. Revisión final y pruebas en `docs/ESTADO.md`; operación de auditoría en `docs/FASE5_operacion.md`. El laboratorio permanece pausado fuera de clase.

Aplicación: https://hce-valle-andino.netlify.app

Repositorio: https://github.com/Davsan82/09_HCE_Valle_Andino

Entrega visual para Claude: [docs/ENTREGA_CLAUDE.md](docs/ENTREGA_CLAUDE.md), con capturas de login e inicio en computadora y celular. Contexto de continuidad en [CLAUDE.md](CLAUDE.md).

## Ejecutar la fase 1

Requiere Node.js 22 o superior. Ejecutar `npm ci`, completar `.env` desde `.env.example` y definir una ruta absoluta externa al repositorio para `CUENTAS_CSV_SALIDA`. Después ejecutar:

```sh
npm run db:inspect
npm run db:setup
npm run typecheck
npm test
```

Las migraciones usan `MIGRATION_DATABASE_URL` con conexión directa. El procedimiento completo y los destinos están en [docs/FASE1_operacion.md](docs/FASE1_operacion.md). Ninguna credencial real se guarda en Git.

## Para qué sirve

- **Sesión 1 (sistemas y arquitectura):** mostrar cómo se ve una HCE, qué hay detrás de la pantalla (API, base de datos, archivos, bitácora) y cómo los datos se expresan en HL7 FHIR.
- **Sesión 2 (seguridad):** comparar un entorno seguro con un entorno de laboratorio que tiene controles ausentes a propósito, y leer la bitácora que deja cada acción.
- **Unidad II:** fuente de datos para SQL, Power BI y la solución de auditoría.

## Estructura

```
web/                 Interfaz React + Vite
netlify/functions/   API (una función por recurso)
db/ipress_sim/       Histórico del caso: esquema, carga, vistas y CSV (solo lectura)
db/migrations/       Esquemas hce_app y hce_audit
db/seed/             Datos de demostración (farmacia, hospitalización, perfiles)
db/auditoria/        Consultas parametrizadas de auditoría
powerbi/             Plantilla M sin credenciales
scripts/             Utilidades: crear usuarios, reiniciar laboratorio, exportar bitácora
tests/               Vitest y Playwright
docs/                Especificación (empezar por AGENTS.md)
```

## Documentación

| Documento | Contenido |
|---|---|
| `docs/01_Vision_y_alcance.md` | Propósito, usuarios, alcance y fuera de alcance |
| `docs/02_Arquitectura.md` | Componentes, flujos y entornos |
| `docs/03_Modelo_de_datos.md` | Esquemas `ipress_sim`, `hce_app`, `hce_audit` |
| `docs/04_Modulos_y_pantallas.md` | Módulos clínicos y pantallas |
| `docs/05_Roles_y_permisos.md` | Matriz de permisos y cuentas de demostración |
| `docs/06_Bitacora_auditoria.md` | Contrato del registro de eventos |
| `docs/07_FHIR.md` | Vista FHIR R4 de solo lectura |
| `docs/08_Laboratorio_de_seguridad.md` | Escenarios L01–L07 y aislamiento |
| `docs/09_Datos_de_prueba.md` | Origen y generación de los datos |
| `docs/10_Despliegue.md` | Neon, Netlify y variables de entorno |
| `docs/11_Plan_de_trabajo_y_aceptacion.md` | Fases y pruebas de aceptación |
| `docs/12_Guia_visual.md` | Diseño de la interfaz |
| `docs/ENTREGA_CLAUDE.md` | Capturas actuales y continuidad de materiales |
| `docs/REVISION_MANUALES_U2.md` | Conciliación real de SQL y recuentos de Power BI |
| `docs/REVISION_GUIAS_UX.md` | Frases que actualizar en guías y guiones docentes |

## Entregas de Unidad II · 10/12/2026

Ayuda incorpora Unidad II con G8–G11 (copias exactas). La app independiente de la opción B está en https://app-opcion-b-valle-andino.netlify.app y su repositorio en https://github.com/Davsan82/PSMA01469_App_Auditoria_OpcionB. ZIP del aula y clave docente separados en la carpeta local 11_Aplicacion_opcion_B; la clave no se publica.

Proyecto de referencia [PBIP/TMDL](docs/powerbi/ValleAndino_PBIP_v01.zip), [instrucciones C17](docs/powerbi/C17_MANUAL_V04.md) y artefactos [A1](docs/artefactos/A1_Detras_de_la_pantalla.html), [A2](docs/artefactos/A2_Tabla_a_FHIR.html) y [A5](docs/artefactos/A5_Linea_de_tiempo_A0015667.html). Formatos y pruebas offline verificados; ejecución de Power BI Desktop pendiente del docente. Ver ESTADO y ENTREGA_CLAUDE para las evidencias y la limitación de suspensión de Neon.
