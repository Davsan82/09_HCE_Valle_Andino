# 09 · Datos de prueba

## Origen

| Datos | Origen | Cómo se cargan |
|---|---|---|
| Pacientes, atenciones, accesos, autorizaciones, resultados, servicios, usuarios | Caso Valle Andino, generador determinista (semilla 1469) | Scripts `db/ipress_sim/01` a `04` con los CSV de `db/ipress_sim/csv/` |
| Nombre mostrado, documento, grupo sanguíneo, alergias | Generados para la HCE | `db/seed/generar_perfiles.ts` |
| Medicación, hospitalización, documentos adjuntos | Generados para la HCE | `db/seed/generar_demo.ts` |
| Cuentas y contraseñas | Generadas al desplegar | `scripts/crear-cuentas.ts` |

## Reglas de generación

- **Deterministas:** misma semilla (1469) → mismos datos. Así las capturas y guías no cambian entre despliegues.
- **Nombres:** combinación de listas cortas de nombres y apellidos frecuentes en el Perú, elegida por semilla a partir del `paciente_id`. Documento: 8 dígitos que empiezan por `99` (fuera de rangos habituales). Nada se toma de personas reales.
- **Alergias:** 12 % de pacientes con una alergia de una lista corta (penicilina, AINE, látex, mariscos). P003433 sin alergias.
- **Grupo sanguíneo:** distribución aproximada (O+ mayoritario).
- **Medicación:** para el 30 % de las atenciones de 2024 y 2025, 1 a 3 prescripciones del catálogo; 80 % dispensadas.
- **Hospitalización:** 120 ingresos entre 2024 y 2025 asociados a pacientes con atención previa; 10 camas por servicio excepto odontología; 8 ingresos activos a la fecha de corte.
- **Documentos:** un PDF de prueba («Informe de laboratorio») para 20 atenciones con resultado crítico, incluida A0015667, con su `sha256`.
- Todos llevan `dataset_id = 'DEMO_SEMILLA'`.

## Casos que deben existir tal cual (los usan los videos, las láminas y las guías)

| Caso | Datos |
|---|---|
| Recorrido S1 | P003433 · A0015667 (ginecología, 03/03/2024, inicio 08:07, cierre 18:07, firmante U027) · R0007171 crítico, validado 13:07, aviso 13:39 a U027 · 3 accesos de U027 con IP y sesión |
| Cuenta cesada | U060, SOPORTE, baja 30/06/2024; 176 accesos exitosos posteriores a la baja en todo el histórico, incluido 2025; 78 corresponden a atenciones de 2022–2024 (01/07 al 15/12/2024) |
| Aviso tardío | R0006992, atención A0015230 (pediatría, teleconsulta, 01/01/2024), validado 23:58, aviso 03:02 del día siguiente a U004 (184 min) |
| Taller S1 | Atenciones del extracto de la Unidad I: A0000003, A0000039, A0005001, A0005014, A0005022, A0005026, A0011021, A0011023 |

Una prueba automática verifica estos valores y los recuentos del histórico después de cada carga.

## Antecedente

`08_Claude/01_Unidad_1/Manual_docente_HCE/datos/` contiene un conjunto anterior con IDs propios. No se usa: sus IDs no coinciden con el caso. Puede servir de referencia para los catálogos de medicamentos.
