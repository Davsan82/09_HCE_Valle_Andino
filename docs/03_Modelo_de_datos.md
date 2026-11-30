# 03 · Modelo de datos

Tres esquemas en la misma base. La aplicación nunca escribe en `ipress_sim`.

```mermaid
erDiagram
 ipress_sim_pacientes ||--o{ ipress_sim_atenciones : paciente_id
 ipress_sim_servicios ||--o{ ipress_sim_atenciones : servicio_id
 ipress_sim_usuarios ||--o{ ipress_sim_atenciones : profesional_id
 ipress_sim_atenciones ||--o{ ipress_sim_accesos : atencion_id
 ipress_sim_atenciones ||--o{ ipress_sim_resultados : atencion_id
 ipress_sim_accesos ||--o| ipress_sim_autorizaciones : acceso_id
 ipress_sim_pacientes ||--|| hce_app_paciente_perfil : paciente_id
 ipress_sim_atenciones ||--o{ hce_app_nota : atencion_id
 ipress_sim_atenciones ||--o{ hce_app_prescripcion : atencion_id
 ipress_sim_pacientes ||--o{ hce_app_hospitalizacion : paciente_id
 ipress_sim_resultados ||--o{ hce_app_notificacion : resultado_id
 ipress_sim_atenciones ||--o{ hce_app_documento : atencion_id
 hce_app_cuenta ||--o{ hce_app_sesion : usuario_id
 hce_app_cuenta ||--o{ hce_audit_evento : actor_id
```

## 1. `ipress_sim` · histórico del caso (solo lectura)

Se carga con los scripts existentes, sin cambios: `db/ipress_sim/01_esquema.sql`, `02_cargar_Base_2022_2024.sql`, `03_cargar_Incremento_2025.sql`, `04_vistas.sql`. Tablas: `servicios`, `usuarios`, `pacientes`, `atenciones`, `accesos`, `autorizaciones`, `resultados`, y las vistas `v_atenciones`, `v_accesos`, `v_resultados`, `v_indicadores_anuales`. El diccionario está en `db/ipress_sim/Diccionario_de_datos.md`.

Recuentos que deben mantenerse siempre: 8 500 pacientes, 26 000 atenciones, 78 000 accesos, 567 autorizaciones, 11 770 resultados.

## 2. `hce_app` · operación de la HCE

| Tabla | Campos principales | Notas |
|---|---|---|
| `paciente_perfil` | `paciente_id` PK/FK, `nombre_mostrado`, `documento_demo`, `grupo_sanguineo`, `alergias` text[] | Nombre y documento generados para la interfaz (ver `09_Datos_de_prueba.md`). El `alias` del histórico no se muestra. |
| `cuenta` | `usuario_id` PK, `login` único, `password_hash` (argon2id o bcrypt), `nombre_mostrado`, `rol_app`, `activa`, `fecha_baja`, `intentos_fallidos`, `bloqueada_hasta`, `debe_cambiar_clave` | Cuentas U001–U060 copian rol y `fecha_baja` del histórico. Se añaden `DOC01` (DOCENTE) y `EST01`–`EST40` (ESTUDIANTE). |
| `sesion` | `sesion_id` (aleatorio, 32 bytes), `usuario_id`, `creada`, `expira`, `revocada`, `ip`, `user_agent` | La cookie solo lleva `sesion_id`. |
| `catalogo_prueba` | `codigo` (LAB_SIM_A…C), `nombre`, `loinc`, `unidad` | Correspondencia de demostración: A = Potasio sérico (LOINC 2823-3, mmol/L); B = Glucosa (2345-7, mg/dL); C = Hemoglobina (718-7, g/dL). No cambia el caso. |
| `catalogo_diagnostico` | `codigo` (SIM_D01…D04), `etiqueta` | Etiquetas «Diagnóstico de prueba 1» a «4». Sin significado clínico. |
| `nota` | `nota_id`, `atencion_id`, `autor_id`, `texto`, `creada`, `dataset_id` | Notas de evolución creadas en clase. |
| `medicamento` | `medicamento_id`, `nombre`, `presentacion` | Catálogo corto (15 a 20 genéricos comunes). |
| `prescripcion` | `prescripcion_id`, `atencion_id`, `medicamento_id`, `dosis`, `via`, `frecuencia`, `estado` (PRESCRITA, DISPENSADA, ANULADA), `prescrito_por`, `dispensado_por`, `dispensado_en` | Módulo de farmacia. |
| `hospitalizacion` | `hosp_id`, `paciente_id`, `servicio_id`, `cama`, `ingreso`, `alta`, `estado` | Datos de demostración (el histórico es ambulatorio). |
| `notificacion` | `notificacion_id`, `resultado_id`, `notificado_por`, `receptor_id`, `momento` | Avisos registrados en clase. El histórico ya trae `notificado` y `receptor_id`. |
| `documento` | `documento_id`, `atencion_id`, `tipo`, `nombre_archivo`, `blob_key`, `sha256`, `version`, `subido_por`, `subido_en` | El archivo está en Netlify Blobs; aquí solo metadatos y hash. |

Todas las tablas con datos creados en la aplicación llevan `dataset_id` (`DEMO_SEMILLA` o `LAB_COHORTE_2026_1`) para distinguirlos del histórico.

## 3. `hce_audit` · bitácora

| Objeto | Descripción |
|---|---|
| `evento` | Tabla de solo inserción para el rol `hce_app`. Contrato en `06_Bitacora_auditoria.md`. |
| `v_eventos` | Eventos de la aplicación con nombres de rol y recurso legibles. |
| `v_bitacora_unificada` | Unión de `ipress_sim.accesos` (origen `HISTORICO_2022_2025`) y `hce_audit.evento` (origen `LAB_COHORTE`) con columnas comunes: momento, actor, rol, acción, recurso, atención, resultado, IP, sesión, origen. |
| `v_cuentas_cesadas_con_actividad` | Cuentas con `fecha_baja` y eventos exitosos posteriores, de ambos orígenes. |

## Migraciones

`db/migrations/001_hce_app.sql`, `002_hce_audit.sql`, `003_roles.sql`, `004_vistas_auditoria.sql`, `005_seed_demo.sql`. Deben poder ejecutarse dos veces sin error (`IF NOT EXISTS`, `ON CONFLICT DO NOTHING`).

Fase 3 añade `007_operacion_fase3.sql` y `008_cuentas_curso.sql`: contexto docente de sesión y auditoría, marcas de reinicio en notas/avisos, tabla `dispensacion` de acciones de cohorte y campos `correo`/`codigo_alumno` de cuentas. La restricción de roles admite SUPERADMINISTRADOR. El histórico y las prescripciones de semilla se conservan; las dispensaciones activas se superponen al estado mostrado. La vista de eventos enumera sus columnas para poder repetir las migraciones al ampliar la tabla subyacente.

Fase 5 añade `009_auditoria_sql_powerbi.sql`: el origen histórico usa su propia fecha de baja y el aplicativo usa la fecha de su cuenta. Se refuerzan las ACL de `auditor_lectura`, sus transacciones de solo lectura por defecto y su contexto de Lima. Las 16 columnas de la bitácora unificada se conservan. Consultas parametrizadas en `db/auditoria/` y plantilla M en `powerbi/Bitacora.m`; operación en `FASE5_operacion.md`.
