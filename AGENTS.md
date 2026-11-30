# AGENTS.md · HCE de práctica Centro Médico Valle Andino

Instrucciones para Codex. Este repositorio construye la historia clínica electrónica (HCE) de práctica del curso PSMA01469 Auditoría en Salud y Auditoría Informática de la Salud I (Universidad Continental). Es un laboratorio de enseñanza con datos de prueba: sirve para que estudiantes de una maestría en auditoría aprendan a reconocer cómo funciona una HCE, qué evidencia deja y cómo se auditan sus controles.

## Lee primero

1. `docs/01_Vision_y_alcance.md`
2. `docs/02_Arquitectura.md`
3. `docs/11_Plan_de_trabajo_y_aceptacion.md` (define la fase que te toca)

Luego el documento específico de la tarea y **`docs/CAMBIOS.md`**: pedidos nuevos del docente que se aplican en la fase indicada y se marcan como HECHO al terminarlos. Los documentos de `docs/` son la especificación: si algo no está claro o hay contradicción, anótalo en `docs/PREGUNTAS.md` y elige la opción más conservadora.

## Reglas

- **Stack:** React + Vite (TypeScript) en `/web`; Netlify Functions (TypeScript) en `/netlify/functions`; PostgreSQL en Neon. Cliente `pg` o `@neondatabase/serverless` con consultas parametrizadas.
- **Secretos:** solo en variables de entorno. Nunca en el código, el repositorio ni el bundle del navegador. Mantén `.env.example` sin valores reales.
- **Datos:** el esquema `ipress_sim` es el histórico del caso y es de **solo lectura** para la aplicación. Toda escritura va a `hce_app` o `hce_audit`. No modifiques los CSV de `db/ipress_sim/csv/`.
- **Idioma:** interfaz en español del Perú. No uses las palabras «ficticio», «simulado» ni «sintético» en la interfaz; usa «datos de prueba» donde haga falta aclararlo.
- **Seguridad por defecto:** el modo seguro es el único que existe en el build normal. Los escenarios de laboratorio (`docs/08_Laboratorio_de_seguridad.md`) se activan solo en un build separado y nunca apuntan a la base del entorno seguro. Cada debilidad intencional lleva el comentario `// LAB: Lxx` y una prueba que demuestre que no está presente en el build seguro.
- **Bitácora:** toda lectura, escritura, exportación, acceso denegado y acción de cuenta genera un evento según `docs/06_Bitacora_auditoria.md`. Nunca registres contraseñas, tokens completos ni la cadena de conexión.
- **Migraciones:** repetibles, numeradas en `db/migrations/`. Sin `DROP ... CASCADE` sobre esquemas que no sean de la aplicación.
- **Pruebas:** cada fase cierra con las pruebas de aceptación de `docs/11_...`. Usa Vitest para funciones y Playwright para flujos de pantalla.
- **Alcance:** no agregues diagnóstico automático, recomendaciones clínicas ni integración con sistemas reales.
- **Commits:** uno por unidad lógica, mensaje en español en imperativo.

## Al terminar cada tarea

Actualiza `docs/CAMBIOS.md` (estado de cada pedido aplicado) y `docs/ESTADO.md` con: fase, qué quedó hecho, cómo probarlo, qué falta y decisiones tomadas.
